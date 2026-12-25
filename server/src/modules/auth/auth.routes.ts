import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES } from '../../utils/constants';
import { authenticate } from '../../middleware/auth';
import * as authService from './auth.service';
import { env, isDeployed } from '../../config/env';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const refreshCookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  // HTTPS-only once deployed. The site and API share one origin, so `lax` is enough.
  secure: isDeployed(env.NODE_ENV),
  path: `${env.API_PREFIX}/auth`,
};

authRouter.post(
  '/login',
  validate({ body: loginSchema }),
  asyncHandler(async (req, res) => {
    const result = await authService.loginWithEmailPassword(req.body.email, req.body.password, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
      requestId: req.requestId,
    });
    res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);
    sendSuccess(
      res,
      { accessToken: result.accessToken, user: result.user },
      'Signed in successfully',
    );
  }),
);

authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken as string | undefined;
    if (!token) {
      throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Refresh token missing.');
    }
    const result = await authService.refreshSession(token);
    res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);
    sendSuccess(res, { accessToken: result.accessToken, user: result.user }, 'Session refreshed');
  }),
);

authRouter.post(
  '/logout',
  authenticate,
  asyncHandler(async (req, res) => {
    await authService.logoutUser(req.user!.id, {
      ipAddress: req.ip,
      userAgent: req.header('user-agent'),
      requestId: req.requestId,
    });
    res.clearCookie('refreshToken', refreshCookieOptions);
    sendSuccess(res, null, 'Signed out successfully');
  }),
);

authRouter.post(
  '/forgot-password',
  validate({ body: z.object({ email: z.string().trim().email() }) }),
  asyncHandler(async (_req, res) => {
    // Always return generic success to prevent account enumeration.
    // Wire email provider adapter before enabling live password resets.
    sendSuccess(
      res,
      null,
      'If an account exists for that email, a password reset instruction will be queued.',
    );
  }),
);

authRouter.post(
  '/2fa/verify',
  authenticate,
  validate({ body: z.object({ code: z.string().trim().min(6).max(8) }) }),
  asyncHandler(async (_req, _res) => {
    throw new AppError(
      501,
      ERROR_CODES.INTEGRATION_ERROR,
      '2FA TOTP verification is planned for Phase 1 hardening and is not yet configured.',
    );
  }),
);
