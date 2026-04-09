import React, { useState } from 'react';
import axios from 'axios';

function BookingForm({ doctorId, doctorName, date, timeSlot, onSuccess, onBack }) {
  const [formData, setFormData] = useState({
    patient_name: '',
    patient_phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/api/bookings', {
        doctor_id: doctorId,
        patient_name: formData.patient_name,
        patient_phone: formData.patient_phone,
        booking_date: date,
        booking_time: timeSlot
      });
      
      onSuccess(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'เกิดข้อผิดพลาดในการจองคิว');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">ยืนยันการจองคิว</h3>
      
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <p><span className="font-medium">หมอ:</span> {doctorName}</p>
        <p><span className="font-medium">วันที่:</span> {date}</p>
        <p><span className="font-medium">เวลา:</span> {timeSlot?.substring(0, 5)} น.</p>
      </div>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded mb-4">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 font-medium mb-2">
            ชื่อ-นามสกุล *
          </label>
          <input
            type="text"
            name="patient_name"
            value={formData.patient_name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="เช่น สมชาย ใจดี"
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-gray-700 font-medium mb-2">
            เบอร์โทรศัพท์ *
          </label>
          <input
            type="tel"
            name="patient_phone"
            value={formData.patient_phone}
            onChange={handleChange}
            required
            pattern="[0-9]{10}"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0812345678"
          />
          <p className="text-sm text-gray-500 mt-1">กรุณากรอกเบอร์โทร 10 หลัก</p>
        </div>
        
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
          >
            กลับ
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-300"
          >
            {loading ? 'กำลังจอง...' : 'ยืนยันการจอง'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BookingForm;