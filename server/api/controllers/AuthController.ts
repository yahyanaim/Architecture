import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { AuthService, SessionTokens } from '../../domain/services/AuthService';
import { OAuthService } from '../../domain/services/OAuthService';
import { ActiveUserRequest } from '../middleware/requireActiveUser';
import {
  RegisterSchema, LoginSchema, EmailRequestSchema, ResetPasswordSchema, InviteAcceptSchema,
  AuthResponseDTO,
} from '../dtos/AuthDTO';
import { ValidationException } from '../../domain/exceptions/ValidationException';
import { audit } from '../../infrastructure/audit';
import { IJobQueue } from '../../domain/interfaces/IJobQueue';
import { APP_URL, IS_PROD, ACCESS_COOKIE_MAX_AGE_MS, REFRESH_COOKIE_MAX_AGE_MS } from '../../config/index';

// Cookie lifecycle: short-lived `access` JWT + long-lived opaque `refresh`.
// Both httpOnly (never JS-readable), `secure` in prod, `sameSite: lax`.
// Flags must match between set and clear or browsers keep the cookie.
const ACCESS_COOKIE = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax' as const,
  maxAge: ACCESS_COOKIE_MAX_AGE_MS,
  path: '/',
};

const REFRESH_COOKIE = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax' as const,
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  path: '/',
};

const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: 'lax' as const,
  path: '/',
};

function toResponse(id: string, name: string, email: string, role: 'admin' | 'user', emailVerified: boolean, orgId: string): AuthResponseDTO {
  return { id, name, email, role, emailVerified, orgId };
}

export class AuthController {
  // `jobQueue` delivers verify/reset/invite emails asynchronously — HTTP
  // responses never wait on mail delivery (enqueue + return).
  constructor(
    private readonly authService: AuthService,
    private readonly jobQueue: IJobQueue,
    private readonly oauthService?: OAuthService
  ) { }

  private setSession(res: Response, tokens: SessionTokens): void {
    res.cookie('access', tokens.access, ACCESS_COOKIE);
    res.cookie('refresh', tokens.refresh, REFRESH_COOKIE);
  }

  private clearSession(res: Response): void {
    res.clearCookie('access', CLEAR_COOKIE_OPTIONS);
    res.clearCookie('refresh', CLEAR_COOKIE_OPTIONS);
    res.clearCookie('token', CLEAR_COOKIE_OPTIONS); // legacy pre-split cookie
  }

