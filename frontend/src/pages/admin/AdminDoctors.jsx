import React, { useState, useEffect } from "react";
import axios from "axios";

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    specialty: "",
    description: "",
    image_url: "",
    email: "",
    password: "",
    phone: "",
  });

  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get("/api/admin/doctors");
      if (Array.isArray(res.data)) {
        setDoctors(res.data);
      } else {
        console.error("API did not return array:", res.data);
        setError("ข้อมูลที่ได้รับไม่ถูกต้อง");
        setDoctors([]);
      }
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.error || err.message;
      setError(errorMsg);
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        await axios.put(`/api/admin/doctors/${editingDoctor.id}`, formData);
        alert("อัปเดตแพทย์สำเร็จ");
      } else {
        await axios.post("/api/admin/doctors", formData);
        alert("เพิ่มแพทย์สำเร็จ");
      }
      setShowForm(false);
      setEditingDoctor(null);
      setFormData({
        name: "",
        specialty: "",
        description: "",
        image_url: "",
        email: "",
        password: "",
        phone: "",
      });
      fetchDoctors();
    } catch (err) {
      alert(err.response?.data?.error || "เกิดข้อผิดพลาด");
    }
  };

  const handleEdit = async (doctor) => {
    try {
      const res = await axios.get(`/api/admin/doctors/${doctor.id}`);
      const { doctor: doc, user } = res.data;
      setEditingDoctor(doc);
      setFormData({
        name: doc.name,
        specialty: doc.specialty,
        description: doc.description || "",
        image_url: doc.image_url || "",
        email: user?.email || "",
        phone: user?.phone || "",
        password: "",
      });
      setShowForm(true);
    } catch (err) {
      alert("ไม่สามารถดึงข้อมูลได้");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("ยืนยันลบแพทย์? (ข้อมูลที่เกี่ยวข้องทั้งหมดจะถูกลบ)")) {
      try {
        await axios.delete(`/api/admin/doctors/${id}`);
        fetchDoctors();
      } catch (err) {
        alert("ลบไม่สำเร็จ");
      }
    }
  };

  if (loading) return <div className="text-center py-8">กำลังโหลด...</div>;
  if (error)
    return <div className="text-red-600 text-center p-4">❌ {error}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">จัดการข้อมูลแพทย์</h1>
        <button
          onClick={() => {
            setEditingDoctor(null);
            setShowForm(true);
          }}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          + เพิ่มแพทย์
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-50 p-6 rounded shadow mb-6 border">
          <h2 className="text-xl font-semibold mb-4">
            {editingDoctor ? "แก้ไขแพทย์" : "เพิ่มแพทย์"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                name="name"
                placeholder="ชื่อแพทย์ *"
                value={formData.name}
                onChange={handleChange}
                required
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                name="specialty"
                placeholder="ความชำนาญ *"
                value={formData.specialty}
                onChange={handleChange}
                required
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                name="email"
                placeholder="อีเมลเข้าสู่ระบบ *"
                value={formData.email}
                onChange={handleChange}
                required
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                name="phone"
                placeholder="เบอร์โทร"
                value={formData.phone}
                onChange={handleChange}
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              {!editingDoctor && (
                <input
                  type="password"
                  name="password"
                  placeholder="รหัสผ่าน *"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
                />
              )}
              {editingDoctor && (
                <input
                  type="password"
                  name="password"
                  placeholder="รหัสผ่านใหม่ (เว้นว่างหากไม่เปลี่ยน)"
                  value={formData.password}
                  onChange={handleChange}
                  className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
                />
              )}
              <input
                type="text"
                name="description"
                placeholder="คำอธิบาย"
                value={formData.description}
                onChange={handleChange}
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                name="image_url"
                placeholder="URL รูปภาพ (เช่น https://example.com/doctor.jpg)"
                value={formData.image_url}
                onChange={handleChange}
                className="border p-2 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                บันทึก
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                ยกเลิก
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">ชื่อ</th>
              <th className="p-3 text-left">ความชำนาญ</th>
              <th className="p-3 text-left">อีเมล</th>
              <th className="p-3 text-left">เบอร์โทร</th>
              <th className="p-3 text-left">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {doctors.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-4 text-gray-500">
                  ไม่มีข้อมูลแพทย์
                </td>
              </tr>
            ) : (
              doctors.map((doc) => (
                <tr key={doc.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{doc.id}</td>
                  <td className="p-3">{doc.name}</td>
                  <td className="p-3">{doc.specialty}</td>
                  <td className="p-3">{doc.email || "-"}</td>
                  <td className="p-3">{doc.phone || "-"}</td>
                  <td className="p-3">
                    <button
                      onClick={() => handleEdit(doc)}
                      className="text-blue-600 mr-2 hover:underline"
                    >
                      แก้ไข
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="text-red-600 hover:underline"
                    >
                      ลบ
                    </button>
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

export default AdminDoctors;
