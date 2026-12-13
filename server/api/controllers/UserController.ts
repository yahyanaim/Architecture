import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { UserService } from '../../domain/services/UserService';
import { CreateUserSchema, UserResponseDTO } from '../dtos/UserDTO';
import { ValidationException } from '../../domain/exceptions/ValidationException';
import { ActiveUserRequest } from '../middleware/requireActiveUser';
import { audit } from '../../infrastructure/audit';
import { IJobQueue } from '../../domain/interfaces/IJobQueue';
import { APP_URL } from '../../config/index';
import { parsePaginationParams, paginateWithCursor, decodeCursor } from '../../lib/pagination';

const UuidParamSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

export class UserController {
  // `jobQueue` delivers invite emails off the request path (see createUser).
  constructor(private readonly userService: UserService, private readonly jobQueue: IJobQueue) { }

  // INVITE FLOW (tenant-scoped): validates input -> provisions an
  // login-disabled account in the CALLER's org (`req.tenant`, never client
  // input) -> enqueues the invite email with a single-use link -> 201.
  // Returns no secret: the plaintext invite token travels only via email.
  createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const tenantReq = req as ActiveUserRequest;
      if (!tenantReq.tenant) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const parseResult = CreateUserSchema.safeParse(req.body);
      if (!parseResult.success) {
        throw new ValidationException('Invalid input data', parseResult.error.format());
      }

      const dto = parseResult.data;
      const { user, inviteToken, isExistingUser } = await this.userService.createUser(dto.name, dto.email, tenantReq.tenant.orgId);

      if (isExistingUser) {
        this.jobQueue.enqueue(
          'email.send',
          {
            to: user.email,
            subject: `You've been added to ${tenantReq.account?.name ? `${tenantReq.account.name}'s workspace` : 'a new workspace'}`,
            text: `Hi ${user.name}, you have been added to a new workspace. You can switch to it anytime from your workspace menu: ${APP_URL}`,
            kind: 'invite',
          }
        ).catch(() => undefined);
      } else {
        this.jobQueue.enqueue(
          'email.send',
          {
            to: user.email,
            subject: `You've been invited to join ${tenantReq.account?.name ?? 'a workspace'}`,
            text: `Hi ${user.name}, you've been invited. Set your password (valid 7 days): ${APP_URL}/invite?token=${inviteToken}`,
            kind: 'invite',
          }
        ).catch(() => undefined);
      }
      audit('user.invited', tenantReq.account?.id ?? 'unknown', {
        targetUserId: user.id,
        orgId: tenantReq.tenant.orgId,
        isExistingUser,
      });

      const response: UserResponseDTO = {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        isActive: user.isActive,
        role: user.role
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Tenant-scoped: admins list their OWN org (see UserService).
      const tenantReq = req as ActiveUserRequest;
      if (!tenantReq.tenant) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const users = await this.userService.getAllUsers(tenantReq.tenant.orgId);

      const response: UserResponseDTO[] = users.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        isActive: user.isActive,
        role: user.role
      }));

      const { cursor, limit } = parsePaginationParams(req.query as Record<string, unknown>, 50, 100);

      let filteredUsers = response;
      if (cursor) {
        const decoded = decodeCursor<{ id: string }>(cursor);
        if (decoded?.id) {
          const cursorIndex = filteredUsers.findIndex(u => u.id === decoded.id);
          if (cursorIndex >= 0) {
            filteredUsers = filteredUsers.slice(cursorIndex + 1);
          }
        }
      }

      const paginated = paginateWithCursor(filteredUsers, limit, (u) => ({ id: u.id }));

      res.setHeader('X-Next-Cursor', paginated.nextCursor || '');
      res.setHeader('X-Has-More', String(paginated.hasMore));

      // Backwards compatibility: If legacy unversioned /api request without pagination params, return array
      const isLegacyUnpaginated =
        !req.baseUrl.includes('/v1') &&
        !req.originalUrl.includes('/v1') &&
        req.query.cursor === undefined &&
        req.query.limit === undefined;

      if (isLegacyUnpaginated) {
        res.status(200).json(response);
      } else {
        res.status(200).json(paginated);
      }
    } catch (error) {
      next(error);
    }
  };

  toggleStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Tenant binding (see createUser): the service enforces target-in-org,
      // but the org itself must come from the server-side chain, not params.
      const tenantReq = req as ActiveUserRequest;
      if (!tenantReq.tenant) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const parseResult = UuidParamSchema.safeParse(req.params);
      if (!parseResult.success) {
        throw new ValidationException('Invalid user ID', parseResult.error.format());
      }
      const { id } = parseResult.data;

      const user = await this.userService.toggleUserStatus(
        id,
        tenantReq.tenant.orgId,
        tenantReq.account?.id ?? tenantReq.user?.userId
      );

      const response: UserResponseDTO = {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
        isActive: user.isActive,
        role: user.role
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authReq = req as ActiveUserRequest;
      if (!authReq.tenant) {
        res.status(401).json({ message: 'Unauthorized' });
        return;
      }
      const parseResult = UuidParamSchema.safeParse(req.params);
      if (!parseResult.success) {
        throw new ValidationException('Invalid user ID', parseResult.error.format());
      }
      const { id } = parseResult.data;

      await this.userService.deleteUser(
        id,
        authReq.tenant.orgId,
        authReq.account?.id ?? authReq.user?.userId
      );
      audit('user.deleted', authReq.user?.userId ?? 'unknown', { targetUserId: id });
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
