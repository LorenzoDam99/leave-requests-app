import 'reflect-metadata';
import { createServer } from 'http';
import app from './app';
import mongoose from 'mongoose';
import { MONGODB_URI, PORT } from './config';

mongoose.set('debug', true);
mongoose.connect(MONGODB_URI)
    .then(_ => {
        createServer(app).listen(PORT, () => {
            console.log(`Server listening on port ${PORT}`);
        });
    })
    .catch(err => {
        console.error(err);
    })

