import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

function DoctorAppointmentsPage() {
    const { token } = useAuth();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    useEffect(() => {
        fetchAppointments();
    }, []);
    
    const fetchAppointments = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/bookings/doctor-appointments');
            setBookings(response.data);
        } catch (err) {
            setError('ไม่สามารถโหลดข้อมูลคิวได้');
        } finally {
            setLoading(false);
        }
    };
    
    const cancelBooking = async (bookingId) => {
        if (!window.confirm('คุณต้องการยกเลิกการจองนี้ใช่หรือไม่?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`);
            fetchAppointments();
        } catch (err) {
            alert('ยกเลิกไม่สำเร็จ');
        }
    };
    
    if (loading) return <div className="text-center py-8">กำลังโหลด...</div>;
    
    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">รายการคิวของฉัน (หมอ)</h1>
            {bookings.length === 0 ? (
                <div className="bg-yellow-50 p-4 rounded text-center">ไม่มีคิวในขณะนี้</div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <h3 className="text-xl font-semibold">ผู้ป่วย: {booking.patient_name}</h3>
                                    <p className="text-gray-600">เบอร์โทร: {booking.patient_phone}</p>
                                </div>
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                                    {booking.status === 'confirmed' ? 'ยืนยันแล้ว' : booking.status}
                                </span>
                            </div>
                            <div className="mb-3">
                                <p>📅 วันที่: {format(new Date(booking.booking_date), 'dd MMMM yyyy', { locale: th })}</p>
                                <p>⏰ เวลา: {booking.booking_time.substring(0, 5)} น.</p>
                            </div>
                            {booking.status === 'confirmed' && (
                                <button
                                    onClick={() => cancelBooking(booking.id)}
                                    className="text-red-600 hover:text-red-800 text-sm"
                                >
                                    ยกเลิกการนัดหมาย
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default DoctorAppointmentsPage;