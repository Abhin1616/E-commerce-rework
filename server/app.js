import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import passport from './config/passport.js';
import customerRoute from './routes/customerRoute.js';
import sellerRoute from './routes/sellerRoute.js';
import { requireAuth } from './middleware/auth.js';
import { requestLog, errorHandler } from './middleware/common.js';
import { sendError } from './utils/errors.js';
import { securityHeaders, apiLimiter, authLimiter } from './security.js';

const app = express();

app.use(securityHeaders);
app.use(requestLog);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Reports 503 when the database is unreachable, so a host can tell the app is unhealthy.
app.get('/api/health', (req, res) => {
    const ok = mongoose.connection.readyState === 1;
    res.status(ok ? 200 : 503).json({ ok });
});

app.use(apiLimiter);
app.post(['/shoppingApp/:role/login', '/shoppingApp/:role/register'], authLimiter);
app.use(passport.initialize());

app.use('/shoppingApp/customer', customerRoute(env.secret));
app.use('/shoppingApp/seller', sellerRoute(env.secret));

app.get('/shoppingApp/verify-token', requireAuth(), (req, res) => {
    res.json({ message: 'Token valid' });
});
app.get('/shoppingApp/logout', requireAuth(), async (req, res, next) => {
    try {
        await req.user.constructor.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
        res.json({ message: 'Logout successful' });
    } catch (error) {
        next(error);
    }
});
app.use((req, res) => sendError(res, 404, 'Not found'));
app.use(errorHandler);

export default app;
