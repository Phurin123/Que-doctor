import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import HomePage from './pages/HomePage';
import DoctorsPage from './pages/DoctorsPage';
import DoctorDetailPage from './pages/DoctorDetailPage';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MyBookingsPage from './pages/MyBookingsPage';
import DoctorAppointmentsPage from './pages/DoctorAppointmentsPage';
import DoctorAvailabilityPage from './pages/DoctorAvailabilityPage';
import ProfilePage from './pages/ProfilePage';
// Import admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminBookings from './pages/admin/AdminBookings';
import AdminPatients from './pages/admin/AdminPatients';

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="min-h-screen bg-gray-50">
                    <Navbar />
                    <main className="container mx-auto px-4 py-8">
                        <Routes>
                            <Route path="/" element={<HomePage />} />
                            <Route path="/doctors" element={<DoctorsPage />} />
                            <Route path="/doctors/:id" element={<DoctorDetailPage />} />
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            
                            <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
                            <Route path="/my-bookings" element={<PrivateRoute requiredRole="patient"><MyBookingsPage /></PrivateRoute>} />
                            <Route path="/doctor-appointments" element={<PrivateRoute requiredRole="doctor"><DoctorAppointmentsPage /></PrivateRoute>} />
                            <Route path="/doctor-availability" element={<PrivateRoute requiredRole="doctor"><DoctorAvailabilityPage /></PrivateRoute>} />
                            <Route path="/booking/:doctorId" element={<PrivateRoute requiredRole="patient"><BookingPage /></PrivateRoute>} />
                            
                            {/* Admin Routes */}
                            <Route path="/admin" element={<PrivateRoute requiredRole="admin"><AdminDashboard /></PrivateRoute>}>
                                <Route index element={<Navigate to="/admin/doctors" replace />} />
                                <Route path="doctors" element={<AdminDoctors />} />
                                <Route path="bookings" element={<AdminBookings />} />
                                <Route path="patients" element={<AdminPatients />} />
                            </Route>
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;