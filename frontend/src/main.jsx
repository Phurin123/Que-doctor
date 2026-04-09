import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios';

// ✅ ตั้ง baseURL เป็น空 (ใช้ proxy)
axios.defaults.baseURL = '';

// ✅ อ่าน token จาก localStorage และ set header ทันที
const token = localStorage.getItem('token');
if (token) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)