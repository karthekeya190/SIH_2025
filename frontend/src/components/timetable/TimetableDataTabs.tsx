import React, { useState } from 'react';
import StudentDataForm from './forms/StudentDataForm';
import FacultyDataForm from './forms/FacultyDataForm';
import CourseDataForm from './forms/CourseDataForm';
import RoomDataForm from './forms/RoomDataForm';
import { StudentData, FacultyData, CourseData, RoomData } from '@/services/api';

interface TimetableDataTabsProps {
  studentData?: StudentData[];
  facultyData?: FacultyData[];
  courseData?: CourseData[];
  roomData?: RoomData[];
  onStudentSubmit: (data: StudentData[]) => void;
  onFacultySubmit: (data: FacultyData[]) => void;
  onCourseSubmit: (data: CourseData[]) => void;
  onRoomSubmit: (data: RoomData[]) => void;
  isGenerating: boolean;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

const TimetableDataTabs: React.FC<TimetableDataTabsProps> = ({
  studentData,
  facultyData,
  courseData,
  roomData,
  onStudentSubmit,
  onFacultySubmit,
  onCourseSubmit,
  onRoomSubmit,
  isGenerating,
  onError,
  onSuccess
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'faculty' | 'courses' | 'rooms'>('students');

  const tabs = [
    { id: 'students', label: 'Students', count: studentData?.length ?? 0 },
    { id: 'faculty', label: 'Faculty', count: facultyData?.length ?? 0 },
    { id: 'courses', label: 'Courses', count: courseData?.length ?? 0 },
    { id: 'rooms', label: 'Rooms', count: roomData?.length ?? 0 }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'students':
        return (
          <StudentDataForm
            studentData={studentData}
            onSubmit={onStudentSubmit}
            isGenerating={isGenerating}
            onError={onError}
            onSuccess={onSuccess}
          />
        );
      case 'faculty':
        return (
          <FacultyDataForm
            facultyData={facultyData}
            onSubmit={onFacultySubmit}
            isGenerating={isGenerating}
            onError={onError}
            onSuccess={onSuccess}
          />
        );
      case 'courses':
        return (
          <CourseDataForm
            courseData={courseData}
            onSubmit={onCourseSubmit}
            isGenerating={isGenerating}
            onError={onError}
            onSuccess={onSuccess}
          />
        );
      case 'rooms':
        return (
          <RoomDataForm
            roomData={roomData}
            onSubmit={onRoomSubmit}
            isGenerating={isGenerating}
            onError={onError}
            onSuccess={onSuccess}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="timetable-data-tabs">
      <div className="tabs-header">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            disabled={isGenerating}
          >
            <span>{tab.label}</span>
            {tab.count > 0 && (
              <span className="tab-count">{tab.count}</span>
            )}
          </button>
        ))}
      </div>
      <div className="tab-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default TimetableDataTabs;