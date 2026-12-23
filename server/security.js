import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';

const fifteenMinutes = 15 * 60 * 1000;
const limiter = (limit, message, extra = {}) =>
    rateLimit({ windowMs: fifteenMinutes, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: { message }, ...extra });

// Adds security headers to every response.
export const securityHeaders = helmet();

// A general cap for each IP address.
export const apiLimiter = limiter(500, 'Too many requests. Try again in a few minutes.');

// A much lower cap on failed logins and sign-ups, to slow down password guessing.
export const authLimiter = limiter(10, 'Too many attempts. Try again in 15 minutes.', { skipSuccessfulRequests: true });
