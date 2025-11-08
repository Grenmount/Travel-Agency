import express from 'express';
import { authenticateToken, authorizeAdmin } from '../middleware/auth.js';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import Attendance from '../models/Attendance.js';
import Account from '../models/Account.js';

const router = express.Router();

// Get employee productivity report (Admin only)
router.get('/productivity', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const employees = await User.find({ role: 'Employee' });
    
    const productivityReport = await Promise.all(
      employees.map(async (employee) => {
        // Get bookings handled by employee
        const bookings = await Booking.find({ employeeId: employee._id });
        const bookingsCount = bookings.length;
        const bookingsRevenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);

        // Get attendance records
        const attendanceRecords = await Attendance.find({ employeeId: employee._id });
        const attendanceCount = attendanceRecords.length;
        const presentCount = attendanceRecords.filter(a => a.status === 'Present').length;
        const attendanceRate = attendanceCount > 0 ? (presentCount / attendanceCount) * 100 : 0;

        // Get total revenue contributed (from accounts)
        const revenueAccounts = await Account.find({
          employeeId: employee._id,
          type: 'Income'
        });
        const revenueContributed = revenueAccounts.reduce((sum, a) => sum + (a.amount || 0), 0);

        return {
          employeeId: employee._id,
          employeeName: employee.name,
          email: employee.email,
          bookingsHandled: bookingsCount,
          bookingsRevenue,
          attendanceCount,
          presentDays: presentCount,
          attendanceRate: Math.round(attendanceRate * 100) / 100,
          revenueContributed,
          totalContribution: bookingsRevenue + revenueContributed
        };
      })
    );

    // Sort by total contribution
    productivityReport.sort((a, b) => b.totalContribution - a.totalContribution);

    res.json(productivityReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

