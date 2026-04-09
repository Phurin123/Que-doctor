// สร้างช่วงเวลาที่ว่างสำหรับหมอแต่ละคนในแต่ละวัน
function generateTimeSlots() {
    const slots = [];
    for (let hour = 9; hour <= 16; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
            if (hour === 16 && minute > 0) continue;
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:00`;
            slots.push(timeString);
        }
    }
    return slots;
}

async function getAvailableSlots(doctorId, date, db) {
    const allSlots = generateTimeSlots();
    
    // ดึงเวลาที่ถูกจองแล้ว
    const [bookedSlots] = await db.query(
        'SELECT booking_time FROM bookings WHERE doctor_id = ? AND booking_date = ? AND status != "cancelled"',
        [doctorId, date]
    );
    
    const bookedTimes = bookedSlots.map(slot => slot.booking_time);
    
    // กรองเฉพาะเวลาที่ยังว่าง
    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
    
    return availableSlots;
}

module.exports = { generateTimeSlots, getAvailableSlots };