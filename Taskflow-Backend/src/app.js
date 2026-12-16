import express from 'express';
import cors from 'cors';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import userRoutes from './routes/userRoutes.js'
import workspaceRoutes from './routes/workspaceRoutes.js';
import authRoutes from './routes/authRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import activityRoutes from './routes/activityRoutes.js';
import timerRoutes from './routes/timerRoutes.js';
import bugRoutes from './routes/bugRoutes.js';
import path from 'path';
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use('/api/users',userRoutes);
app.use('/api/workspaces',workspaceRoutes);
app.use('/api/auth',authRoutes);
app.use('/api',projectRoutes);
app.use('/api',taskRoutes);
app.use('/api',commentRoutes);
app.use('/api/notifications',notificationRoutes);
app.use('/api',dashboardRoutes);
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || 'uploads'), {
  index: false,
  setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
}));
app.use('/api',activityRoutes);
app.use('/api',timerRoutes);
app.use('/api',bugRoutes);
app.get('/api/health', (req, res) => res.status(200).json({ success: true, data: { status: 'ok' } }));
app.use(notFound);      
app.use(errorHandler);

export default app;