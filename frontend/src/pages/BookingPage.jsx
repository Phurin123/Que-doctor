// frontend/src/pages/BookingPage.js
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import SlotSelector from '../components/SlotSelector';
import BookingForm from '../components/BookingForm';

function BookingPage() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [step, setStep] = useState(1); // 1: เลือกวันที่, 2: เลือกเวลา, 3: ยืนยันการจอง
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
    fetchDoctor();
    fetchAvailableDates();
  }, [doctorId]);

  const fetchDoctor = async () => {
    try {
      const response = await axios.get(`/api/doctors/${doctorId}`);
      setDoctor(response.data);
    } catch (err) {
      setError('ไม่พบข้อมูลแพทย์');
    }
  };

  const fetchAvailableDates = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/doctors/${doctorId}/available-dates`, {
        params: { days: 30 }
      });
      const dates = response.data.dates;
      setAvailableDates(dates);

      // เลือกวันแรกที่เป็นวันนี้หรืออนาคต
      const today = new Date().toISOString().split('T')[0];
      const firstAvailable = dates.find(d => d.date >= today);
      if (firstAvailable) {
        setSelectedDate(firstAvailable.date);
        await fetchAvailableSlots(firstAvailable.date);
        setStep(2);
      } else {
        setError('ไม่มีวันที่ว่างใน 30 วันข้างหน้า');
      }
    } catch (err) {
      setError('ไม่สามารถโหลดวันที่ว่างได้');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = async (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    await fetchAvailableSlots(date);
    setStep(2);
    setSelectedSlot('');
  };

  const fetchAvailableSlots = async (date) => {
    try {
      const response = await axios.get(`/api/doctors/${doctorId}/available-slots`, {
        params: { date }
      });
      setSlots(response.data.slots);
    } catch (err) {
      setSlots([]);
    }
  };

  const handleSelectSlot = (slot) => {
    setSelectedSlot(slot);
    setStep(3);
  };

  const handleBookingSuccess = (booking) => {
    setBookingSuccess(booking);
    setStep(4);
  };

  const handleBackToDates = () => {
    setStep(1);
    setSelectedSlot('');
  };

  const handleBackToSlots = () => {
    setStep(2);
  };

  if (error && !doctor) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );
  }

  if (step === 4 && bookingSuccess) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md p-6 text-center">
        <div className="text-green-500 text-6xl mb-4">✓</div>
        <h2 className="text-2xl font-bold mb-2">จองคิวสำเร็จ!</h2>
        <p className="text-gray-600 mb-4">
          คุณได้ทำการจองคิวกับ {bookingSuccess.doctor_name} <br />
          วันที่ {format(new Date(bookingSuccess.booking_date), 'dd MMMM yyyy', { locale: th })} เวลา {bookingSuccess.booking_time.substring(0, 5)} น.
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
              ขั้นตอนที่ {step} / 3
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: step === 1 ? '33%' : step === 2 ? '66%' : '100%' }}
            ></div>
          </div>
        </div>

        {doctor && (
          <div className="mb-6 bg-blue-50 p-4 rounded-lg">
            <h2 className="font-bold text-lg mb-2">{doctor.name}</h2>
            <p className="text-gray-600 text-sm">{doctor.specialty}</p>
          </div>
        )}

        {/* ขั้นตอนที่ 1: เลือกวันที่ */}
        {step === 1 && (
          <div>
            <h2 className="text-xl font-bold mb-4">📅 เลือกวันที่</h2>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2">กำลังโหลดวันที่ว่าง...</p>
              </div>
            ) : availableDates.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
                ไม่มีวันที่ว่างใน 30 วันข้างหน้า
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {availableDates.map((item) => {
                  const isToday = item.date === new Date().toISOString().split('T')[0];
                  return (
                    <button
                      key={item.date}
                      onClick={() => {
                        setSelectedDate(item.date);
                        fetchAvailableSlots(item.date);
                        setStep(2);
                      }}
                      className={`p-4 rounded-lg border-2 text-center transition-all ${
                        isToday
                          ? 'bg-green-50 border-green-500'
                          : 'bg-white border-gray-200 hover:border-blue-500'
                      }`}
                    >
                      <p className="text-sm text-gray-500">{item.dayName}</p>
                      <p className="text-lg font-bold">
                        {format(new Date(item.date), 'dd MMM', { locale: th })}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.slotsCount} เวลา
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ขั้นตอนที่ 2: เลือกเวลา */}
        {step === 2 && (
          <div>
            <div className="mb-4">
              <button
                onClick={handleBackToDates}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                ← เปลี่ยนวันที่
              </button>
              <p className="text-gray-600 mt-2">
                <span className="font-medium">วันที่เลือก:</span>{' '}
                {format(new Date(selectedDate), 'dd MMMM yyyy', { locale: th })}
              </p>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <p className="mt-2">กำลังโหลดเวลา...</p>
              </div>
            ) : slots.length === 0 ? (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded text-center">
                ไม่มีเวลาว่างสำหรับวันที่เลือก
              </div>
            ) : (
              <SlotSelector
                slots={slots}
                selectedSlot={selectedSlot}
                onSelectSlot={handleSelectSlot}
                date={selectedDate}
              />
            )}
          </div>
        )}

        {/* ขั้นตอนที่ 3: ยืนยันการจอง */}
        {step === 3 && doctor && (
          <BookingForm
            doctorId={doctorId}
            doctorName={doctor.name}
            date={selectedDate}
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
