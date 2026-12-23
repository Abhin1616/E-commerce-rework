import session from 'express-session';
import MongoStore from 'connect-mongo';
import { env } from './env.js';

const oneWeek = 1000 * 60 * 60 * 24 * 7;

export function createSession() {
    const store = MongoStore.create({
        mongoUrl: env.mongoUrl,
        touchAfter: 24 * 60 * 60,
        crypto: { secret: env.secret },
    });
    store.on('error', (e) => console.log('Session Store Error', e));

    return session({
        store,
        secret: env.secret,
        resave: false,
        saveUninitialized: false,
        cookie: { httpOnly: true, maxAge: oneWeek },
    });
}
