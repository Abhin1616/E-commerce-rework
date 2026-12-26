// Every account error has the same shape. `error` repeats `message` because some older pages still read it.
export const sendError = (res, status, message) => res.status(status).json({ message, error: message });

// For unexpected errors: log the details, send the user nothing sensitive.
export const fail = (res, error) => {
    console.error(error);
    sendError(res, 500, 'Something went wrong');
};
