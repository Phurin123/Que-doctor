import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

function AdminDashboard() {
    const location = useLocation();
    const menu = [
        { path: '/admin/doctors', label: '👨‍⚕️ จัดการแพทย์', icon: '👨‍⚕️' },
        { path: '/admin/bookings', label: '📅 จัดการการจอง', icon: '📅' },
        { path: '/admin/patients', label: '👤 จัดการผู้ป่วย', icon: '👤' }
    ];

    return (
        <div className="flex gap-6">
            <div className="w-64 bg-white rounded shadow p-4">
                <h2 className="text-xl font-bold mb-4">Admin Panel</h2>
                <nav className="space-y-2">
                    {menu.map(item => (
                        <Link 
                            key={item.path} 
                            to={item.path} 
                            className={`block px-3 py-2 rounded transition ${
                                location.pathname === item.path 
                                    ? 'bg-blue-600 text-white' 
                                    : 'hover:bg-gray-100'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
            </div>
            <div className="flex-1 bg-white rounded shadow p-6">
                <Outlet />
            </div>
        </div>
    );
}

export default AdminDashboard;