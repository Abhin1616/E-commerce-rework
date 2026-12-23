import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { env } from './config/env.js';
import { createSession } from './config/session.js';
import passport from './config/passport.js';
import customerRoute from './routes/customerRoute.js';
import sellerRoute from './routes/sellerRoute.js';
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
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(403).json({ message: 'Log in first' });
    }
    try {
        const data = jwt.verify(token, env.secret);
        req.user = data.user;
        next();
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expired. Log in again.' : 'Invalid token';
        return res.status(403).json({ message });
    }
};

app.get('/shoppingApp/verify-token', verifyToken, (req, res) => {
    res.status(200).json({ message: 'Token valid' });
});
app.get('/shoppingApp/logout', verifyToken, (req, res) => {
    res.clearCookie('acc_token');
    res.json({ message: 'Logout successful' });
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
