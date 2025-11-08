import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import bookingRoutes from './routes/bookings.js';
import flightRoutes from './routes/flights.js';
import attendanceRoutes from './routes/attendance.js';
import accountRoutes from './routes/accounts.js';
import reportRoutes from './routes/reports.js';
import enquiryRoutes from './routes/enquiries.js';
import nameListRoutes from './routes/nameLists.js';
import { initializeDefaultUsers } from './config/defaultUsers.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/namelists', nameListRoutes);

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/savari-travel')
  .then(() => {
    console.log('✅ MongoDB Connected');
    // Initialize default users after DB connection
    initializeDefaultUsers();
  })
  .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Savari Travel Agency API is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

