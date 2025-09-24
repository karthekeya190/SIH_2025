import React, { useState } from 'react';

// API interfaces - matching your backend structure
interface CourseData {
  course_code: string;
  name: string;
  credits: {
    theory: number;
    practical: number;
    tutorial: number;
  };
  room_type: string;
  max_students: number;
  equipment_required?: string[];
}

interface FacultyData {
  faculty_id: string;
  name: string;
  expertise: string[];
  max_hours_per_week: number;
  availability: Record<string, string[]>;
}

interface RoomData {
  room_id: string;
  type: string;
  capacity: number;
  equipment: string[];
  availability: Record<string, string[]>;
}

interface StudentData {
  student_id: string;
  program: string;
  semester: number;
  batch: string;
  preferences?: {
    preferred_slots?: string[];
    preferred_days?: string[];
  };
}

interface TimetableData {
  courses: CourseData[];
  faculty: FacultyData[];
  rooms: RoomData[];
  students: StudentData[];
  preferences?: {
    prioritize_faculty_preferences?: boolean;
    avoid_back_to_back?: boolean;
    lunch_break_hour?: string;
    max_continuous_hours?: number;
  };
}

// Fixed API function
const generateTimetable = async (data: TimetableData) => {
  try {
    console.log('🚀 Sending request with data:', data);
    
    // Convert data to match backend expectations
    const requestData = {
      students: data.students,
      faculty: data.faculty,
      courses: data.courses,
      rooms: data.rooms,
      preferences: data.preferences || {}
    };
    
    console.log('📤 Request payload:', requestData);
    
    const response = await fetch('http://localhost:8000/api/scheduling/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    });

    console.log('📡 Response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Response error:', errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log('📥 Full API response:', result);
    
    return result;
  } catch (error) {
    console.error('💥 API Error:', error);
    throw error;
  }
};

// Mock forms for demonstration
const CourseDataForm = ({ onSubmit, isGenerating, courseData }: any) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Course Data</h3>
    <button
      onClick={() => {
        const sampleCourses = [
          {
            course_code: 'CS101',
            name: 'Introduction to Programming',
            credits: { theory: 3, practical: 2, tutorial: 1 },
            room_type: 'classroom',
            max_students: 60
          },
          {
            course_code: 'MA101',
            name: 'Engineering Mathematics',
            credits: { theory: 4, practical: 0, tutorial: 1 },
            room_type: 'classroom',
            max_students: 60
          }
        ];
        onSubmit(sampleCourses);
      }}
      className="px-4 py-2 bg-blue-500 text-white rounded"
      disabled={isGenerating}
    >
      Use Sample Courses ({courseData?.length || 0} loaded)
    </button>
  </div>
);

const FacultyDataForm = ({ onSubmit, isGenerating, facultyData }: any) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Faculty Data</h3>
    <button
      onClick={() => {
        const sampleFaculty = [
          {
            faculty_id: 'FAC001',
            name: 'Dr. Smith',
            expertise: ['Computer Science', 'Programming'],
            max_hours_per_week: 20,
            availability: {
              'Monday': ['9:00-10:00', '10:00-11:00', '11:00-12:00'],
              'Tuesday': ['9:00-10:00', '10:00-11:00'],
              'Wednesday': ['9:00-10:00', '10:00-11:00', '11:00-12:00'],
              'Thursday': ['9:00-10:00', '10:00-11:00'],
              'Friday': ['9:00-10:00', '10:00-11:00']
            }
          },
          {
            faculty_id: 'FAC002', 
            name: 'Dr. Johnson',
            expertise: ['Mathematics'],
            max_hours_per_week: 20,
            availability: {
              'Monday': ['10:00-11:00', '11:00-12:00'],
              'Tuesday': ['9:00-10:00', '10:00-11:00', '11:00-12:00'],
              'Wednesday': ['10:00-11:00', '11:00-12:00'],
              'Thursday': ['9:00-10:00', '10:00-11:00', '11:00-12:00'],
              'Friday': ['10:00-11:00', '11:00-12:00']
            }
          }
        ];
        onSubmit(sampleFaculty);
      }}
      className="px-4 py-2 bg-blue-500 text-white rounded"
      disabled={isGenerating}
    >
      Use Sample Faculty ({facultyData?.length || 0} loaded)
    </button>
  </div>
);

