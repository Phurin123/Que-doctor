import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminPatients() {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPatients = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get('/api/admin/patients');
            if (Array.isArray(res.data)) {
                setPatients(res.data);
            } else {
                console.error('API did not return array:', res.data);
                setError('ข้อมูลที่ได้รับไม่ถูกต้อง');
                setPatients([]);
            }
        } catch (err) {
            console.error(err);
            const errorMsg = err.response?.data?.error || err.message;
            setError(errorMsg);
            setPatients([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatients();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('ยืนยันลบผู้ป่วยนี้? (การจองทั้งหมดจะถูกลบ)')) {
            try {
                await axios.delete(`/api/admin/patients/${id}`);
                fetchPatients(); // refresh list
                alert('ลบผู้ป่วยสำเร็จ');
            } catch (err) {
                alert(err.response?.data?.error || 'ลบไม่สำเร็จ');
            }
        }
    };

    if (loading) return <div className="text-center py-8">กำลังโหลด...</div>;
    if (error) return <div className="text-red-600 text-center p-4">❌ {error}</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">จัดการผู้ป่วย</h1>
            <div className="bg-white rounded shadow overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">ID</th>
                            <th className="p-3 text-left">ชื่อ</th>
                            <th className="p-3 text-left">อีเมล</th>
                            <th className="p-3 text-left">เบอร์โทร</th>
                            <th className="p-3 text-left">วันที่สมัคร</th>
                            <th className="p-3 text-left">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {patients.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="text-center p-4 text-gray-500">ไม่มีข้อมูลผู้ป่วย</td>
                            </tr>
                        ) : (
                            patients.map(p => (
                                <tr key={p.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">{p.id}</td>
                                    <td className="p-3">{p.name}</td>
                                    <td className="p-3">{p.email}</td>
                                    <td className="p-3">{p.phone || '-'}</td>
                                    <td className="p-3">{new Date(p.created_at).toLocaleDateString('th-TH')}</td>
                                    <td className="p-3">
                                        <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:underline">ลบ</button>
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

export default AdminPatients;