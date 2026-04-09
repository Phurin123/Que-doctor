// frontend/src/pages/BookingPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import SlotSelector from '../components/SlotSelector';
import BookingForm from '../components/BookingForm';

function BookingPage() {
  const { doctorId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const date = searchParams.get('date');
  const { user, token } = useAuth();  // ใช้ user และ token จาก AuthContext

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [step, setStep] = useState(1); // 1: เลือกเวลา, 2: กรอกข้อมูลเพิ่ม (ถ้าจำเป็น)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // ตรวจสอบว่าล็อกอินแล้วและเป็น patient
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'patient') {
      navigate('/');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!date) {
      navigate(`/doctors/${doctorId}`);
      return;
    }
    fetchDoctor();
    fetchAvailableSlots();
  }, [doctorId, date]);

  const fetchDoctor = async () => {
    try {
      const response = await axios.get(`/doctors/${doctorId}`);
      setDoctor(response.data);
    } catch (err) {
      setError('ไม่พบข้อมูลแพทย์');
    }
  };

  const fetchAvailableSlots = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/doctors/${doctorId}/available-slots`, {
        params: { date }
      });
      setSlots(response.data.slots);
      setSelectedSlot('');
    } catch (err) {
      setError('ไม่สามารถโหลดช่วงเวลาได้');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    setStep(2);  // ไปยังขั้นตอนยืนยัน (BookingForm จะไม่ถามชื่อ-เบอร์อีก)
  };

  const handleBookingSuccess = (booking) => {
    setBookingSuccess(booking);
    setStep(3);
  };

  const handleBackToSlots = () => {
    setStep(1);
    setSelectedSlot('');
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (step === 3 && bookingSuccess) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6 text-center">
        <div className="text-green-500 text-6xl mb-4">✓</div>
        <h2 className="text-2xl font-bold mb-2">จองคิวสำเร็จ!</h2>
        <p className="text-gray-600 mb-4">
          คุณได้ทำการจองคิวกับ {bookingSuccess.doctor_name} <br />
          วันที่ {bookingSuccess.booking_date} เวลา {bookingSuccess.booking_time.substring(0, 5)} น.
        </p>
        <div className="bg-gray-50 rounded p-3 mb-4 text-left">
          <p><span className="font-medium">ชื่อผู้ป่วย:</span> {bookingSuccess.patient_name}</p>
          <p><span className="font-medium">เบอร์โทร:</span> {bookingSuccess.patient_phone}</p>
          <p><span className="font-medium">เลขที่คิว:</span> #{bookingSuccess.id}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
          >
            หน้าแรก
          </button>
          <button
            onClick={() => navigate('/my-bookings')}
            className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            ดูคิวของฉัน
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-gray-800">จองคิว</h1>
            <div className="text-sm text-gray-500">
              ขั้นตอนที่ {step} / 2
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: step === 1 ? '50%' : '100%' }}
            ></div>
          </div>
        </div>

        {doctor && (
          <div className="mb-6">
            <p className="text-gray-600">
              <span className="font-medium">หมอ:</span> {doctor.name}
            </p>
            <p className="text-gray-600">
              <span className="font-medium">วันที่:</span> {date}
            </p>
          </div>
        )}

        {step === 1 && (
          <>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2">กำลังโหลดช่วงเวลา...</p>
              </div>
            ) : (
              <SlotSelector
                slots={slots}
                selectedSlot={selectedSlot}
                onSelectSlot={handleSelectSlot}
                date={date}
              />
            )}
          </>
        )}

        {step === 2 && doctor && (
          <BookingForm
            doctorId={doctorId}
            doctorName={doctor.name}
            date={date}
            timeSlot={selectedSlot}
            onSuccess={handleBookingSuccess}
            onBack={handleBackToSlots}
          />
        )}
      </div>
    </div>
  );
}

export default BookingPage;