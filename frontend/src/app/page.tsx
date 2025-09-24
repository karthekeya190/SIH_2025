"use client";

import { useState } from 'react';
import { generateTimetable, StudentData, FacultyData, CourseData, RoomData } from '@/services/api';
import TimetableDataTabs from '@/components/timetable/TimetableDataTabs';
import TimetableDisplay from '@/components/timetable/TimetableDisplay';

export default function Home() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTimetable, setGeneratedTimetable] = useState<any>(null);
  const [studentData, setStudentData] = useState<StudentData[]>([]);
  const [facultyData, setFacultyData] = useState<FacultyData[]>([]);
  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [roomData, setRoomData] = useState<RoomData[]>([]);

  const handleGenerateTimetable = async () => {
    setIsGenerating(true);
    setGeneratedTimetable(null);
    try {
      const response = await generateTimetable({
        students: studentData,
        faculty: facultyData,
        courses: courseData,
        rooms: roomData,
        preferences: {
          prioritize_faculty_preferences: true,
          avoid_back_to_back: true,
          lunch_break_hour: "12:00",
          max_continuous_hours: 3
        }
      });
      console.log('Generated timetable:', response);
      if (response.status === 'success' && response.timetable) {
        setGeneratedTimetable(response.timetable);
      }
    } catch (error) {
      console.error('Failed to generate timetable:', error);
      alert('Failed to generate timetable. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-white sm:text-5xl sm:tracking-tight lg:text-6xl">
            NEP Compliant Timetable Generator
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-xl text-gray-300">
            Generate optimized timetables for your academic institution with intelligent scheduling and conflict resolution.
          </p>
        </div>

        {/* Timetable Data Entry Section */}
        <div className="mt-12">
          <TimetableDataTabs
            studentData={studentData}
            facultyData={facultyData}
            courseData={courseData}
            roomData={roomData}
            onStudentSubmit={setStudentData}
            onFacultySubmit={setFacultyData}
            onCourseSubmit={setCourseData}
            onRoomSubmit={setRoomData}
            isGenerating={isGenerating}
            onError={(error) => {
              alert(error);
              console.error(error);
            }}
            onSuccess={(message) => {
              alert(message);
              console.log(message);
            }}
          />
        </div>

        {/* Generated Timetable Display */}
        {generatedTimetable && (
          <div className="mt-8 bg-gray-800 shadow-lg rounded-lg p-6 border border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-white">Generated Timetable</h2>
            <div className="overflow-x-auto">
              <TimetableDisplay timetable={generatedTimetable} />
            </div>
          </div>
        )}

        {/* Generate Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleGenerateTimetable}
            disabled={isGenerating}
            className="inline-flex items-center px-6 py-3 border border-blue-500 text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating Timetable...
              </>
            ) : (
              'Generate Timetable'
            )}
          </button>
        </div>

        {/* Features Section */}
        <div className="mt-24 grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors duration-300">
            <div className="absolute flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white">
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-16">
              <h3 className="text-lg font-medium text-white">Automatic Scheduling</h3>
              <p className="mt-2 text-base text-gray-400">
                Intelligent algorithms that handle complex scheduling requirements and constraints automatically.
              </p>
            </div>
          </div>

          <div className="relative p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors duration-300">
            <div className="absolute flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white">
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-16">
              <h3 className="text-lg font-medium text-white">Conflict Resolution</h3>
              <p className="mt-2 text-base text-gray-400">
                Automatically detects and resolves scheduling conflicts for rooms, faculty, and student groups.
              </p>
            </div>
          </div>

          <div className="relative p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors duration-300">
            <div className="absolute flex h-12 w-12 items-center justify-center rounded-md bg-blue-600 text-white">
              <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div className="ml-16">
              <h3 className="text-lg font-medium text-white">Customizable Preferences</h3>
              <p className="mt-2 text-base text-gray-400">
                Set preferences for faculty availability, room assignments, and course scheduling patterns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
