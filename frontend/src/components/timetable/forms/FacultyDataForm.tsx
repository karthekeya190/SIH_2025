import React from 'react';

interface FacultyData {
  faculty_id: string;
  name: string;
  expertise: string[];
  max_hours_per_week: number;
  availability: Record<string, string[]>;
}

interface FacultyDataFormProps {
  facultyData?: FacultyData[];
  onSubmit: (data: FacultyData[]) => void;
  isGenerating: boolean;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

const FacultyDataForm: React.FC<FacultyDataFormProps> = ({
  facultyData,
  onSubmit,
  isGenerating,
  onError,
  onSuccess
}) => {
  const [uploadMethod, setUploadMethod] = React.useState<'manual' | 'file'>('file');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        let data: FacultyData[];
        const content = e.target?.result as string;

        if (file.name.endsWith('.csv')) {
          // Parse CSV
          const rows = content.split('\n').filter(row => row.trim());
          const headers = rows[0].split(',').map(h => h.trim());
          
          data = rows.slice(1).map(row => {
            const values = row.split(',').map(v => v.trim());
            const faculty: Record<string, any> = {};
            
            headers.forEach((header, index) => {
              const value = values[index];
              switch (header) {
                case 'faculty_id':
                case 'name':
                  faculty[header] = value;
                  break;
                case 'expertise':
                  faculty[header] = value.split(';').map(e => e.trim());
                  break;
                case 'max_hours_per_week':
                  faculty[header] = parseInt(value);
                  break;
                case 'availability':
                  try {
                    faculty[header] = JSON.parse(value.replace(/'/g, '"'));
                  } catch {
                    faculty[header] = {}; // Default empty availability
                  }
                  break;
              }
            });
            
            return faculty as FacultyData;
          });
        } else {
          // Parse JSON
          data = JSON.parse(content);
        }

        // Validate data structure
        if (!Array.isArray(data)) {
          throw new Error('Data must be an array of faculty records');
        }

        const validatedData = data.filter(faculty => {
          const isValid = 
            faculty.faculty_id &&
            faculty.name &&
            Array.isArray(faculty.expertise) &&
            faculty.expertise.length > 0 &&
            typeof faculty.max_hours_per_week === 'number' &&
            faculty.max_hours_per_week > 0 &&
            typeof faculty.availability === 'object';

          if (!isValid) {
            console.warn('Invalid faculty record:', faculty);
          }
          return isValid;
        });

        if (validatedData.length === 0) {
          throw new Error('No valid faculty records found in file');
        }

        if (validatedData.length !== data.length) {
          onError?.(`Warning: ${data.length - validatedData.length} invalid records were filtered out.`);
        }

        onSubmit(validatedData);
      } catch (error) {
        console.error('Failed to parse faculty data:', error);
        onError?.(error instanceof Error ? error.message : 'Failed to parse faculty data. Please check the file format.');
      }
    };

    reader.readAsText(file);
  };

  const generateSampleFaculty = (count: number) => {
    // Using the same course codes as in CourseDataForm to match expertise with actual courses
    const courseCodes = [
      'CS101', 'CS102', 'MA101', 'PH101', 'CH101', 'EN101', 'HI101', 'EC101',
      'CSE101', 'CSE102', 'ECE101', 'ECE102', 'MATH101', 'MATH102', 
      'PHY101', 'PHY102', 'CHEM101', 'CHEM102'
    ];
    
    const expertiseByCoursePrefix = {
      'CS': ['Introduction to Programming', 'Data Structures', 'Algorithms', 'Computer Programming'],
      'CSE': ['Computer Science Engineering', 'Programming', 'Software Engineering', 'Data Structures'],
      'MA': ['Engineering Mathematics', 'Calculus', 'Linear Algebra', 'Mathematics'],
      'MATH': ['Mathematics', 'Calculus', 'Linear Algebra', 'Statistics', 'Discrete Mathematics'],
      'PH': ['Engineering Physics', 'Physics', 'Mechanics', 'Thermodynamics'],
      'PHY': ['Physics', 'Quantum Mechanics', 'Thermodynamics', 'Electromagnetism', 'Classical Mechanics'],
      'CH': ['Engineering Chemistry', 'Chemistry', 'Organic Chemistry', 'Inorganic Chemistry'],
      'CHEM': ['Chemistry', 'Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry'],
      'EN': ['English', 'Literature', 'Creative Writing', 'Grammar', 'Linguistics'],
      'HI': ['History', 'Ancient History', 'Modern History', 'World History'],
      'EC': ['Economics', 'Microeconomics', 'Macroeconomics', 'International Economics'],
      'ECE': ['Electronics', 'Electronics Engineering', 'Circuit Design', 'Digital Electronics']
    };

    const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Mary'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    
    const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'];
    const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

    const faculty: FacultyData[] = [];

    for (let i = 1; i <= count; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const name = `Dr. ${firstName} ${lastName}`;
      const facultyId = `FAC${i.toString().padStart(3, '0')}`;

      const coursePrefix = courseCodes[Math.floor(Math.random() * courseCodes.length)].substring(0, 2);
      const prefixKeys = Object.keys(expertiseByCoursePrefix);
      const matchingPrefix = prefixKeys.find(prefix => coursePrefix.startsWith(prefix)) || 
                            prefixKeys.find(prefix => prefix === coursePrefix) ||
                            'CS'; // fallback
      
      const availableExpertise = expertiseByCoursePrefix[matchingPrefix] || expertiseByCoursePrefix['CS'];
      const expertiseCount = Math.floor(Math.random() * 3) + 2; // 2-4 areas
      const selectedExpertise = [...availableExpertise]
        .sort(() => 0.5 - Math.random())
        .slice(0, expertiseCount);

      const availableDays = [...weekDays]
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * 3) + 3); // 3-5 days

