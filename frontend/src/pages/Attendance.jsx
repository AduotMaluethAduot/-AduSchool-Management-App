// Attendance Page Component
// Attendance tracking and management interface

import React, { useState, useEffect } from 'react';
import FormInput from '../components/FormInput';
import api from '../utils/api';

const Attendance = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    classId: ''
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (filters.classId) {
      fetchStudentsByClass();
      fetchAttendanceByDate();
    }
  }, [filters.classId, filters.date]);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes', { params: { limit: 100 } });
      setClasses(response.data.data.classes);
    } catch (err) {
      setError('Failed to load classes');
      console.error('Classes fetch error:', err);
    }
  };

  const fetchStudentsByClass = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/students/class/${filters.classId}`);
      setStudents(response.data.data);
      setError('');
    } catch (err) {
      setError('Failed to load students');
      console.error('Students fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendanceByDate = async () => {
    try {
      const response = await api.get('/attendance/date', {
        params: {
          date: filters.date,
          classId: filters.classId
        }
      });
      
      const attendanceRecords = response.data.data;
      
      // Create attendance data structure
      const attendanceMap = {};
      attendanceRecords.forEach(record => {
        attendanceMap[record.student.id] = {
          status: record.status,
          remarks: record.remarks || ''
        };
      });
      
      setAttendanceData(attendanceMap);
    } catch (err) {
      console.error('Attendance fetch error:', err);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (field === 'classId') {
      setStudents([]);
      setAttendanceData([]);
    }
  };

  const handleAttendanceChange = (studentId, field, value) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
  };

  const handleSubmitAttendance = async () => {
    if (!filters.classId) {
      setError('Please select a class');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const attendanceRecords = students.map(student => ({
        studentId: student.id,
        status: attendanceData[student.id]?.status || 'PRESENT',
        remarks: attendanceData[student.id]?.remarks || ''
      }));

      await api.post('/attendance/class', {
        classId: filters.classId,
        date: filters.date,
        attendanceData: attendanceRecords
      });

      setSuccess('Attendance saved successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PRESENT':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ABSENT':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'LATE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'EXCUSED':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const attendanceStats = students.length > 0 ? {
    total: students.length,
    present: students.filter(student => attendanceData[student.id]?.status === 'PRESENT').length,
    absent: students.filter(student => attendanceData[student.id]?.status === 'ABSENT').length,
    late: students.filter(student => attendanceData[student.id]?.status === 'LATE').length,
    excused: students.filter(student => attendanceData[student.id]?.status === 'EXCUSED').length
  } : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-gray-600">Mark and manage student attendance</p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            label="Date"
            type="date"
            value={filters.date}
            onChange={(e) => handleFilterChange('date', e.target.value)}
            required
          />
          
          <FormInput
            label="Class"
            type="select"
            value={filters.classId}
            onChange={(e) => handleFilterChange('classId', e.target.value)}
            options={classes.map(cls => ({
              value: cls.id,
              label: `${cls.name} - ${cls.grade}`
            }))}
            required
          />
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-800">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Statistics */}
      {attendanceStats && (
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Attendance Summary</h3>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{attendanceStats.total}</div>
              <div className="text-sm text-gray-500">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{attendanceStats.present}</div>
              <div className="text-sm text-gray-500">Present</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{attendanceStats.absent}</div>
              <div className="text-sm text-gray-500">Absent</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{attendanceStats.late}</div>
              <div className="text-sm text-gray-500">Late</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{attendanceStats.excused}</div>
              <div className="text-sm text-gray-500">Excused</div>
            </div>
          </div>
        </div>
      )}

      {/* Student Attendance List */}
      {students.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Mark Attendance for {new Date(filters.date).toLocaleDateString()}
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    const newAttendanceData = {};
                    students.forEach(student => {
                      newAttendanceData[student.id] = { status: 'PRESENT', remarks: '' };
                    });
                    setAttendanceData(newAttendanceData);
                  }}
                  className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200"
                >
                  Mark All Present
                </button>
                <button
                  onClick={() => {
                    const newAttendanceData = {};
                    students.forEach(student => {
                      newAttendanceData[student.id] = { status: 'ABSENT', remarks: '' };
                    });
                    setAttendanceData(newAttendanceData);
                  }}
                  className="px-3 py-1 text-xs font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200"
                >
                  Mark All Absent
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {students.map((student) => {
                const status = attendanceData[student.id]?.status || 'PRESENT';
                const remarks = attendanceData[student.id]?.remarks || '';

                return (
                  <div key={student.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-700">
                              {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-sm text-gray-500">ID: {student.studentId}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        {/* Status Selection */}
                        <div className="flex space-x-2">
                          {['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].map((statusOption) => (
                            <button
                              key={statusOption}
                              onClick={() => handleAttendanceChange(student.id, 'status', statusOption)}
                              className={`px-3 py-1 text-xs font-medium rounded-md border ${
                                status === statusOption
                                  ? getStatusColor(statusOption)
                                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              {statusOption}
                            </button>
                          ))}
                        </div>

                        {/* Remarks Input */}
                        <input
                          type="text"
                          placeholder="Remarks (optional)"
                          value={remarks}
                          onChange={(e) => handleAttendanceChange(student.id, 'remarks', e.target.value)}
                          className="w-32 px-2 py-1 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSubmitAttendance}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  'Save Attendance'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* No students message */}
      {filters.classId && students.length === 0 && !loading && (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No students found</h3>
          <p className="mt-1 text-sm text-gray-500">This class doesn't have any students enrolled.</p>
        </div>
      )}

      {/* Select class message */}
      {!filters.classId && (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Select a class</h3>
          <p className="mt-1 text-sm text-gray-500">Choose a class to mark attendance for students.</p>
        </div>
      )}
    </div>
  );
};

export default Attendance;