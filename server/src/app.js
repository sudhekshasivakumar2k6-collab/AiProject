import express from 'express';
import cors from 'cors';
import authRoutes         from './routes/authRoutes.js';
import employeeRoutes     from './routes/employeeRoutes.js';
import salaryRoutes       from './routes/salaryRoutes.js';
import attendanceRoutes   from './routes/attendanceRoutes.js';
import timeOffRoutes      from './routes/timeOffRoutes.js';
import payrollRoutes      from './routes/payrollRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import documentRoutes     from './routes/documentRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'HRMS API is healthy', timestamp: new Date().toISOString() })
);

app.use('/api/auth',                         authRoutes);
app.use('/api/employees',                    employeeRoutes);
app.use('/api/employees/:employeeId/salary', salaryRoutes);
app.use('/api/attendance',                   attendanceRoutes);
app.use('/api/time-off',                     timeOffRoutes);
app.use('/api/payroll',                      payrollRoutes);
app.use('/api/notifications',                notificationRoutes);
app.use('/api/documents',                    documentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
