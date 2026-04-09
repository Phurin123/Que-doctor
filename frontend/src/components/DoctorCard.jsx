import React from "react";
import { useNavigate } from "react-router-dom";

function DoctorCard({ doctor }) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300">
      <img
        src={
          doctor.image_url ||
          "https://th.bing.com/th/id/OIP.i2XKP7uiWoh1hDvsU343_AHaE8?w=293&h=195&c=7&r=0&o=7&dpr=1.5&pid=1.7&rm=3"
        }
        alt={doctor.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          {doctor.name}
        </h3>
        <p className="text-blue-600 font-medium mb-2">{doctor.specialty}</p>
        <p className="text-gray-600 text-sm mb-4">{doctor.description}</p>
        <button
          onClick={() => navigate(`/doctors/${doctor.id}`)}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
        >
          ดูรายละเอียดและจองคิว
        </button>
      </div>
    </div>
  );
}

export default DoctorCard;
