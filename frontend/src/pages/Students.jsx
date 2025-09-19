// Students Page Component
// Student management interface with CRUD operations

import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Table from '../components/Table';
import FormInput from '../components/FormInput';
import api from '../utils/api';

const Students = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    classId: '',
    status: '',
    page: 1,
    limit: 10
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Check if we should show add modal from URL params
  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setShowAddModal(true);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, [filters]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/students', { params: filters });
      setStudents(response.data.data.students);
      setPagination(response.data.data.pagination);
      setError('');
    } catch (err) {
      setError('Failed to load students');
      console.error('Students fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes', { params: { limit: 100 } });
      setClasses(response.data.data.classes);
    } catch (err) {
      console.error('Classes fetch error:', err);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1 // Reset to first page when filtering
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleSort = (field, direction) => {
    // Implement sorting logic here
    console.log('Sort:', field, direction);
  };

  const handleViewStudent = (student) => {
    navigate(`/students/${student.id}`);
  };

  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setShowAddModal(true);
  };

  const handleDeleteStudent = async (student) => {
    if (window.confirm(`Are you sure you want to delete ${student.firstName} ${student.lastName}?`)) {
      try {
        await api.delete(`/students/${student.id}`);
        fetchStudents();
      } catch (err) {
        setError('Failed to delete student');
      }
    }
  };

  const columns = [
    {
      key: 'studentId',
      title: 'Student ID',
      sortable: true
    },
    {
      key: 'firstName',
      title: 'First Name',
      sortable: true
    },
    {
      key: 'lastName',
      title: 'Last Name',
      sortable: true
    },
    {
      key: 'class',
      title: 'Class',
      render: (value) => value ? `${value.name} - ${value.grade}` : 'Not Assigned'
    },
    {
      key: 'status',
      title: 'Status',
      render: (value) => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'ACTIVE' 
            ? 'bg-green-100 text-green-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    },
    {
      key: 'createdAt',
      title: 'Added On',
      render: (value) => new Date(value).toLocaleDateString()
    }
  ];

  const renderActions = (student) => (
    <div className="flex space-x-2">
      <button
        onClick={() => handleViewStudent(student)}
        className="text-blue-600 hover:text-blue-900 text-sm font-medium"
      >
        View
      </button>
      <button
        onClick={() => handleEditStudent(student)}
        className="text-green-600 hover:text-green-900 text-sm font-medium"
      >
        Edit
      </button>
      <button
        onClick={() => handleDeleteStudent(student)}
        className="text-red-600 hover:text-red-900 text-sm font-medium"
      >
        Delete
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600">Manage student records and information</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Student
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormInput
            label="Search"
            type="text"
            placeholder="Search by name, ID, or email"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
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
          />
          
          <FormInput
            label="Status"
            type="select"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' },
              { value: 'GRADUATED', label: 'Graduated' },
              { value: 'TRANSFERRED', label: 'Transferred' },
              { value: 'DROPPED', label: 'Dropped' }
            ]}
          />
          
          <div className="flex items-end">
            <button
              onClick={() => setFilters({
                search: '',
                classId: '',
                status: '',
                page: 1,
                limit: 10
              })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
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

      {/* Students Table */}
      <div className="bg-white shadow rounded-lg">
        <Table
          columns={columns}
          data={students}
          loading={loading}
          pagination={pagination}
          onSort={handleSort}
          onPageChange={handlePageChange}
          actions={renderActions}
        />
      </div>

      {/* Add/Edit Student Modal */}
      {showAddModal && (
        <StudentModal
          student={selectedStudent}
          classes={classes}
          onClose={() => {
            setShowAddModal(false);
            setSelectedStudent(null);
            // Remove action param from URL
            navigate('/students', { replace: true });
          }}
          onSave={() => {
            fetchStudents();
            setShowAddModal(false);
            setSelectedStudent(null);
            navigate('/students', { replace: true });
          }}
        />
      )}
    </div>
  );
};

// Student Modal Component
const StudentModal = ({ student, classes, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    studentId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    classId: '',
    status: 'ACTIVE'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        studentId: student.studentId || '',
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        email: student.email || '',
        phone: student.phone || '',
        dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
        address: student.address || '',
        classId: student.classId || '',
        status: student.status || 'ACTIVE'
      });
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.studentId.trim()) {
      newErrors.studentId = 'Student ID is required';
    }
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      if (student) {
        await api.put(`/students/${student.id}`, formData);
      } else {
        await api.post('/students', formData);
      }
      
      onSave();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Failed to save student' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {student ? 'Edit Student' : 'Add New Student'}
          </h3>
          
          {errors.general && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-800">{errors.general}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Student ID"
                name="studentId"
                value={formData.studentId}
                onChange={handleChange}
                required
                error={errors.studentId}
                disabled={!!student} // Disable editing for existing students
              />
              
              <FormInput
                label="Status"
                type="select"
                name="status"
                value={formData.status}
                onChange={handleChange}
                options={[
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                  { value: 'GRADUATED', label: 'Graduated' },
                  { value: 'TRANSFERRED', label: 'Transferred' },
                  { value: 'DROPPED', label: 'Dropped' }
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="First Name"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                error={errors.firstName}
              />
              
              <FormInput
                label="Last Name"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                error={errors.lastName}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
              />
              
              <FormInput
                label="Phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Date of Birth"
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
              
              <FormInput
                label="Class"
                type="select"
                name="classId"
                value={formData.classId}
                onChange={handleChange}
                options={classes.map(cls => ({
                  value: cls.id,
                  label: `${cls.name} - ${cls.grade}`
                }))}
              />
            </div>

            <FormInput
              label="Address"
              type="textarea"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {loading ? 'Saving...' : (student ? 'Update' : 'Add')} Student
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Students;