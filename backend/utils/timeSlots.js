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

    // 1. ตรวจสอบว่าวันนี้หมอบล็อกไว้หรือไม่ (doctor_unavailable_dates)
    const [unavailableDates] = await db.query(
        'SELECT id FROM doctor_unavailable_dates WHERE doctor_id = ? AND unavailable_date = ?',
        [doctorId, date]
    );

    if (unavailableDates.length > 0) {
        return []; // หมอมิ่ว่างวันนี้
    }

    // 2. ตรวจสอบว่าหมอกำหนดเวลาว่างไว้หรือไม่ (doctor_availability)
    const [availabilities] = await db.query(
        'SELECT start_time, end_time FROM doctor_availability WHERE doctor_id = ? AND available_date = ? AND is_available = TRUE',
        [doctorId, date]
    );

    let allowedSlots = allSlots;

    // ถ้าหมอกำหนดเวลาว่างไว้ ให้ใช้เฉพาะเวลาที่กำหนด
    if (availabilities.length > 0) {
        allowedSlots = allSlots.filter(slot => {
            const slotTime = slot.replace(':00', ''); // ลบวินาทีออก
            return availabilities.some(avail => {
                const start = avail.start_time.replace(':00', '');
                const end = avail.end_time.replace(':00', '');
                return slotTime >= start && slotTime < end;
            });
        });
    }

    // 3. ดึงเวลาที่ถูกจองแล้ว
    const [bookedSlots] = await db.query(
        'SELECT booking_time FROM bookings WHERE doctor_id = ? AND booking_date = ? AND status != "cancelled"',
        [doctorId, date]
    );

    const bookedTimes = bookedSlots.map(slot => {
        // แปลงเวลาจาก DB (HH:MM:SS) ให้เป็น HH:MM
        const parts = slot.booking_time.split(':');
        return `${parts[0]}:${parts[1]}`;
    });

    // 4. กรองเฉพาะเวลาที่ยังว่าง
    const availableSlots = allowedSlots.filter(slot => {
        const slotTime = slot.replace(':00', ''); // HH:MM:00 -> HH:MM
        return !bookedTimes.includes(slotTime);
    });

    return availableSlots;
}

// เพิ่มฟังก์ชันดึงวันที่หมอว่าง (สำหรับแสดงให้คนไข้เลือก)
async function getAvailableDates(doctorId, startDate, daysAhead = 30, db) {
    const dates = [];
    const today = new Date(startDate);

    for (let i = 0; i < daysAhead; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = date.toLocaleDateString('th-TH', { weekday: 'long' });

        // ตรวจสอบว่าวันนี้อย่างน้อยมี slot ว่างบ้างหรือไม่
        const slots = await getAvailableSlots(doctorId, dateStr, db);

        if (slots.length > 0) {
            dates.push({
                date: dateStr,
                dayName: dayName,
                slotsCount: slots.length
            });
        }
    }

    return dates;
}

module.exports = { generateTimeSlots, getAvailableSlots, getAvailableDates };