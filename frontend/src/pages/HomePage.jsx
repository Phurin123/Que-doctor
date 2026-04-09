import React from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = React.useState('');
  
  const handleSearchBooking = (e) => {
    e.preventDefault();
    if (phoneNumber.trim()) {
      navigate(`/my-bookings?phone=${phoneNumber}`);
    }
  };
  
  return (
    <div>
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl text-white p-8 mb-8">
        <h1 className="text-4xl font-bold mb-4">จองคิวพบแพทย์ออนไลน์</h1>
        <p className="text-lg mb-6">สะดวก รวดเร็ว ไม่ต้องรอคิวนาน</p>
        <button
          onClick={() => navigate('/doctors')}
          className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition"
        >
          เริ่มต้นจองคิว
        </button>
      </div>
      
      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-4xl mb-3">👨‍⚕️</div>
          <h3 className="text-xl font-semibold mb-2">แพทย์มากประสบการณ์</h3>
          <p className="text-gray-600">ทีมแพทย์ผู้เชี่ยวชาญพร้อมให้บริการ</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-4xl mb-3">📅</div>
          <h3 className="text-xl font-semibold mb-2">จองคิวล่วงหน้า</h3>
          <p className="text-gray-600">เลือกวันและเวลาที่สะดวกได้เอง</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-xl font-semibold mb-2">ตรวจสอบคิว</h3>
          <p className="text-gray-600">ค้นหาคิวของฉันด้วยเบอร์โทร</p>
        </div>
      </div>
      
      {/* Check Booking Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold mb-4">ตรวจสอบคิวของฉัน</h2>
        <form onSubmit={handleSearchBooking} className="flex gap-3">
          <input
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="กรอกเบอร์โทรศัพท์ 10 หลัก"
            pattern="[0-9]{10}"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            ค้นหา
          </button>
        </form>
      </div>
    </div>
  );
}

export default HomePage;