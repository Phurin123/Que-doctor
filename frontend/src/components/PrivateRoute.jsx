import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function PrivateRoute({ children, requiredRole }) {
    const { user, loading } = useAuth();
    
    if (loading) {
        return <div className="text-center py-8">กำลังโหลด...</div>;
    }
    
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    
    if (requiredRole && user.role !== requiredRole) {
        return <Navigate to="/" replace />;
    }
    
    return children;
}

export default PrivateRoute;