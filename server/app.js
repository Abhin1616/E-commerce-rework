import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { createSession } from './config/session.js';
import passport from './config/passport.js';
import customerRoute from './routes/customerRoute.js';
import sellerRoute from './routes/sellerRoute.js';
import { sendError } from './utils/errors.js';
import { securityHeaders, apiLimiter, authLimiter } from './security.js';

const app = express();

app.use(securityHeaders);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(cookieParser());

// Above the session, so a health check never creates or reads one.
app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use(apiLimiter);
app.post(['/shoppingApp/:role/login', '/shoppingApp/:role/register'], authLimiter);

app.use(createSession());
app.use(passport.initialize());
app.use(passport.session());

app.use('/shoppingApp/customer', customerRoute(env.secret, env.refreshSecret));
app.use('/shoppingApp/seller', sellerRoute(env.secret, env.refreshSecret));

const verifyToken = (req, res, next) => {
    passport.authenticate('jwt', { session: false }, (err, user) => {
        if (err) return next(err);
        if (!user) return sendError(res, 403, 'Please log in again');
        req.user = user;
        next();
    })(req, res, next);
};

app.get('/shoppingApp/verify-token', verifyToken, (req, res) => {
    res.status(200).json({ message: 'Token valid' });
});
app.get('/shoppingApp/logout', verifyToken, async (req, res, next) => {
    try {
        await req.user.constructor.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
        res.json({ message: 'Logout successful' });
    } catch (error) {
        next(error);
    }
});
app.get('*', (req, res) => {
    res.status(404).json('Page Not Found!');
});

// Errors end up here. Log the details, but don't send them to the user.
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    const status = err.status || 500;
    res.status(status).json({ message: status < 500 ? 'Invalid request' : 'Something went wrong' });
});

export default app;
