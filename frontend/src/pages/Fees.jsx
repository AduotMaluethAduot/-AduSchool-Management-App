// Fees Page Component
import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import FormInput from '../components/FormInput';
import api from '../utils/api';

const Fees = () => {
  const [feeRecords, setFeeRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    feeType: '',
    page: 1,
    limit: 10
  });

  useEffect(() => {
    fetchFeeRecords();
  }, [filters]);

  const fetchFeeRecords = async () => {
    try {
      setLoading(true);
      const response = await api.get('/fees', { params: filters });
      setFeeRecords(response.data.data.feeRecords);
    } catch (err) {
      console.error('Fees fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: 'student', title: 'Student', render: (value) => `${value.firstName} ${value.lastName}` },
    { key: 'feeType', title: 'Fee Type' },
    { key: 'amount', title: 'Amount', render: (value) => `$${value}` },
    { key: 'dueDate', title: 'Due Date', render: (value) => new Date(value).toLocaleDateString() },
    { key: 'status', title: 'Status', render: (value) => (
      <span className={`px-2 py-1 text-xs rounded-full ${
        value === 'PAID' ? 'bg-green-100 text-green-800' :
        value === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' :
        'bg-red-100 text-red-800'
      }`}>{value}</span>
    )}
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
          Add Fee Record
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormInput
            label="Search"
            placeholder="Search by student name"
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
          />
          <FormInput
            label="Status"
            type="select"
            value={filters.status}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
            options={[
              { value: 'PENDING', label: 'Pending' },
              { value: 'PARTIAL', label: 'Partial' },
              { value: 'PAID', label: 'Paid' },
              { value: 'OVERDUE', label: 'Overdue' }
            ]}
          />
          <FormInput
            label="Fee Type"
            type="select"
            value={filters.feeType}
            onChange={(e) => setFilters(prev => ({ ...prev, feeType: e.target.value, page: 1 }))}
            options={[
              { value: 'TUITION', label: 'Tuition' },
              { value: 'REGISTRATION', label: 'Registration' },
              { value: 'ACTIVITY', label: 'Activity' },
              { value: 'TRANSPORT', label: 'Transport' }
            ]}
          />
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <Table
          columns={columns}
          data={feeRecords}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default Fees;