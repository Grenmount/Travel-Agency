import User from '../models/User.js';

export const initializeDefaultUsers = async () => {
  try {
    // Check if admin exists
    const adminExists = await User.findOne({ email: 'admin@savari.com' });
    if (!adminExists) {
      const admin = new User({
        name: 'Admin User',
        email: 'admin@savari.com',
        password: 'admin123',
        role: 'Admin'
      });
      await admin.save();
      console.log('✅ Default admin user created');
    }

    // Check if employee exists
    const employeeExists = await User.findOne({ email: 'employee@savari.com' });
    if (!employeeExists) {
      const employee = new User({
        name: 'Employee User',
        email: 'employee@savari.com',
        password: 'employee123',
        role: 'Employee'
      });
      await employee.save();
      console.log('✅ Default employee user created');
    }
  } catch (error) {
    console.error('Error initializing default users:', error);
  }
};

