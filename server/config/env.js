import 'dotenv/config';

// Stop at startup if something essential is missing, instead of failing on the first request.
const required = ['MONGODB_URL', 'SECRET', 'REFRESH_SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
}

export const env = {
    port: process.env.PORT || 3000,
    mongoUrl: process.env.MONGODB_URL,
    secret: process.env.SECRET,
    refreshSecret: process.env.REFRESH_SECRET,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
