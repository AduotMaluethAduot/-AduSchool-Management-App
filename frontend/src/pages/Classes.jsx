// Classes Page Component
// Class management interface with CRUD operations

import React, { useState, useEffect } from 'react';
import Table from '../components/Table';
import FormInput from '../components/FormInput';
import api from '../utils/api';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    search: '',
    grade: '',
    page: 1,
    limit: 10
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, [filters]);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await api.get('/classes', { params: filters });
      setClasses(response.data.data.classes);
      setPagination(response.data.data.pagination);
      setError('');
    } catch (err) {
      setError('Failed to load classes');
      console.error('Classes fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/users/role/TEACHER');
      setTeachers(response.data.data);
    } catch (err) {
      console.error('Teachers fetch error:', err);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1
    }));
  };

  const handlePageChange = (page) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleSort = (field, direction) => {
    console.log('Sort:', field, direction);
  };

  const handleEditClass = (classItem) => {
    setSelectedClass(classItem);
    setShowAddModal(true);
  };

  const handleDeleteClass = async (classItem) => {
    if (window.confirm(`Are you sure you want to delete ${classItem.name}?`)) {
      try {
        await api.delete(`/classes/${classItem.id}`);
        fetchClasses();
      } catch (err) {
        setError('Failed to delete class');
      }
    }
  };

  const columns = [
    {
      key: 'name',
      title: 'Class Name',
      sortable: true
    },
    {
      key: 'grade',
      title: 'Grade',
      sortable: true
    },
    {
      key: 'section',
      title: 'Section',
      render: (value) => value || 'N/A'
    },
    {
      key: 'teacher',
      title: 'Teacher',
      render: (value) => value ? `${value.firstName} ${value.lastName}` : 'Not Assigned'
    },
    {
      key: '_count',
      title: 'Students',
      render: (value) => value?.students || 0
    },
    {
      key: 'capacity',
      title: 'Capacity',
      sortable: true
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
    }
  ];

  const renderActions = (classItem) => (
    <div className="flex space-x-2">
      <button
        onClick={() => handleEditClass(classItem)}
        className="text-green-600 hover:text-green-900 text-sm font-medium"
      >
        Edit
      </button>
      <button
        onClick={() => handleDeleteClass(classItem)}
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
          <h1 className="text-2xl font-bold text-gray-900">Classes</h1>
          <p className="text-gray-600">Manage class information and assignments</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Class
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormInput
            label="Search"
            type="text"
            placeholder="Search by class name"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          
          <FormInput
            label="Grade"
            type="text"
            placeholder="Filter by grade"
            value={filters.grade}
            onChange={(e) => handleFilterChange('grade', e.target.value)}
          />
          
          <div className="flex items-end">
            <button
              onClick={() => setFilters({
                search: '',
                grade: '',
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

      {/* Classes Table */}
      <div className="bg-white shadow rounded-lg">
        <Table
          columns={columns}
          data={classes}
          loading={loading}
          pagination={pagination}
          onSort={handleSort}
          onPageChange={handlePageChange}
          actions={renderActions}
        />
      </div>

      {/* Add/Edit Class Modal */}
      {showAddModal && (
        <ClassModal
          classData={selectedClass}
          teachers={teachers}
          onClose={() => {
            setShowAddModal(false);
            setSelectedClass(null);
          }}
          onSave={() => {
            fetchClasses();
            setShowAddModal(false);
            setSelectedClass(null);
          }}
        />
      )}
    </div>
  );
};

// Class Modal Component
const ClassModal = ({ classData, teachers, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    grade: '',
    section: '',
    capacity: 30,
    teacherId: '',
    status: 'ACTIVE'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (classData) {
      setFormData({
        name: classData.name || '',
        grade: classData.grade || '',
        section: classData.section || '',
        capacity: classData.capacity || 30,
        teacherId: classData.teacherId || '',
        status: classData.status || 'ACTIVE'
      });
    }
  }, [classData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Class name is required';
    }
    if (!formData.grade.trim()) {
      newErrors.grade = 'Grade is required';
    }
    if (!formData.capacity || formData.capacity < 1) {
      newErrors.capacity = 'Capacity must be at least 1';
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
      
      const submitData = {
        ...formData,
        capacity: parseInt(formData.capacity)
      };
      
      if (classData) {
        await api.put(`/classes/${classData.id}`, submitData);
      } else {
        await api.post('/classes', submitData);
      }
      
      onSave();
    } catch (err) {
      setErrors({ general: err.response?.data?.message || 'Failed to save class' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {classData ? 'Edit Class' : 'Add New Class'}
          </h3>
          
          {errors.general && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-sm text-red-800">{errors.general}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Class Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                error={errors.name}
              />
              
              <FormInput
                label="Grade"
                name="grade"
                value={formData.grade}
                onChange={handleChange}
                required
                error={errors.grade}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Section"
                name="section"
                value={formData.section}
                onChange={handleChange}
                placeholder="Optional"
              />
              
              <FormInput
                label="Capacity"
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                required
                error={errors.capacity}
                min="1"
              />
            </div>

            <FormInput
              label="Assigned Teacher"
              type="select"
              name="teacherId"
              value={formData.teacherId}
              onChange={handleChange}
              options={teachers.map(teacher => ({
                value: teacher.id,
                label: `${teacher.firstName} ${teacher.lastName}`
              }))}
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
                { value: 'ARCHIVED', label: 'Archived' }
              ]}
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
                {loading ? 'Saving...' : (classData ? 'Update' : 'Add')} Class
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Classes;