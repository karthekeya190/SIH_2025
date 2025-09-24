import React from 'react';

interface TimeSlot {
  time: string;
  course: string;
  faculty: string;
  room: string;
  students?: string[];
}

interface DaySchedule {
  day: string;
  slots: TimeSlot[];
}

interface TimetableDisplayProps {
  timetable: {
    days: DaySchedule[];
  } | null | undefined;
}

const timeSlots = [
  "9:00-10:00",
  "10:00-11:00", 
  "11:00-12:00",
  "12:00-13:00",
  "13:00-14:00",
  "14:00-15:00",
  "15:00-16:00",
  "16:00-17:00"
];

const TimetableDisplay: React.FC<TimetableDisplayProps> = ({ timetable }) => {
  // Debug logging
  console.log("TimetableDisplay received:", timetable);
  
  // Handle null/undefined timetable
  if (!timetable) {
    return (
      <div className="w-full p-4 bg-yellow-50 border border-yellow-300 rounded">
        <p className="text-yellow-900 font-medium">
          ⚠️ No timetable data provided. Timetable prop is: {String(timetable)}
        </p>
      </div>
    );
  }

  // Check if days array exists
  if (!timetable.days) {
    return (
      <div className="w-full p-4 bg-red-50 border border-red-300 rounded">
        <p className="text-red-900 font-medium">
          ❌ Invalid timetable structure: Missing 'days' property
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm text-gray-800 font-medium">Show raw data</summary>
          <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto text-gray-900">
            {JSON.stringify(timetable, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  // Check if days array is empty
  if (!Array.isArray(timetable.days) || timetable.days.length === 0) {
    return (
      <div className="w-full p-4 bg-yellow-50 border border-yellow-300 rounded">
        <p className="text-yellow-900 font-medium">
          📅 No days found in timetable. Days array length: {timetable.days?.length || 0}
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm text-gray-800 font-medium">Show raw data</summary>
          <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto text-gray-900">
            {JSON.stringify(timetable, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  // Sort days in correct order
  const sortedDays = [...timetable.days].sort((a, b) => {
    const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    return daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day);
  });

  console.log("Sorted days:", sortedDays);

  // Check if any day has slots
  const totalSlots = sortedDays.reduce((total, day) => total + (day.slots?.length || 0), 0);
  
  if (totalSlots === 0) {
    return (
      <div className="w-full p-4 bg-yellow-50 border border-yellow-300 rounded">
        <p className="text-yellow-900 font-medium">
          📝 Timetable structure is valid but no classes are scheduled.
        </p>
        <p className="text-sm mt-1 text-gray-800">
          Days found: {sortedDays.map(d => d.day).join(", ")}
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm text-gray-800 font-medium">Show raw data</summary>
          <pre className="mt-2 text-xs bg-white p-3 rounded border overflow-auto text-gray-900">
            {JSON.stringify(timetable, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* Debug info */}
      <div className="bg-green-50 border border-green-300 rounded p-3">
        <p className="text-green-900 text-sm font-medium">
          ✅ Timetable loaded successfully! 
          Days: {sortedDays.length}, Total slots: {totalSlots}
        </p>
      </div>

      {/* Main timetable */}
      <div className="w-full overflow-x-auto bg-white border border-gray-300 rounded-lg">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="border-r border-gray-200 p-3 min-w-[120px] text-left">
                <div className="font-semibold text-gray-900">Time</div>
              </th>
              {sortedDays.map(day => (
                <th key={day.day} className="border-r border-gray-200 p-3 min-w-[220px] text-left last:border-r-0">
                  <div className="font-semibold text-gray-900">{day.day}</div>
                  <div className="text-xs font-normal text-gray-600 mt-1">
                    ({day.slots?.length || 0} classes)
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((timeSlot, index) => (
              <tr key={timeSlot} className={`border-b border-gray-100 hover:bg-blue-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                <td className="border-r border-gray-200 p-3 font-medium text-gray-800 bg-gray-50/80">
                  {timeSlot}
                </td>
                {sortedDays.map(day => {
                  const slot = day.slots?.find(s => s.time === timeSlot);
                  return (
                    <td key={`${day.day}-${timeSlot}`} className="border-r border-gray-200 p-3 last:border-r-0">
                      {slot ? (
                        <div className="space-y-2">
                          <div className="font-semibold text-gray-900 text-sm">
                            {slot.course || 'No Course'}
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-600 font-medium">Faculty:</span>{' '}
                            <span className="text-gray-900">{slot.faculty || 'TBA'}</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-600 font-medium">Room:</span>{' '}
                            <span className="text-gray-900">{slot.room || 'TBA'}</span>
                          </div>
                          {slot.students && slot.students.length > 0 && (
                            <div className="text-xs text-gray-700 bg-blue-50 px-2 py-1 rounded">
                              Students: {slot.students.length}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-gray-500 text-sm italic">No class</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Raw data for debugging */}
      <details className="bg-gray-50 border border-gray-300 rounded p-4">
        <summary className="cursor-pointer text-sm font-semibold text-gray-900 hover:text-blue-700">
          🔍 Show raw timetable data (for debugging)
        </summary>
        <pre className="mt-3 text-xs bg-white p-4 rounded border overflow-auto max-h-64 text-gray-900 font-mono">
          {JSON.stringify(timetable, null, 2)}
        </pre>
      </details>
    </div>
  );
};

export default TimetableDisplay;