const RoomDataForm = ({ onSubmit, isGenerating, roomData }: any) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Room Data</h3>
    <button
      onClick={() => {
        const sampleRooms = [
          {
            room_id: 'C101',
            type: 'classroom',
            capacity: 60,
            equipment: ['projector', 'whiteboard'],
            availability: {}
          },
          {
            room_id: 'C102',
            type: 'classroom', 
            capacity: 60,
            equipment: ['projector', 'whiteboard'],
            availability: {}
          }
        ];
        onSubmit(sampleRooms);
      }}
      className="px-4 py-2 bg-blue-500 text-white rounded"
      disabled={isGenerating}
    >
      Use Sample Rooms ({roomData?.length || 0} loaded)
    </button>
  </div>
);

const StudentDataForm = ({ onSubmit, isGenerating, studentData }: any) => (
  <div className="space-y-4">
    <h3 className="text-lg font-medium">Student Data</h3>
    <button
      onClick={() => {
        const sampleStudents = [
          {
            student_id: 'ST001',
            program: 'FYUP',
            semester: 1,
            batch: 'A'
          },
          {
            student_id: 'ST002',
            program: 'FYUP', 
            semester: 1,
            batch: 'A'
          }
        ];
        onSubmit(sampleStudents);
      }}
      className="px-4 py-2 bg-blue-500 text-white rounded"
      disabled={isGenerating}
    >
      Use Sample Students ({studentData?.length || 0} loaded)
    </button>
  </div>
);