      const availability: Record<string, string[]> = {};
      availableDays.forEach(day => {
        const slotsCount = Math.floor(Math.random() * 4) + 3; // 3-6 slots
        const daySlots = [...timeSlots]
          .sort(() => 0.5 - Math.random())
          .slice(0, slotsCount);
        availability[day] = daySlots.sort();
      });

      const maxHours = Math.floor(Math.random() * 21) + 15; // 15-35 hours

      faculty.push({
        faculty_id: facultyId,
        name,
        expertise: selectedExpertise,
        max_hours_per_week: maxHours,
        availability
      });
    }

    return faculty;
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">Upload Method</label>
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
              <span>Click to upload faculty data (JSON or CSV)</span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">Batch Faculty Entry</h3>
            <button
              onClick={() => {
                const template = `faculty_id,name,expertise,max_hours_per_week,availability
FAC001,"Dr. John Smith","Programming;Data Structures;Algorithms",25,"{'monday': ['09:00-10:00', '10:00-11:00'], 'wednesday': ['14:00-15:00', '15:00-16:00']}"
FAC002,"Dr. Jane Doe","Calculus;Linear Algebra;Statistics",30,"{'tuesday': ['09:00-10:00', '11:00-12:00'], 'thursday': ['14:00-15:00', '16:00-17:00']}"`;
                const blob = new Blob([template], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'faculty_template.csv';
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
            placeholder={`Enter faculty data in CSV format:
faculty_id,name,expertise,max_hours_per_week,availability
FAC001,"Dr. John Smith","Programming;Data Structures;Algorithms",25,"{'monday': ['09:00-10:00', '10:00-11:00'], 'wednesday': ['14:00-15:00']}"
FAC002,"Dr. Jane Doe","Calculus;Linear Algebra;Statistics",30,"{'tuesday': ['09:00-10:00', '11:00-12:00'], 'thursday': ['14:00-15:00']}"
...`}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            onChange={(e) => {
              try {
                const lines = e.target.value.trim().split('\n');
                if (lines.length < 2) return;
                
                const headers = lines[0].split(',').map(h => h.trim());
                
                const faculty = lines.slice(1).map(line => {
                  const values = line.split(',').map(v => v.trim());
                  let facultyRecord = {} as FacultyData;
                  
                  headers.forEach((header, index) => {
                    const value = values[index];
                    if (header === 'faculty_id') {
                      facultyRecord.faculty_id = value;
                    } else if (header === 'name') {
                      facultyRecord.name = value.replace(/"/g, '');
                    } else if (header === 'expertise') {
                      facultyRecord.expertise = value.replace(/"/g, '').split(';').map(e => e.trim());
                    } else if (header === 'max_hours_per_week') {
                      facultyRecord.max_hours_per_week = parseInt(value);
                    } else if (header === 'availability') {
                      try {
                        const cleanValue = value.replace(/"/g, '').replace(/'/g, '"');
                        facultyRecord.availability = JSON.parse(cleanValue);
                      } catch {
                        facultyRecord.availability = {};
                      }
                    }
                  });
                  
                  return facultyRecord;
                }).filter(faculty => 
                  faculty.faculty_id && 
                  faculty.name &&
                  faculty.expertise?.length &&
                  faculty.max_hours_per_week &&
                  Object.keys(faculty.availability || {}).length > 0
                );
                
                if (faculty.length > 0) {
                  onSubmit(faculty);
                }
              } catch (error) {
                console.error('Error parsing faculty data:', error);
              }
            }}
            disabled={isGenerating}
          />

          <p className="text-sm text-gray-500">
            Paste multiple faculty records in CSV format. The first line should contain headers.
            Required fields: faculty_id, name, expertise (semicolon-separated), max_hours_per_week, availability (JSON format)
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Fill Options</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  const faculty = generateSampleFaculty(10);
                  onSubmit(faculty);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Sample Data (10 Faculty)
              </button>
              
              <button
                onClick={() => {
                  const faculty = generateSampleFaculty(20);
                  onSubmit(faculty);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Large Dataset (20 Faculty)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data preview */}
      {(facultyData?.length ?? 0) > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Uploaded Faculty Data</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Name</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Expertise</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-700 uppercase">Max Hours</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {facultyData?.slice(0, 5).map((faculty) => (
                  <tr key={faculty.faculty_id}>
                    <td className="px-4 py-2 text-sm text-gray-900">{faculty.faculty_id}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{faculty.name}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{faculty.expertise.join(', ')}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{faculty.max_hours_per_week}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(facultyData?.length ?? 0) > 5 && (
              <div className="px-4 py-2 bg-gray-50 text-sm text-gray-700">
                And {(facultyData?.length ?? 0) - 5} more...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDataForm;