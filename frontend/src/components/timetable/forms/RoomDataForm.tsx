import React from 'react';

interface RoomData {
  room_id: string;
  type: string;
  capacity: number;
  equipment: string[];
  availability: Record<string, string[]>;
}

interface RoomDataFormProps {
  roomData?: RoomData[];
  onSubmit: (data: RoomData[]) => void;
  isGenerating: boolean;
  onError?: (error: string) => void;
  onSuccess?: (message: string) => void;
}

const RoomDataForm: React.FC<RoomDataFormProps> = ({
  roomData,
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
        console.error('Failed to parse room data:', error);
        onError?.('Failed to parse room data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleManualAdd = (room: RoomData) => {
    onSubmit([...(roomData || []), room]);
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
              <span>Click to upload room data (JSON or CSV)</span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">Batch Room Entry</h3>
            <button
              onClick={() => {
                const template = `room_number,room_type,capacity,building,floor,equipment
L101,lab,30,Engineering Block,1,computers;projector
C201,classroom,60,Academic Block,2,projector;whiteboard`;
                const blob = new Blob([template], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'rooms_template.csv';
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
            placeholder={`Enter room data in CSV format:
room_number,room_type,capacity,building,floor,equipment
L101,lab,30,Engineering Block,1,computers;projector
C201,classroom,60,Academic Block,2,projector;whiteboard
...`}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
            onChange={(e) => {
              try {
                const lines = e.target.value.trim().split('\n');
                const headers = lines[0].split(',').map(h => h.trim());
                
                const rooms = lines.slice(1).map(line => {
                  const values = line.split(',').map(v => v.trim());
                  const room: RoomData = {
                    room_id: '',
                    type: 'classroom',
                    capacity: 60,
                    equipment: [],
                    availability: {}
                  };
                  
                  headers.forEach((header, index) => {
                    const value = values[index];
                    switch(header) {
                      case 'room_number':
                        room.room_id = value;
                        break;
                      case 'room_type':
                        room.type = value;
                        break;
                      case 'capacity':
                        room.capacity = parseInt(value);
                        break;
                      case 'equipment':
                        room.equipment = value.split(';').map(e => e.trim());
                        break;
                    }
                  });
                  
                  return room;
                }).filter(room => 
                  room.room_id &&
                  room.type &&
                  room.capacity > 0
                );
                
                if (rooms.length > 0) {
                  onSubmit(rooms);
                }
              } catch (error) {
                console.error('Error parsing room data:', error);
              }
            }}
            disabled={isGenerating}
          />

          <p className="text-sm text-gray-500">
            Paste multiple room records in CSV format. The first line should contain headers.
            Required fields: room_number, room_type, capacity
            Optional fields: equipment (semicolon-separated list)
          </p>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quick Fill Options</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => {
                  const rooms: RoomData[] = [
                    {
                      room_id: 'L101',
                      type: 'lab',
                      capacity: 30,
                      equipment: ['computers', 'projector'],
                      availability: {}
                    },
                    {
                      room_id: 'L102',
                      type: 'lab',
                      capacity: 30,
                      equipment: ['computers', 'projector'],
                      availability: {}
                    },
                    {
                      room_id: 'C201',
                      type: 'classroom',
                      capacity: 60,
                      equipment: ['projector', 'whiteboard'],
                      availability: {}
                    },
                    {
                      room_id: 'C202',
                      type: 'classroom',
                      capacity: 60,
                      equipment: ['projector', 'whiteboard'],
                      availability: {}
                    }
                  ];
                  onSubmit(rooms);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Sample Rooms
              </button>
              
              <button
                onClick={() => {
                  const rooms: RoomData[] = [];
                  
                  // Generate labs
                  for (let i = 1; i <= 6; i++) {
                    rooms.push({
                      room_id: `L${i.toString().padStart(3, '0')}`,
                      type: 'lab',
                      capacity: 30,
                      equipment: ['computers', 'projector', 'whiteboard'],
                      availability: {}
                    });
                  }
                  
                  // Generate classrooms
                  for (let i = 1; i <= 10; i++) {
                    rooms.push({
                      room_id: `C${i.toString().padStart(3, '0')}`,
                      type: 'classroom',
                      capacity: 60,
                      equipment: ['projector', 'whiteboard'],
                      availability: {}
                    });
                  }
                  
                  // Generate lecture halls
                  for (let i = 1; i <= 4; i++) {
                    rooms.push({
                      room_id: `LH${i.toString().padStart(2, '0')}`,
                      type: 'lecture_hall',
                      capacity: 120,
                      equipment: ['projector', 'whiteboard', 'audio_system'],
                      availability: {}
                    });
                  }
                  
                  onSubmit(rooms);
                }}
                className="px-4 py-2 text-sm bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200"
                disabled={isGenerating}
              >
                Generate Full Campus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Data preview */}
      {(roomData?.length ?? 0) > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Uploaded Room Data</h4>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Capacity</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Equipment</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {roomData?.slice(0, 5).map((room) => (
                  <tr key={room.room_id}>
                    <td className="px-4 py-2 text-sm text-gray-900">{room.room_id}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{room.type}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{room.capacity}</td>
                    <td className="px-4 py-2 text-sm text-gray-900">{room.equipment.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(roomData?.length ?? 0) > 5 && (
              <div className="px-4 py-2 bg-gray-50 text-sm text-gray-500">
                And {(roomData?.length ?? 0) - 5} more...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDataForm;