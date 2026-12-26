import 'dotenv/config';
import dns from 'node:dns';

// Some networks refuse the lookup that mongodb+srv addresses need. This lets .env name other DNS servers.
if (process.env.DNS_SERVERS) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()));

// Stop at startup if something essential is missing, instead of failing on the first request.
const required = ['MONGODB_URL', 'SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
    console.error(`Missing environment variables: ${missing.join(', ')}`);
    process.exit(1);
}

export const env = {
    port: process.env.PORT || 3000,
    mongoUrl: process.env.MONGODB_URL,
    secret: process.env.SECRET,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
