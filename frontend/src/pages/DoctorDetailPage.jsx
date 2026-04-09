import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

function DoctorDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const response = await axios.get(`/api/doctors/${id}`);
      setDoctor(response.data);
    } catch (err) {
      setError('ไม่พบข้อมูลแพทย์');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = () => {
    navigate(`/booking/${id}`);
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
            <button
              onClick={handleBooking}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              จองคิวตอนนี้
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DoctorDetailPage;