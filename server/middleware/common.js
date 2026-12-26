import mongoose from 'mongoose';
import { sendError } from '../utils/errors.js';

// One line per finished request: method, path, status and time taken.
export function requestLog(req, res, next) {
    const start = Date.now();
    const path = req.path;
    res.on('finish', () => console.log(`${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`));
    next();
}

// Used with router.param: rejects IDs that are not in MongoDB's format.
export function checkId(req, res, next, id) {
    if (!mongoose.isValidObjectId(id)) return sendError(res, 400, 'Invalid id');
    next();
}

export function errorHandler(err, req, res, next) {
    console.error(err);
    if (res.headersSent) return next(err);
    const status = err.name === 'MulterError' ? 400 : err.status || 500;
    sendError(res, status, status < 500 ? 'Invalid request' : 'Something went wrong');
}
