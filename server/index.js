import mongoose from 'mongoose';
import { env } from './config/env.js';
import app from './app.js';

process.on('unhandledRejection', (error) => console.error(error));

mongoose.connect(env.mongoUrl)
    .then(() => {
        console.log('DB connection successful');
        const server = app.listen(env.port, () => console.log(`Listening on Port ${env.port}`));
        // Finish the requests already running, then close the database, when the host stops the app.
        const stop = () => server.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
        process.once('SIGINT', stop);
        process.once('SIGTERM', stop);
    })
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
