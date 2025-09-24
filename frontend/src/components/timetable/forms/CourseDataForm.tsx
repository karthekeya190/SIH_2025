import React from 'react';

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

interface CourseDataFormProps {
  courseData?: CourseData[];
  onSubmit: (data: CourseData[]) => void;
  isGenerating: boolean;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

const CourseDataForm: React.FC<CourseDataFormProps> = ({
  courseData,
  onSubmit,
  isGenerating,
  onError,
  onSuccess
}) => {
  const [uploadMethod, setUploadMethod] = React.useState<'manual' | 'file'>('file');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        onSubmit(data);
      } catch (error) {
        console.error('Failed to parse course data:', error);
        onError?.('Failed to parse course data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleManualAdd = (course: CourseData) => {
    onSubmit([...(courseData || []), course]);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Upload Method</label>
        <div className="flex gap-4">
          <button
            className={`px-4 py-2 rounded-lg ${
              uploadMethod === 'file' 
                ? 'bg-blue-100 text-blue-800 border-blue-200' 
                : 'bg-gray-100 text-gray-800 border-gray-200'
            } border`}
            onClick={() => setUploadMethod('file')}
            disabled={isGenerating}
          >
            Upload File
          </button>
          <button
            className={`px-4 py-2 rounded-lg ${
              uploadMethod === 'manual' 
                ? 'bg-blue-100 text-blue-800 border-blue-200' 
                : 'bg-gray-100 text-gray-800 border-gray-200'
            } border`}
            onClick={() => setUploadMethod('manual')}
            disabled={isGenerating}
          >
            Manual Entry
          </button>
        </div>
      </div>

      {uploadMethod === 'file' ? (
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,.csv"
            className="hidden"
            disabled={isGenerating}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-blue-500 hover:text-blue-500 transition-colors"
            disabled={isGenerating}
          >
            <div className="flex flex-col items-center gap-2">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>Click to upload course data (JSON or CSV)</span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">Batch Course Entry</h3>
            <button
              onClick={() => {
                const template = `course_id,name,department,credits,lecture_hours,tutorial_hours,practical_hours,semester,program
CS101,Introduction to Programming,CSE,4,3,1,2,1,FYUP
CS102,Data Structures,CSE,4,3,1,2,2,FYUP`;
                const blob = new Blob([template], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'courses_template.csv';
                a.click();
                window.URL.revokeObjectURL(url);
              }}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Download Template
            </button>
          </div>

          <textarea
            rows={10}
            placeholder={`Enter course data in CSV format:
course_id,name,department,credits,lecture_hours,tutorial_hours,practical_hours,semester,program
CS101,Introduction to Programming,CSE,4,3,1,2,1,FYUP
CS102,Data Structures,CSE,4,3,1,2,2,FYUP
...`}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            onChange={(e) => {
              try {
                const lines = e.target.value.trim().split('\n');
                const headers = lines[0].split(',').map(h => h.trim());
                
                const courses = lines.slice(1).map(line => {
                  const values = line.split(',').map(v => v.trim());
                  const course: CourseData = {
                    course_code: '',
                    name: '',
                    credits: {
                      theory: 0,
                      practical: 0,
                      tutorial: 0
                    },
                    room_type: 'classroom',
                    max_students: 60
                  };
                  
                  headers.forEach((header, index) => {
                    const value = values[index];
                    switch(header) {
                      case 'course_id':
                        course.course_code = value;
                        break;
                      case 'name':
                        course.name = value;
                        break;
                      case 'credits':
                        course.credits.theory = parseInt(value);
                        break;
                      case 'lecture_hours':
                        course.credits.theory = parseInt(value);
                        break;
                      case 'tutorial_hours':
                        course.credits.tutorial = parseInt(value);
                        break;
                      case 'practical_hours':
                        course.credits.practical = parseInt(value);
                        break;
                      case 'max_students':
                        course.max_students = parseInt(value);
                        break;
                      case 'room_type':
                        course.room_type = value;
                        break;
                    }
                  });
                  
                  return course;
                }).filter(course => 
                  course.course_code &&
                  course.name &&
                  course.credits.theory >= 0 &&
                  course.credits.practical >= 0 &&
                  course.credits.tutorial >= 0 &&
                  course.room_type &&
                  course.max_students > 0
                );
                
                if (courses.length > 0) {
                  onSubmit(courses);
                }
              } catch (error) {
                console.error('Error parsing course data:', error);
              }
            }}
            disabled={isGenerating}
          />

          <p className="text-sm text-gray-500">
            Paste multiple course records in CSV format. The first line should contain headers.
            Required fields: course_id, department, credits, lecture_hours, tutorial_hours, practical_hours, semester, program
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Fill Options</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  const sampleCourses: CourseData[] = [
                    {
                      course_code: 'CS101',
                      name: 'Introduction to Programming',
                      credits: {
                        theory: 3,
                        practical: 2,
                        tutorial: 1
                      },
                      room_type: 'classroom',
                      max_students: 60
                    },
                    {
                      course_code: 'CS102',
                      name: 'Data Structures',
                      credits: {
                        theory: 3,
                        practical: 2,
                        tutorial: 1
                      },
                      room_type: 'classroom',
                      max_students: 60
                    },
                    {
                      course_code: 'MA101',
                      name: 'Engineering Mathematics',
                      credits: {
                        theory: 4,
                        practical: 0,
                        tutorial: 1
                      },
                      room_type: 'classroom',
                      max_students: 60
                    },
                    {
                      course_code: 'PH101',
                      name: 'Engineering Physics',
                      credits: {
                        theory: 3,
                        practical: 2,
                        tutorial: 1
                      },
                      room_type: 'lab',
                      max_students: 30,
                      equipment_required: ['physics_lab_equipment']
                    }
                  ];
                  
                  onSubmit(sampleCourses);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate FYUP Sem 1 Courses
              </button>
              
              <button
                onClick={() => {
                  const departments = [
                    { code: 'CSE', name: 'Computer Science' },
                    { code: 'ECE', name: 'Electronics' },
                    { code: 'MATH', name: 'Mathematics' },
                    { code: 'PHY', name: 'Physics' },
                    { code: 'CHEM', name: 'Chemistry' }
                  ];
                  const courses: CourseData[] = [];
                  
                  for (let sem = 1; sem <= 4; sem++) {
                    for (let dept of departments) {
                      for (let i = 1; i <= 2; i++) {
                        const hasPractical = i === 2 || ['CSE', 'ECE', 'PHY', 'CHEM'].includes(dept.code);
                        courses.push({
                          course_code: `${dept.code}${sem}${i.toString().padStart(2, '0')}`,
                          name: `${dept.name} Course ${sem}-${i}`,
                          credits: {
                            theory: 3,
                            practical: hasPractical ? 2 : 0,
                            tutorial: 1
                          },
                          room_type: hasPractical ? 'lab' : 'classroom',
                          max_students: hasPractical ? 30 : 60,
                          equipment_required: hasPractical ? [`${dept.code.toLowerCase()}_lab_equipment`] : undefined
                        });
                      }
                    }
                  }
                  
                  onSubmit(courses);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Full FYUP Courses
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data preview */}
      {(courseData?.length ?? 0) > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Uploaded Course Data</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Code</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Credits</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Room Type</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Max Students</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {courseData?.slice(0, 5).map((course) => (
                  <tr key={course.course_code}>
                    <td className="px-4 py-2 text-sm text-gray-900">{course.course_code}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{course.name}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">
                      {course.credits.theory}/{course.credits.practical}/{course.credits.tutorial}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-900">{course.room_type}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{course.max_students}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(courseData?.length ?? 0) > 5 && (
              <div className="px-4 py-2 bg-gray-50 text-sm text-gray-500">
                And {(courseData?.length ?? 0) - 5} more...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDataForm;