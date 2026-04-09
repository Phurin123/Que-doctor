import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

function DoctorAvailabilityPage() {
    const { token } = useAuth();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);

    // สถานะความว่าง
    const [availabilities, setAvailabilities] = useState([]);
    const [unavailableDates, setUnavailableDates] = useState([]);

    // ฟอร์มเพิ่มเวลาว่าง
    const [availabilityForm, setAvailabilityForm] = useState({
        available_date: '',
        start_time: '09:00',
        end_time: '17:00'
    });

    // ฟอร์มบล็อกวันที่
    const [unavailableForm, setUnavailableForm] = useState({
        unavailable_date: '',
        reason: ''
    });

    useEffect(() => {
        fetchDoctorProfile();
        fetchAvailability();
    }, []);

    const fetchDoctorProfile = async () => {
        try {
            const response = await axios.get('/api/doctors/my-profile');
            setDoctor(response.data);
        } catch (err) {
            console.error('ไม่สามารถโหลดข้อมูลหมอได้');
        } finally {
            setLoading(false);
        }
    };

    const fetchAvailability = async () => {
        try {
            const response = await axios.get('/api/doctors/my-availability');
            setAvailabilities(response.data.availabilities);
            setUnavailableDates(response.data.unavailableDates);
        } catch (err) {
            console.error('ไม่สามารถโหลดข้อมูลความว่างได้');
        }
    };

    const handleAddAvailability = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/doctors/availability', availabilityForm);
            alert('เพิ่มเวลาว่างเรียบร้อยแล้ว');
            setAvailabilityForm({ available_date: '', start_time: '09:00', end_time: '17:00' });
            fetchAvailability();
        } catch (err) {
            alert('เพิ่มเวลาว่างไม่สำเร็จ: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleDeleteAvailability = async (id) => {
        if (!window.confirm('ต้องการลบเวลาว่างนี้?')) return;
        try {
            await axios.delete(`/api/doctors/availability/${id}`);
            fetchAvailability();
        } catch (err) {
            alert('ลบไม่สำเร็จ');
        }
    };

    const handleAddUnavailableDate = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/doctors/unavailable-date', unavailableForm);
            alert('บล็อกวันที่เรียบร้อยแล้ว');
            setUnavailableForm({ unavailable_date: '', reason: '' });
            fetchAvailability();
        } catch (err) {
            alert('บล็อกวันที่ไม่สำเร็จ: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleDeleteUnavailableDate = async (id) => {
        if (!window.confirm('ต้องการลบการบล็อกวันที่นี้?')) return;
        try {
            await axios.delete(`/api/doctors/unavailable-date/${id}`);
            fetchAvailability();
        } catch (err) {
            alert('ลบไม่สำเร็จ');
        }
    };

    if (loading) return <div className="text-center py-8">กำลังโหลด...</div>;

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">จัดการวัน/เวลาว่าง</h1>

            {doctor && (
                <div className="bg-blue-50 p-4 rounded-lg mb-6">
                    <p className="text-gray-700">
                        <span className="font-semibold">หมอ:</span> {doctor.name}
                    </p>
                    <p className="text-gray-700">
                        <span className="font-semibold">เชี่ยวชาญ:</span> {doctor.specialty}
                    </p>
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* ฟอร์มเพิ่มเวลาว่าง */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">➕ กำหนดเวลาว่างรายวัน</h2>
                    <p className="text-sm text-gray-600 mb-4">
                        กำหนดได้ว่าแต่ละวันว่างช่วงเวลาไหน (เช่น 09:00-12:00)
                    </p>
                    <form onSubmit={handleAddAvailability} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">วันที่</label>
                            <input
                                type="date"
                                value={availabilityForm.available_date}
                                onChange={(e) => setAvailabilityForm({ ...availabilityForm, available_date: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2"
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-sm font-medium mb-1">เวลาเริ่ม</label>
                                <input
                                    type="time"
                                    value={availabilityForm.start_time}
                                    onChange={(e) => setAvailabilityForm({ ...availabilityForm, start_time: e.target.value })}
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">เวลาสิ้นสุด</label>
                                <input
                                    type="time"
                                    value={availabilityForm.end_time}
                                    onChange={(e) => setAvailabilityForm({ ...availabilityForm, end_time: e.target.value })}
                                    className="w-full border rounded-lg px-3 py-2"
                                    required
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                        >
                            เพิ่มเวลาว่าง
                        </button>
                    </form>
                </div>

                {/* ฟอร์มบล็อกวันที่ */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-bold mb-4">🚫 บล็อกวันที่ไม่ว่าง</h2>
                    <p className="text-sm text-gray-600 mb-4">
                        สำหรับวันลาพักร้อน, ประชุม, หรือหยุดพิเศษ
                    </p>
                    <form onSubmit={handleAddUnavailableDate} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">วันที่ไม่ว่าง</label>
                            <input
                                type="date"
                                value={unavailableForm.unavailable_date}
                                onChange={(e) => setUnavailableForm({ ...unavailableForm, unavailable_date: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2"
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">เหตุผล (ไม่บังคับ)</label>
                            <input
                                type="text"
                                value={unavailableForm.reason}
                                onChange={(e) => setUnavailableForm({ ...unavailableForm, reason: e.target.value })}
                                className="w-full border rounded-lg px-3 py-2"
                                placeholder="เช่น ลาพักร้อน, ประชุม"
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700"
                        >
                            บล็อกวันที่
                        </button>
                    </form>
                </div>
            </div>

            {/* แสดงรายการเวลาว่าง */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h2 className="text-xl font-bold mb-4">📋 เวลาว่างที่กำหนดไว้</h2>
                {availabilities.length === 0 ? (
                    <p className="text-gray-500">ยังไม่ได้กำหนดเวลาว่าง</p>
                ) : (
                    <div className="grid md:grid-cols-3 gap-3">
                        {availabilities.map((avail) => (
                            <div
                                key={avail.id}
                                className="flex justify-between items-center bg-green-50 border border-green-200 rounded-lg px-4 py-3"
                            >
                                <div>
                                    <p className="font-medium">
                                        {format(new Date(avail.available_date), 'dd MMM yyyy', { locale: th })}
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        {avail.start_time.substring(0, 5)} - {avail.end_time.substring(0, 5)}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDeleteAvailability(avail.id)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* แสดงรายการวันที่บล็อก */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold mb-4">📅 วันที่บล็อกไว้ (ไม่ว่าง)</h2>
                {unavailableDates.length === 0 ? (
                    <p className="text-gray-500">ไม่มีวันที่บล็อก</p>
                ) : (
                    <div className="grid md:grid-cols-3 gap-3">
                        {unavailableDates.map((date) => (
                            <div
                                key={date.id}
                                className="flex justify-between items-center bg-red-50 border border-red-200 rounded-lg px-4 py-3"
                            >
                                <div>
                                    <p className="font-medium">
                                        {format(new Date(date.unavailable_date), 'dd MMM yyyy', { locale: th })}
                                    </p>
                                    {date.reason && (
                                        <p className="text-sm text-gray-600">{date.reason}</p>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleDeleteUnavailableDate(date.id)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default DoctorAvailabilityPage;
