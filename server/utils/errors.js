// Every account error has the same shape. `error` repeats `message` because some older pages still read it.
export const sendError = (res, status, message) => res.status(status).json({ message, error: message });