// Enhanced TimetableDisplay with debugging
const TimetableDisplay = ({ timetable }: any) => {
  console.log("🎯 TimetableDisplay received:", timetable);
  
  if (!timetable) {
    return (
      <div className="w-full p-4 bg-yellow-50 border border-yellow-200 rounded">
        <p className="text-yellow-800">⚠️ No timetable data provided</p>
      </div>
    );
  }

  if (!timetable.days || !Array.isArray(timetable.days)) {
    return (
      <div className="w-full p-4 bg-red-50 border border-red-200 rounded">
        <p className="text-red-800">❌ Invalid timetable structure: Missing or invalid 'days' array</p>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm">Show raw data</summary>
          <pre className="mt-2 text-xs bg-gray-100 p-2 rounded overflow-auto max-h-32">
            {JSON.stringify(timetable, null, 2)}
          </pre>
        </details>
      </div>
    );
  }

  const timeSlots = [
    "9:00-10:00", "10:00-11:00", "11:00-12:00", "12:00-13:00",
    "13:00-14:00", "14:00-15:00", "15:00-16:00", "16:00-17:00"
  ];

  const sortedDays = [...timetable.days].sort((a, b) => {
    const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    return daysOrder.indexOf(a.day) - daysOrder.indexOf(b.day);
  });

  const totalSlots = sortedDays.reduce((total, day) => total + (day.slots?.length || 0), 0);

  return (
    <div className="w-full space-y-4">
      <div className="bg-green-50 border border-green-200 rounded p-3">
        <p className="text-green-800 text-sm">
          ✅ Timetable loaded! Days: {sortedDays.length}, Total slots: {totalSlots}
        </p>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 p-2 min-w-[100px]">Time</th>
              {sortedDays.map(day => (
                <th key={day.day} className="border border-gray-300 p-2 min-w-[200px]">
                  {day.day}
                  <div className="text-xs font-normal text-gray-500">
                    ({day.slots?.length || 0} classes)
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map(timeSlot => (
              <tr key={timeSlot} className="hover:bg-gray-50">
                <td className="border border-gray-300 p-2 font-medium text-gray-600">
                  {timeSlot}
                </td>
                {sortedDays.map(day => {
                  const slot = day.slots?.find((s: any) => s.time === timeSlot);
                  return (
                    <td key={`${day.day}-${timeSlot}`} className="border border-gray-300 p-2">
                      {slot ? (
                        <div className="space-y-1">
                          <div className="font-semibold text-blue-600">
                            {slot.course || 'No Course'}
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-700">Faculty:</span>{' '}
                            <span className="font-medium">{slot.faculty || 'TBA'}</span>
                          </div>
                          <div className="text-sm">
                            <span className="text-gray-700">Room:</span>{' '}
                            <span className="font-medium">{slot.room || 'TBA'}</span>
                          </div>
                          {slot.students && slot.students.length > 0 && (
                            <div className="text-xs text-gray-500">
                              Students: {slot.students.length}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-gray-400 text-sm">No class</div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <details className="bg-gray-50 border border-gray-200 rounded p-3">
        <summary className="cursor-pointer text-sm font-medium">
          🔍 Show raw timetable data
        </summary>
        <pre className="mt-2 text-xs bg-white p-3 rounded overflow-auto max-h-64">
          {JSON.stringify(timetable, null, 2)}
        </pre>
      </details>
    </div>
  );
};

// Main component
const TimetableGenerationModal = ({ isOpen, onClose }: any) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [timetableData, setTimetableData] = useState<TimetableData>({
    courses: [],
    faculty: [],
    rooms: [],
    students: [],
    preferences: {
      prioritize_faculty_preferences: true,
      avoid_back_to_back: true,
      lunch_break_hour: "12:00",
      max_continuous_hours: 3
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedTimetable, setGeneratedTimetable] = useState<TimetableResponse['timetable']>(null);

  const handleStepSubmit = (data: any) => {
    console.log(`📝 Step ${currentStep} data:`, data);
    
    setTimetableData(prev => {
      const newData = { ...prev };
      switch (currentStep) {
        case 1:
          newData.courses = data;
          break;
        case 2:
          newData.faculty = data;
          break;
        case 3:
          newData.rooms = data;
          break;
        case 4:
          newData.students = data;
          break;
      }
      console.log('📋 Updated timetable data:', newData);
      return newData;
    });

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleFinalSubmit = async () => {
    console.log('🚀 Starting timetable generation with data:', timetableData);
    
    setIsLoading(true);
    setError(null);
    setGeneratedTimetable(null);

    try {
      const result = await generateTimetable(timetableData);
      console.log('📦 Complete API result:', result);
      
      // KEY FIX: Extract timetable from result properly
      if (result && result.status === 'success' && result.timetable) {
        console.log('✅ Setting timetable:', result.timetable);
        setGeneratedTimetable(result.timetable);
      } else {
        console.error('❌ Invalid response structure:', result);
        setError(`Invalid response structure: ${JSON.stringify(result)}`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate timetable';
      console.error('💥 Generation error:', err);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-7xl w-full h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Generate Timetable</h2>
          <div className="text-sm text-gray-500">Step {currentStep} of 4</div>
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / 4) * 100}%` }}
          />
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Step content */}
        {currentStep === 1 && (
          <CourseDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            courseData={timetableData.courses}
          />
        )}
        {currentStep === 2 && (
          <FacultyDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            facultyData={timetableData.faculty}
          />
        )}
        {currentStep === 3 && (
          <RoomDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            roomData={timetableData.rooms}
          />
        )}
        {currentStep === 4 && !generatedTimetable && (
          <div className="space-y-4">
            <StudentDataForm 
              onSubmit={handleStepSubmit}
              isGenerating={isLoading}
              studentData={timetableData.students}
            />
            
            {/* Generate button for step 4 */}
            {timetableData.students.length > 0 && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleFinalSubmit}
                  disabled={isLoading}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"/>
                      Generating...
                    </div>
                  ) : (
                    'Generate Timetable'
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Timetable display */}
        {generatedTimetable && (
          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-4">Generated Timetable</h3>
            <TimetableDisplay timetable={generatedTimetable} />
          </div>
        )}

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6 pt-4 border-t">
          <button
            onClick={() => {
              if (generatedTimetable) {
                setGeneratedTimetable(null);
                setCurrentStep(4);
              } else if (currentStep > 1) {
                setCurrentStep(prev => prev - 1);
              }
            }}
            disabled={currentStep === 1 && !generatedTimetable || isLoading}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded disabled:opacity-50"
          >
            {generatedTimetable ? 'Back to Form' : 'Previous'}
          </button>
          
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Demo wrapper
export default function TimetableDemo() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="p-8">
      <button
        onClick={() => setIsModalOpen(true)}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Open Timetable Generator
      </button>
      
      <TimetableGenerationModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}