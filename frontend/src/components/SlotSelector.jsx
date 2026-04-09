import React from 'react';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';

function SlotSelector({ slots, selectedSlot, onSelectSlot, date }) {
  if (!slots || slots.length === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
        <p className="text-yellow-800">ไม่พบช่วงเวลาว่างในวันที่ {date ? format(new Date(date), 'dd MMMM yyyy', { locale: th }) : ''}</p>
        <p className="text-yellow-600 text-sm mt-2">กรุณาเลือกวันอื่น</p>
      </div>
    );
  }
  
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 text-gray-800">
        ช่วงเวลาว่างในวันที่ {date && format(new Date(date), 'dd MMMM yyyy', { locale: th })}
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
        {slots.map((slot) => {
          const timeStr = slot.substring(0, 5);
          return (
            <button
              key={slot}
              onClick={() => onSelectSlot(slot)}
              className={`py-2 px-3 rounded-lg border transition ${
                selectedSlot === slot
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {timeStr} น.
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default SlotSelector;