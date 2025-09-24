// API endpoint configuration
const API_BASE_URL = 'http://localhost:8000/api/scheduling';

// Type definitions for API request/response
export interface CourseData {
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

export interface FacultyData {
  faculty_id: string;
  name: string;
  expertise: string[];
  max_hours_per_week: number;
  availability: Record<string, string[]>;
}

export interface RoomData {
  room_id: string;
  type: string;
  capacity: number;
  equipment: string[];
  availability: Record<string, string[]>;
}

export interface StudentData {
  student_id: string;
  program: string;
  semester: number;
  batch: string;
  preferences?: {
    preferred_slots?: string[];
    preferred_days?: string[];
  };
}

export interface TimetableData {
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

export interface TimetableResponse {
  status: 'success' | 'error';
  message: string;
  timetable?: {
    days: Array<{
      day: string;
      slots: Array<{
        time: string;
        course: string;
        faculty: string;
        room: string;
        students?: string[];
      }>;
    }>;
  };
}

// Type definition for API response
export interface TimetableSlot {
  time: string;
  course: string;
  faculty: string;
  room: string;
  students?: string[];
}

export interface TimetableDay {
  day: string;
  slots: TimetableSlot[];
}

export interface GeneratedTimetable {
  days: TimetableDay[];
}

export interface TimetableResponse {
  status: 'success' | 'error';
  message: string;
  timetable?: GeneratedTimetable;
}

export const generateTimetable = async (data: TimetableData): Promise<TimetableResponse> => {
  console.log('🚀 Sending timetable request:', data);

  try {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    console.log('📡 Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Server error:', errorText);
      throw new Error(`Server error: ${errorText}`);
    }

    const result = await response.json();
    console.log('📥 Server response:', result);

    // Validate response structure
    if (!result || typeof result.status !== 'string') {
      console.error('❌ Invalid response format:', result);
      throw new Error('Invalid server response format');
    }

    // Validate and transform timetable structure if success
    if (result.status === 'success' && result.timetable) {
      console.log('📦 Raw timetable:', result.timetable);
      
      // Validate the expected structure from backend
      if (result.timetable.days && Array.isArray(result.timetable.days)) {
        // The structure is already correct, validate the contents
        const isValidStructure = result.timetable.days.every((day: TimetableDay) => 
          day.day && Array.isArray(day.slots) && day.slots.every((slot: TimetableSlot) => 
            slot.time && slot.course && slot.faculty && slot.room
          )
        );
        
        if (isValidStructure) {
          console.log('✅ Valid timetable structure received');
          return result;
        }
      }
      
      console.error('❌ Invalid timetable format:', result.timetable);
      throw new Error('Invalid timetable data structure');

      console.log('✅ Final timetable structure:', result.timetable);
    }

    return result;
  } catch (error) {
    console.error('💥 API error:', error);
    throw error;
  }
};