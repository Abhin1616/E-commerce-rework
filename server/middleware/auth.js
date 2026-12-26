import passport from '../config/passport.js';
import { sendError } from '../utils/errors.js';

// Lets the request through only for a valid token, optionally of one user type.
export const requireAuth = (userType) => (req, res, next) => {
    passport.authenticate('jwt', { session: false }, (err, user) => {
        if (err) return next(err);
        if (!user || (userType && user.userType !== userType)) return sendError(res, 401, 'Unauthorized');
        req.user = user;
        next();
    })(req, res, next);
};
