import fs from 'fs';
import path from 'path';
import { Resend } from 'resend';
import { logger } from './observability';
import { RESEND_API_KEY, MAIL_FROM, MAILER_DRIVER, DATA_DIR } from '../config/index';
import { getOrCreateCircuitBreaker } from './resilience/CircuitBreaker';
import { startSpan } from './telemetry';

// ============================================================================
// Mailer PORT + adapters.
// - `LogMailer` uses async fs.promises (never blocks Node.js event loop, §3.5).
// - `ResendMailer` wraps calls in a CircuitBreaker + tracing span (§5.1, §7.2).
// ============================================================================

export interface Email {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface Mailer {
  send(email: Email): Promise<void>;
}

const resendCircuit = getOrCreateCircuitBreaker('resend', {
  failureThreshold: 5,
  resetTimeoutMs: 30_000,
});

export class LogMailer implements Mailer {
  async send(email: Email): Promise<void> {
    const dir = path.join(DATA_DIR || path.join(process.cwd(), 'data'), 'outbox');
    await fs.promises.mkdir(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}-${Math.random().toString(36).slice(2)}.eml`);
    await fs.promises.writeFile(
      file,
      `To: ${email.to}\nSubject: ${email.subject}\nDate: ${new Date().toUTCString()}\n\n${email.text}\n`,
      'utf8'
    );
    logger.info('[mail] queued to outbox', { to: email.to, subject: email.subject, file });
  }
}

export class ResendMailer implements Mailer {
  private resend: Resend;
  private from: string;

  constructor(apiKey = RESEND_API_KEY, from = MAIL_FROM, customClient?: Resend) {
    if (!apiKey && !customClient) {
      throw new Error('RESEND_API_KEY is required for ResendMailer');
    }
    this.resend = customClient ?? new Resend(apiKey);
    this.from = from;
  }

  async send(email: Email): Promise<void> {
    await startSpan(
      'mail.resend.send',
      async () => {
        await resendCircuit.execute(async () => {
          const { data, error } = await this.resend.emails.send({
            from: this.from,
            to: email.to,
            subject: email.subject,
            text: email.text,
            html: email.html,
          });

          if (error) {
            logger.error('[mail] resend send failed', { error: error.message, to: email.to });
            throw new Error(`Resend email delivery failed: ${error.message}`);
          }

          logger.info('[mail] sent via resend', { id: data?.id, to: email.to, subject: email.subject });
        });
      },
      { 'peer.service': 'resend' }
    );
  }
}

export function createMailer(): Mailer {
  if (MAILER_DRIVER === 'resend' && RESEND_API_KEY) {
    return new ResendMailer();
  }
  return new LogMailer();
}
