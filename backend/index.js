import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { serve } from 'inngest/express';
import { inngest } from './inngest/client.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { onTicketCreate } from './inngest/functions/on-resume-generate.js';

// routes
import userRoutes from './routes/user.route.js';
import resumeRoutes from './routes/resume.route.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: './.env' });

app.use(cors());
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

app.use('/api/auth', userRoutes)
app.use('/api/resume', resumeRoutes)

app.use(
    "/api/inngest",
    serve({
        client: inngest,
        functions: [onTicketCreate],
    })
)

app.get('/health-check', (req, res) => {
    res.status(200).json({
        message: 'Server is running',
        status: 'OK'
    });
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        // console.log(process.env);

        app.listen(process.env.PORT, () => {
            console.log(`Server is running on port ${process.env.PORT}`);
        });
    })
    .catch(err => {
        console.error('Error connecting to MongoDB:', err);
    });