  private enqueueEmail(to: string, subject: string, text: string, kind: 'verify' | 'reset' | 'invite' | 'welcome'): void {
    // Fire-and-forget: a queue failure must not fail registration/login.
    // Unhandled rejections are contained here, never in the request path.
    this.jobQueue.enqueue('email.send', { to, subject, text, kind }).catch(() => undefined);
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parseResult = RegisterSchema.safeParse(req.body);
      if (!parseResult.success) {
        throw new ValidationException('Invalid input data', parseResult.error.format());
      }

      const { name, email, password } = parseResult.data;
      const result = await this.authService.register(name, email, password);

      this.setSession(res, result.tokens);
      this.enqueueEmail(
        result.user.email,
        'Verify your email',
        `Welcome ${result.user.name}! Verify your email: ${APP_URL}/api/auth/verify?token=${result.verifyToken}`,
        'verify'
      );
      audit('user.registered', result.user.id, { email: result.user.email, role: result.user.role, orgId: result.org.id });
      res.status(201).json(toResponse(
        result.user.id, result.user.name, result.user.email, result.user.role,
        result.user.isVerified, result.org.id
      ));
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parseResult = LoginSchema.safeParse(req.body);
      if (!parseResult.success) {
        throw new ValidationException('Invalid input data', parseResult.error.format());
      }

      const { email, password } = parseResult.data;
      const result = await this.authService.login(email, password, req.ip);

      if (result.mfaRequired) {
        res.status(200).json({
          mfaRequired: true,
          mfaToken: result.mfaToken,
        });
        return;
      }

      this.setSession(res, result.tokens!);
      res.status(200).json(toResponse(
        result.user!.id, result.user!.name, result.user!.email, result.user!.role,
        result.user!.isVerified, result.org!.id
      ));
    } catch (error) {
      next(error);
    }
  };

  /** Rotates the session pair. Reuse of an old refresh token => 400 + chain revoked. */
  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const presented = req.cookies?.refresh as string | undefined;
      if (!presented) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const result = await this.authService.refreshSession(presented, req.ip);
      this.setSession(res, result.tokens);
      res.status(200).json(toResponse(
        result.user.id, result.user.name, result.user.email, result.user.role,
        result.user.isVerified, result.org.id
      ));
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.authService.logout(req.cookies?.refresh);
      this.clearSession(res);
      res.json({ message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  };

  me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as ActiveUserRequest;
      // Prefer the DB-hydrated account (liveness-checked) over the raw claim.
      const fullUser = authReq.account ?? (await this.authService.getUserById(authReq.user!.userId));

      if (!fullUser) {
        res.status(404).json({ message: 'User not found' });
        return;
      }

      res.json(toResponse(
        fullUser.id, fullUser.name, fullUser.email, fullUser.role,
        fullUser.isVerified, authReq.tenant?.orgId ?? fullUser.orgId
      ));
    } catch (error) {
      next(error);
    }
  };

  requestVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = EmailRequestSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationException('Invalid input data', parsed.error.format());
      // Always 200: the service returns null for unknown/already-verified
      // addresses so responses can't be used for email enumeration.
      const token = await this.authService.requestEmailVerification(parsed.data.email);
      if (token) {
        this.enqueueEmail(
          parsed.data.email, 'Verify your email',
          `Verify your email: ${APP_URL}/api/auth/verify?token=${token}`, 'verify'
        );
      }
      res.json({ message: 'If an unverified account exists for this email, a link was sent' });
    } catch (error) {
      next(error);
    }
  };

  verify = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = typeof req.query.token === 'string' ? req.query.token : '';
      if (!token) {
        res.status(400).json({ message: 'Verification token is required' });
        return;
      }
      const user = await this.authService.verifyEmail(token);
      audit('user.verified', user.id, { email: user.email });
      // Redirect (not JSON): this endpoint is opened from email links in a
      // browser. Landing on /login?verified=1 shows a confirmation banner;
      // API clients can still follow redirects or read the query result.
      res.redirect(`${APP_URL}/login?verified=1`);
    } catch (error) {
      next(error);
    }
  };

  requestPasswordReset = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = EmailRequestSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationException('Invalid input data', parsed.error.format());
      const token = await this.authService.requestPasswordReset(parsed.data.email);
      if (token) {
        this.enqueueEmail(
          parsed.data.email, 'Reset your password',
          `Reset your password (valid 1 hour): ${APP_URL}/reset-password?token=${token}`, 'reset'
        );
      }
      res.json({ message: 'If an account exists for this email, a reset link was sent' });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = ResetPasswordSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationException('Invalid input data', parsed.error.format());
      const user = await this.authService.resetPassword(parsed.data.token, parsed.data.newPassword);
      audit('user.password_reset', user.id, {});
      res.json({ message: 'Password changed successfully. All other sessions were revoked.' });
    } catch (error) {
      next(error);
    }
  };

  acceptInvite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = InviteAcceptSchema.safeParse(req.body);
      if (!parsed.success) throw new ValidationException('Invalid input data', parsed.error.format());
      const result = await this.authService.acceptInvite(parsed.data.token, parsed.data.password, parsed.data.name);
      this.setSession(res, result.tokens);
      audit('user.invite_accepted', result.user.id, { email: result.user.email, orgId: result.org.id });
      res.status(200).json(toResponse(
        result.user.id, result.user.name, result.user.email, result.user.role,
        result.user.isVerified, result.org.id
      ));
    } catch (error) {
      next(error);
    }
  };

  setup2Fa = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const r = req as ActiveUserRequest;
      if (!r.account) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const data = await this.authService.setup2Fa(r.account.id);
      res.json(data);
    } catch (error) {
      next(error);
    }
  };

  enable2Fa = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const r = req as ActiveUserRequest;
      if (!r.account) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const { code } = req.body || {};
      if (!code || typeof code !== 'string') {
        throw new ValidationException('Validation failed', { code: 'Verification code is required' });
      }
      await this.authService.enable2Fa(r.account.id, code);
      audit('user.2fa_enabled', r.account.id, {});
      res.json({ message: 'Two-factor authentication enabled successfully' });
    } catch (error) {
      next(error);
    }
  };

  disable2Fa = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const r = req as ActiveUserRequest;
      if (!r.account) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const { password, code } = req.body || {};
      if (!password || !code) {
        throw new ValidationException('Validation failed', { error: 'Password and verification code are required' });
      }
      await this.authService.disable2Fa(r.account.id, password, code);
      audit('user.2fa_disabled', r.account.id, {});
      res.json({ message: 'Two-factor authentication disabled successfully' });
    } catch (error) {
      next(error);
    }
  };

  verify2Fa = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const bodyToken = typeof req.body?.mfaToken === 'string' ? req.body.mfaToken : undefined;
      const cookieToken = typeof req.cookies?.mfa_token === 'string' ? req.cookies.mfa_token : undefined;
      const mfaToken = bodyToken || cookieToken;
      const code = typeof req.body?.code === 'string' ? req.body.code : undefined;
      if (!mfaToken || !code) {
        throw new ValidationException('Validation failed', { error: 'mfaToken and code are required' });
      }
      const result = await this.authService.verify2Fa(mfaToken, code, req.ip);
      res.clearCookie('mfa_token', CLEAR_COOKIE_OPTIONS);
      this.setSession(res, result.tokens);
      audit('user.2fa_login', result.user.id, {});
      res.status(200).json(toResponse(
        result.user.id, result.user.name, result.user.email, result.user.role,
        result.user.isVerified, result.org.id
      ));
    } catch (error) {
      next(error);
    }
  };

  getOAuthUrl = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!this.oauthService) {
        res.status(501).json({ message: 'OAuth service not configured' });
        return;
      }
      const provider = req.params.provider?.toLowerCase() as 'google' | 'github';
      if (provider !== 'google' && provider !== 'github') {
        res.status(400).json({ message: `Unsupported provider: ${req.params.provider}` });
        return;
      }

      if (!this.oauthService.hasRealCredentials(provider)) {
        const envKey = provider === 'google' ? 'GOOGLE_CLIENT_ID' : 'GITHUB_CLIENT_ID';
        const msg = `${provider === 'google' ? 'Google' : 'GitHub'} OAuth is not configured. Please set ${envKey} and ${envKey.replace('_ID', '_SECRET')} in your .env file.`;
        if (req.query.redirect === 'true') {
          res.redirect(`/login?error=${encodeURIComponent(msg)}`);
          return;
        }
        res.status(400).json({ message: msg });
        return;
      }

      const state = globalThis.crypto.randomUUID();
      res.cookie('oauth_state', state, {
        httpOnly: true,
        secure: IS_PROD,
        sameSite: 'lax',
        maxAge: 10 * 60 * 1000,
        path: '/',
      });

      const url = this.oauthService.getAuthorizationUrl(provider, state);
      if (req.query.redirect === 'true') {
        res.redirect(url);
      } else {
        res.json({ url });
      }
    } catch (err) {
      next(err);
    }
  };

  oauthCallback = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!this.oauthService) {
        res.status(501).json({ message: 'OAuth service not configured' });
        return;
      }
      const provider = (req.params.provider || (req.query.provider as string) || '').toLowerCase() as 'google' | 'github';
      const code = (req.query.code || req.body?.code) as string | undefined;
      const state = typeof (req.query.state ?? req.body?.state) === 'string'
        ? String(req.query.state ?? req.body?.state)
        : undefined;
      const savedState = typeof req.cookies?.oauth_state === 'string'
        ? req.cookies.oauth_state
        : undefined;

      // Fail-closed OAuth CSRF state check: both state param and httpOnly cookie MUST exist and match
      const stateValid = Boolean(
        savedState &&
        state &&
        Buffer.byteLength(savedState) === Buffer.byteLength(state) &&
        crypto.timingSafeEqual(Buffer.from(savedState), Buffer.from(state))
      );
      if (!stateValid) {
        res.status(400).json({ message: 'Invalid OAuth state' });
        return;
      }

      if (!code) {
        res.status(400).json({ message: 'Missing OAuth authorization code' });
        return;
      }

      res.clearCookie('oauth_state', CLEAR_COOKIE_OPTIONS);

      const result = await this.oauthService.handleCallback(provider, code, req.ip);

      if (result.mfaRequired) {
        if (req.headers.accept?.includes('application/json')) {
          res.json({ mfaRequired: true, mfaToken: result.mfaToken });
        } else {
          // Deliver MFA challenge token in httpOnly cookie (never leak JWT in URL query string)
          res.cookie('mfa_token', result.mfaToken, {
            httpOnly: true,
            secure: IS_PROD,
            sameSite: 'lax',
            maxAge: 5 * 60 * 1000,
            path: '/',
          });
          res.redirect('/login?mfa=1');
        }
        return;
      }

      this.setSession(res, result.tokens);

      if (req.headers.accept?.includes('application/json') || req.method === 'POST') {
        res.json(toResponse(
          result.user.id,
          result.user.name,
          result.user.email,
          result.user.role,
          result.user.isVerified,
          result.org.id
        ));
      } else {
        res.redirect('/');
      }
    } catch (err: any) {
      if (!req.headers.accept?.includes('application/json') && req.method === 'GET') {
        res.redirect(`/login?error=${encodeURIComponent(err?.message || 'OAuth authentication failed')}`);
        return;
      }
      next(err);
    }
  };
}
