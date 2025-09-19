// Reports Page Component
import React, { useState } from 'react';
import FormInput from '../components/FormInput';
import api from '../utils/api';

const Reports = () => {
  const [reportType, setReportType] = useState('');
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    classId: '',
    studentId: ''
  });
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const reportTypes = [
    { value: 'attendance', label: 'Attendance Report' },
    { value: 'fee-collection', label: 'Fee Collection Report' },
    { value: 'student-performance', label: 'Student Performance Report' },
    { value: 'class-performance', label: 'Class Performance Report' },
    { value: 'monthly-summary', label: 'Monthly Summary Report' }
  ];

  const generateReport = async () => {
    if (!reportType) return;
    
    try {
      setLoading(true);
      const response = await api.get(`/reports/${reportType}`, { params: filters });
      setReportData(response.data.data);
    } catch (err) {
      console.error('Report generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600">Generate and view various reports</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Report Configuration</h3>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormInput
            label="Report Type"
            type="select"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={reportTypes}
            required
          />
          
          <FormInput
            label="Start Date"
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
          />
          
          <FormInput
            label="End Date"
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
          />
        </div>

        <div className="mt-4">
          <button
            onClick={generateReport}
            disabled={!reportType || loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>

      {reportData && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Report Results</h3>
          <pre className="bg-gray-50 p-4 rounded-md overflow-auto">
            {JSON.stringify(reportData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default Reports;