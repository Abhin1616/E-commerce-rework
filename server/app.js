import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import { env } from './config/env.js';
import { createSession } from './config/session.js';
import passport from './config/passport.js';
import customerRoute from './routes/customerRoute.js';
import sellerRoute from './routes/sellerRoute.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(cookieParser());

// Above the session, so a health check never creates or reads one.
app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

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

export default app;
