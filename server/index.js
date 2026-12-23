import mongoose from 'mongoose';
import { env } from './config/env.js';
import app from './app.js';

mongoose.connect(env.mongoUrl)
    .then(() => {
        console.log('DB connection successful');
        app.listen(env.port, () => console.log(`Listening on Port ${env.port}`));
    })
    .catch((e) => {
        console.log(e);
        process.exit(1);
    });
