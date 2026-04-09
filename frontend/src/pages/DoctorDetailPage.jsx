import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

function DoctorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    fetchDoctor();
    // ตั้งค่าวันที่เริ่มต้นเป็นวันพรุ่งนี้
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(format(tomorrow, 'yyyy-MM-dd'));
  }, [id]);
  
  const fetchDoctor = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/doctors/${id}`);
      setDoctor(response.data);
    } catch (err) {
      setError('ไม่พบข้อมูลแพทย์');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
  };
  
  const handleContinueToBooking = () => {
    if (selectedDate) {
      navigate(`/booking/${id}?date=${selectedDate}`);
    }
  };
  
  // สร้างวันที่ให้เลือก 7 วันข้างหน้า
  const getDateOptions = () => {
    const options = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      options.push({
        value: format(date, 'yyyy-MM-dd'),
        label: format(date, 'dd MMMM yyyy', { locale: th })
      });
    }
    return options;
  };
  
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2">กำลังโหลด...</p>
      </div>
    );
  }
  
  if (error || !doctor) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error || 'ไม่พบข้อมูลแพทย์'}
      </div>
    );
  }
  
  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <img 
          src={doctor.image_url || 'https://via.placeholder.com/800x300'} 
          alt={doctor.name}
          className="w-full h-64 object-cover"
        />
        <div className="p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">{doctor.name}</h1>
          <p className="text-blue-600 text-lg font-medium mb-4">{doctor.specialty}</p>
          <p className="text-gray-600 mb-6">{doctor.description}</p>
          
          <div className="border-t pt-6">
            <h2 className="text-xl font-semibold mb-4">เลือกวันที่ต้องการจองคิว</h2>
            <div className="mb-6">
              <select
                value={selectedDate}
                onChange={handleDateChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {getDateOptions().map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              onClick={handleContinueToBooking}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              ดำเนินการจองคิว
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorDetailPage;