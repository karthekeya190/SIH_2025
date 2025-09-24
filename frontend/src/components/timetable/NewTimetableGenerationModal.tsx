import React, { useState } from 'react';
import { generateTimetable, TimetableData } from '@/services/api';
import CourseDataForm from './forms/CourseDataForm';
import FacultyDataForm from './forms/FacultyDataForm';
import RoomDataForm from './forms/RoomDataForm';
import StudentDataForm from './forms/StudentDataForm';
import TimetableDisplay from './TimetableDisplay';

interface TimetableGenerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GeneratedTimetable {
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
}

const TimetableGenerationModal: React.FC<TimetableGenerationModalProps> = ({ isOpen, onClose }) => {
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
  const [generatedTimetable, setGeneratedTimetable] = useState<GeneratedTimetable | null>(null);

  const handleStepSubmit = (data: any) => {
    console.log(`Step ${currentStep} data received:`, data);
    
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
      console.log('Updated timetable data:', newData);
      return newData;
    });

    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinalSubmit();
    }
  };

  const handleFinalSubmit = async () => {
    console.log('Starting timetable generation...');
    console.log('Input data:', timetableData);
    
    setIsLoading(true);
    setError(null);

    try {
      const result = await generateTimetable(timetableData);
      console.log('API Response:', result);
      
      if (result.status === 'success' && result.timetable) {
        console.log('Timetable generated successfully:', result.timetable);
        setGeneratedTimetable(result.timetable);
      } else {
        console.error('Invalid API response:', result);
        throw new Error(result.message || 'Failed to generate a valid timetable');
      }
    } catch (err) {
      console.error('Generation error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate timetable');
      setGeneratedTimetable(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-7xl w-full h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Generate Timetable</h2>
          {!generatedTimetable && <div className="text-sm text-gray-500">Step {currentStep} of 4</div>}
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}

        {currentStep === 1 && !generatedTimetable && (
          <CourseDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            courseData={timetableData.courses}
          />
        )}
        {currentStep === 2 && !generatedTimetable && (
          <FacultyDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            facultyData={timetableData.faculty}
          />
        )}
        {currentStep === 3 && !generatedTimetable && (
          <RoomDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            roomData={timetableData.rooms}
          />
        )}
        {currentStep === 4 && !generatedTimetable && (
          <StudentDataForm 
            onSubmit={handleStepSubmit}
            isGenerating={isLoading}
            studentData={timetableData.students}
          />
        )}

        {generatedTimetable && (
          <div className="mt-4">
            <h3 className="text-xl font-semibold mb-4">Generated Timetable</h3>
            <div className="border rounded-lg p-4 bg-gray-50">
              <TimetableDisplay timetable={generatedTimetable} />
            </div>
            <div className="mt-4">
              <details className="bg-gray-50 border rounded p-2">
                <summary className="cursor-pointer">Debug: Raw Timetable Data</summary>
                <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
                  {JSON.stringify(generatedTimetable, null, 2)}
                </pre>
              </details>
            </div>
          </div>
        )}

        <div className="flex justify-between mt-6 pt-4 border-t">
          <button
            onClick={() => {
              if (generatedTimetable) {
                setGeneratedTimetable(null);
              } else {
                setCurrentStep(prev => Math.max(1, prev - 1));
              }
            }}
            disabled={currentStep === 1 && !generatedTimetable || isLoading}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50"
          >
            {generatedTimetable ? 'Back to Form' : 'Previous'}
          </button>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
            >
              Close
            </button>
            {!generatedTimetable && currentStep === 4 && (
              <button
                onClick={handleFinalSubmit}
                disabled={isLoading}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {isLoading ? 'Generating...' : 'Generate Timetable'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimetableGenerationModal;