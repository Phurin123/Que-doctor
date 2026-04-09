import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchBookings = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get('/api/admin/bookings');
            // ✅ ตรวจสอบว่าเป็น array
            if (Array.isArray(res.data)) {
                setBookings(res.data);
            } else {
                console.error('API did not return array:', res.data);
                setError('ข้อมูลที่ได้รับไม่ถูกต้อง');
                setBookings([]);
            }
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.error || err.message;
            setError(errorMsg);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const updateStatus = async (id, status) => {
        try {
            await axios.put(`/api/admin/bookings/${id}`, { status });
            fetchBookings();
        } catch (err) {
            alert('อัปเดตสถานะไม่สำเร็จ');
        }
    };

    const deleteBooking = async (id) => {
        if (window.confirm('ยืนยันลบการจองนี้?')) {
            try {
                await axios.delete(`/api/admin/bookings/${id}`);
                fetchBookings();
            } catch (err) {
                alert('ลบไม่สำเร็จ');
            }
        }
    };

    if (loading) return <div className="text-center py-8">กำลังโหลด...</div>;
    if (error) return <div className="text-red-600 text-center p-4">❌ {error}</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">จัดการการจองทั้งหมด</h1>
            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">แพทย์</th>
                            <th className="p-3">ผู้ป่วย</th>
                            <th className="p-3">เบอร์โทร</th>
                            <th className="p-3">วันที่</th>
                            <th className="p-3">เวลา</th>
                            <th className="p-3">สถานะ</th>
                            <th className="p-3">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="text-center p-4 text-gray-500">ไม่พบข้อมูลการจอง</td>
                            </tr>
                        ) : (
                            bookings.map(b => (
                                <tr key={b.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{b.id}</td>
                                    <td className="p-3">{b.doctor_name}</td>
                                    <td className="p-3">{b.patient_name}</td>
                                    <td className="p-3">{b.patient_phone}</td>
                                    <td className="p-3">{b.booking_date}</td>
                                    <td className="p-3">{b.booking_time.substring(0,5)}</td>
                                    <td className="p-3">
                                        <select 
                                            value={b.status} 
                                            onChange={(e) => updateStatus(b.id, e.target.value)} 
                                            className="border rounded p-1"
                                        >
                                            <option value="confirmed">✅ ยืนยันแล้ว</option>
                                            <option value="cancelled">❌ ยกเลิกแล้ว</option>
                                            <option value="pending">⏳ รอดำเนินการ</option>
                                        </select>
                                    </td>
                                    <td className="p-3">
                                        <button onClick={() => deleteBooking(b.id)} className="text-red-600 hover:underline">ลบ</button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminBookings;