// Page numbers and sizes from the URL, kept inside sensible limits.
export function pagination(query) {
    const page = Math.min(Math.max(parseInt(query.page) || 1, 1), 1000);
    const limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), 50);
    return { limit, skip: (page - 1) * limit };
}

// Treat what the user typed as plain text, not as a regular expression.
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
