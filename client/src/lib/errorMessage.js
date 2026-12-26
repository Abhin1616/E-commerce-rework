// The text to show the user when a request fails.
export const errorMessage = (err) => err.response?.data?.message || 'Could not reach the server. Try again.';
