// components/Navbar.js
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-blue-600">
          ระบบจองคิวหมอ
        </Link>

        <div className="flex space-x-4 items-center">
          {/* เมนูสำหรับผู้ป่วย (patient) */}
          {user?.role === "patient" && (
            <>
              <Link to="/doctors" className="text-gray-700 hover:text-blue-600">
                แพทย์
              </Link>
              <Link
                to="/my-bookings"
                className="text-gray-700 hover:text-blue-600"
              >
                การจองของฉัน
              </Link>
              <Link to="/profile" className="text-gray-700 hover:text-blue-600">
                โปรไฟล์
              </Link>
            </>
          )}

          {/* เมนูสำหรับแพทย์ (doctor) */}
          {user?.role === "doctor" && (
            <>
              <Link
                to="/doctor-appointments"
                className="text-gray-700 hover:text-blue-600"
              >
                นัดหมายของฉัน
              </Link>
              <Link
                to="/doctor-availability"
                className="text-gray-700 hover:text-blue-600"
              >
                จัดการวันว่าง
              </Link>
              <Link to="/profile" className="text-gray-700 hover:text-blue-600">
                โปรไฟล์
              </Link>
            </>
          )}

          {/* เมนูสำหรับแอดมิน (admin) */}
          {user?.role === "admin" && (
            <div className="relative group">
              <button className="text-gray-700 hover:text-blue-600 focus:outline-none">
                Admin Panel ▼
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg hidden group-hover:block">
                <Link
                  to="/admin/doctors"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  จัดการแพทย์
                </Link>
                <Link
                  to="/admin/patients"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  จัดการผู้ป่วย
                </Link>
                <Link
                  to="/admin/bookings"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100"
                >
                  จัดการการจอง
                </Link>
              </div>
            </div>
          )}

          {/* แสดงปุ่มออกจากระบบเมื่อ login แล้ว */}
          {user ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
            >
              ออกจากระบบ
            </button>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-blue-600">
                เข้าสู่ระบบ
              </Link>
              <Link
                to="/register"
                className="text-gray-700 hover:text-blue-600"
              >
                สมัครสมาชิก
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
