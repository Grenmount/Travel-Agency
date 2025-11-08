import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Enquiries from './pages/Enquiries';
import NameLists from './pages/NameLists';
import Bookings from './pages/Bookings';
import Flights from './pages/Flights';
import Attendance from './pages/Attendance';
import Accounts from './pages/Accounts';
import Reports from './pages/Reports';
import Layout from './components/Layout';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="namelists" element={<NameLists />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="flights" element={<Flights />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="accounts" element={<Accounts />} />
            <Route
              path="reports"
              element={
                <PrivateRoute adminOnly>
                  <Reports />
                </PrivateRoute>
              }
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

