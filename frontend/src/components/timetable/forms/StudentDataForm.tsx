import React, { useState } from 'react';
import { StudentData } from '@/services/api';

interface ValidationResult {
  success: boolean;
  message?: string;
  validation_result?: {
    valid_count?: number;
    valid_records?: StudentData[];
  };
}

interface StudentDataFormProps {
  studentData?: StudentData[];
  onSubmit: (data: StudentData[]) => void;
  isGenerating: boolean;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

const StudentDataForm: React.FC<StudentDataFormProps> = ({
  studentData,
  onSubmit,
  isGenerating,
  onError,
  onSuccess
}) => {
  const [uploadMethod, setUploadMethod] = React.useState<'manual' | 'file'>('file');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await new Promise<ValidationResult>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            resolve({ success: true, validation_result: { valid_records: data } });
          } catch (error) {
            resolve({ success: false, message: 'Failed to parse student data' });
          }
        };
        reader.readAsText(file);
      });
      
      if (result.success) {
        if (result.message) {
          onSuccess?.(result.message);
        }
        if (result.validation_result?.valid_records) {
          // Refresh validation status
          onSubmit(result.validation_result.valid_records);
        }
      } else {
        onError?.('Failed to upload student data');
      }
    } catch (error) {
      console.error('Failed to upload student data:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to upload student data');
    } finally {
      setIsUploading(false);
    }
  };

  const handleManualAdd = (student: StudentData) => {
    onSubmit([...(studentData || []), student]);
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
              <span>Click to upload student data (JSON or CSV)</span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">Batch Student Entry</h3>
            <button
              onClick={() => {
                const template = `student_id,name,program,semester,batch,email
ST001,John Doe,FYUP,1,A,john.doe@example.com
ST002,Jane Smith,FYUP,1,A,jane.smith@example.com`;
                const blob = new Blob([template], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'students_template.csv';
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
            placeholder={`Enter student data in CSV format:
student_id,name,program,semester,batch,email
ST001,John Doe,FYUP,1,A,john.doe@example.com
ST002,Jane Smith,FYUP,1,A,jane.smith@example.com
...`}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            onChange={(e) => {
              try {
                const lines = e.target.value.trim().split('\n');
                const headers = lines[0].split(',').map(h => h.trim());
                
                const students = lines.slice(1).map(line => {
                  const values = line.split(',').map(v => v.trim());
                  let student = {} as StudentData;
                  
                  headers.forEach((header, index) => {
                    const value = values[index];
                    if (header === 'semester') {
                      student.semester = parseInt(value);
                    } else if (header === 'student_id') {
                      student.student_id = value;
                    } else if (header === 'program') {
                      student.program = value;
                    } else if (header === 'batch') {
                      student.batch = value;
                    }
                  });
                  
                  return student;
                }).filter(student => 
                  student.student_id && 
                  student.program &&
                  student.semester &&
                  student.batch
                );
                
                if (students.length > 0) {
                  onSubmit(students);
                }
              } catch (error) {
                console.error('Error parsing student data:', error);
              }
            }}
            disabled={isGenerating}
          />

          <p className="text-sm text-gray-500">
            Paste multiple student records in CSV format. The first line should contain headers.
            Required fields: student_id, name, program, semester, batch
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Fill Options</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  const students: StudentData[] = [];
                  const programs = ['FYUP', 'CBCS'];
                  const batches = ['A', 'B', 'C'];
                  
                  for (let i = 1; i <= 60; i++) {
                    const program = programs[Math.floor(Math.random() * programs.length)];
                    const batch = batches[Math.floor(Math.random() * batches.length)];
                    const semester = Math.floor(Math.random() * 8) + 1;
                    
                    students.push({
                      student_id: `ST${i.toString().padStart(3, '0')}`,
                      program,
                      semester,
                      batch
                    });
                  }
                  
                  onSubmit(students);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Sample Data (60 Students)
              </button>
              
              <button
                onClick={() => {
                  const students = [];
                  const program = 'FYUP';
                  const semester = 1;
                  const batches = ['A', 'B'];
                  
                  for (let i = 1; i <= 40; i++) {
                    const batch = batches[Math.floor(i / 21)];
                    students.push({
                      student_id: `ST${i.toString().padStart(3, '0')}`,
                      name: `Student ${i}`,
                      program,
                      semester,
                      batch,
                      email: `student${i}@example.com`
                    });
                  }
                  
                  onUpdate(students);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Create FYUP Sem 1 (40 Students)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data preview */}
      {(studentData?.length ?? 0) > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Uploaded Student Data</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Program</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Semester</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {studentData?.slice(0, 5).map((student) => (
                  <tr key={student.student_id}>
                    <td className="px-4 py-2 text-sm text-gray-900">{student.student_id}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{student.program}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{student.semester}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{student.batch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(studentData?.length ?? 0) > 5 && (
              <div className="px-4 py-2 bg-gray-50 text-sm text-gray-500">
                And {(studentData?.length ?? 0) - 5} more...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDataForm;