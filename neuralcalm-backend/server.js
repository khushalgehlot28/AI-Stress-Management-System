import express from 'express';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import authRoutes from './src/routes/auth.js';
import dashboardRoutes from './src/routes/dashboard.js';
import stressRoutes from './src/routes/stress.js';
import realtimeRoutes from './src/routes/realtime.js';
import consultationRoutes from './src/routes/consultation.js';
import reportsRoutes from './src/routes/reports.js';
import aiRoutes from './src/routes/aiChat.js';
import doctorRoutes from './src/routes/doctor.js';
import errorHandler from './src/middleware/errorHandler.js';
import { verifyToken } from './src/middleware/auth.js';

import { startMonthlyReportsCron } from './src/services/monthlyReportsCron.js';

dotenv.config();

const app = express();

const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

app.set('io', io);

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many login attempts, please try again later.' }
});

const upload = multer({ dest: './uploads' });

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));
app.use(globalLimiter);

app.post('/api/auth/upload-avatar', verifyToken, upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded.' });
  }

  res.json({ success: true, file: { filename: req.file.filename, originalname: req.file.originalname } });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analysis', stressRoutes);
app.use('/api/realtime', realtimeRoutes);
app.use('/api/consultation', consultationRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/doctor', doctorRoutes);

app.use(errorHandler);

io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    return next(new Error('Authentication token required for socket connection.'));
  }

  try {
    const { verifyJwt } = await import('./src/utils/jwt.js');
    const payload = verifyJwt(token, process.env.JWT_ACCESS_SECRET);
    socket.user = payload;
    return next();
  } catch (error) {
    return next(new Error('Invalid or expired token.'));
  }
});

io.on('connection', (socket) => {
  socket.on('join_consultation', ({ doctorId, patientId }) => {
    const room = `consultation_${doctorId}_${patientId}`;
    socket.join(room);
  });

  socket.on('send_message', (payload) => {
    const { doctorId, patientId, message } = payload;
    const room = `consultation_${doctorId}_${patientId}`;
    io.to(room).emit('receive_message', payload);
  });

  socket.on('typing', ({ doctorId, patientId }) => {
    const room = `consultation_${doctorId}_${patientId}`;
    socket.to(room).emit('typing', { doctorId, patientId });
  });

  socket.on('stop_typing', ({ doctorId, patientId }) => {
    const room = `consultation_${doctorId}_${patientId}`;
    socket.to(room).emit('stop_typing', { doctorId, patientId });
  });

  // Optional typing/read events for improved UX.
  socket.on('user_joined', ({ doctorId, patientId, userRole }) => {
    const room = `consultation_${doctorId}_${patientId}`;
    socket.to(room).emit('user_joined', { doctorId, patientId, userRole });
  });

  socket.on('read_receipt', async ({ doctorId, patientId, messageId }) => {
    const room = `consultation_${doctorId}_${patientId}`;
    // Persisting read state is handled by HTTP call (markMessagesRead) when messages are fetched.
    // For real-time UI we still emit a receipt event.
    io.to(room).emit('read_receipt', { doctorId, patientId, messageId });
  });
});


// Start cron jobs
startMonthlyReportsCron(console);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`NeuralCalm backend running on port ${PORT}`);
});

