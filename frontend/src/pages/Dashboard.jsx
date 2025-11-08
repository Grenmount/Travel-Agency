import { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, Plane, Clock, DollarSign } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [stats, setStats] = useState({
    bookings: 0,
    flights: 0,
    attendance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    profit: 0
  });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [bookingsRes, flightsRes, attendanceRes, accountsRes] = await Promise.all([
        axios.get('/api/bookings'),
        axios.get('/api/flights'),
        axios.get('/api/attendance'),
        axios.get('/api/accounts/summary')
      ]);

      setStats({
        bookings: bookingsRes.data.length,
        flights: flightsRes.data.length,
        attendance: attendanceRes.data.length,
        totalIncome: accountsRes.data.totalIncome || 0,
        totalExpenses: accountsRes.data.totalExpenses || 0,
        profit: accountsRes.data.profit || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-turquoise-500"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Here's what's happening with your travel agency today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={Calendar}
          title="Total Bookings"
          value={stats.bookings}
          color="bg-blue-500"
        />
        <StatCard
          icon={Plane}
          title="Active Flights"
          value={stats.flights}
          color="bg-turquoise-500"
        />
        <StatCard
          icon={Clock}
          title="Attendance Records"
          value={stats.attendance}
          color="bg-green-500"
        />
        <StatCard
          icon={DollarSign}
          title="Profit"
          value={`$${stats.profit.toLocaleString()}`}
          color={stats.profit >= 0 ? "bg-emerald-500" : "bg-red-500"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Financial Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Income</span>
              <span className="text-green-600 font-semibold">${stats.totalIncome.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Expenses</span>
              <span className="text-red-600 font-semibold">${stats.totalExpenses.toLocaleString()}</span>
            </div>
            <div className="border-t pt-3 flex justify-between items-center">
              <span className="text-gray-800 font-semibold">Net Profit</span>
              <span className={`font-bold text-lg ${stats.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${stats.profit.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-turquoise-500 to-turquoise-600 rounded-lg shadow-md p-6 text-white">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2">
            <p className="text-turquoise-100">• Add a new booking</p>
            <p className="text-turquoise-100">• Manage flight schedules</p>
            <p className="text-turquoise-100">• Mark attendance</p>
            <p className="text-turquoise-100">• View accounts</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, title, value, color }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-lg text-white`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

