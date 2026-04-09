import React from 'react';
import { useAuth } from '../context/AuthContext';

function ProfilePage() {
    const { user } = useAuth();
    
    if (!user) return null;
    
    return (
        <div className="max-w-md mx-auto">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-2xl font-bold mb-4">โปรไฟล์ของฉัน</h1>
                <div className="space-y-3">
                    <p><span className="font-medium">ชื่อ:</span> {user.name}</p>
                    <p><span className="font-medium">อีเมล:</span> {user.email}</p>
                    <p><span className="font-medium">เบอร์โทร:</span> {user.phone || '-'}</p>
                    <p><span className="font-medium">บทบาท:</span> {user.role === 'patient' ? 'ผู้ป่วย' : 'แพทย์'}</p>
                    {user.specialty && <p><span className="font-medium">ความชำนาญ:</span> {user.specialty}</p>}
                </div>
            </div>
        </div>
    );
}

export default ProfilePage;