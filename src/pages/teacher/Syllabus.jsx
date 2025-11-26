import { useState, useEffect, useCallback, useMemo } from 'react';
import { FiBook, FiUpload, FiSearch, FiFilter, FiTrash2, FiDownload, FiPlus } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { api, get, post, del, getFileUrl } from '../../lib/api';

const Syllabus = () => {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    semester: '',
    year: ''
  });
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [years, setYears] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newSyllabus, setNewSyllabus] = useState({
    title: '',
    description: '',
    department: '',
    semester: '',
    year: new Date().getFullYear(),
    file: null
  });

  // Fetch syllabus data
  useEffect(() => {
    fetchSyllabus();
    fetchDepartments();
  }, []);

  // Fetch semesters when department changes
  useEffect(() => {
    if (newSyllabus.department) {
      fetchSemesters(newSyllabus.department);
    } else {
      setSemesters([]);
    }
  }, [newSyllabus.department]);

  const fetchSyllabus = async () => {
    try {
      setLoading(true);
      // Remove the leading /api since it's already included in the BASE URL
      const response = await get('/syllabus');
      
      if (response && Array.isArray(response)) {
        setSyllabus(response);
        // Extract unique years from syllabus data
        const uniqueYears = [...new Set(response.map(item => item.year))];
        setYears(uniqueYears.sort((a, b) => b - a));
      } else {
        console.error('Invalid syllabus data format:', response);
        toast.error('Received invalid syllabus data format');
        setSyllabus([]);
      }
    } catch (error) {
      console.error('Error fetching syllabus:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to load syllabus';
      toast.error(errorMessage);
      setSyllabus([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSemesters = async (departmentId) => {
    try {
      const response = await get(`/departments/${departmentId}/semesters`);
      
      if (response && Array.isArray(response)) {
        setSemesters(response);
      } else {
        console.error('Invalid semesters data format:', response);
        toast.error('Received invalid semesters data');
        setSemesters([]);
      }
    } catch (error) {
      console.error('Error fetching semesters:', error);
      toast.error(`Failed to load semesters: ${error.message || 'Unknown error'}`);
      setSemesters([]);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await api.getDepartments();
      if (response && Array.isArray(response)) {
        setDepartments(response);
      } else {
        console.error('Invalid departments data format:', response);
        toast.error('Invalid departments data format');
        setDepartments([]);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      toast.error('Failed to load departments');
      setDepartments([]);
    }
  };

  // Debug logging (optional)
  useEffect(() => {
    console.log('Department:', newSyllabus.department);
    console.log('Semesters state:', semesters);
    console.log('Selected Semester:', newSyllabus.semester);
  }, [newSyllabus.department, newSyllabus.semester, semesters]);

  const handleUploadSyllabus = async (e) => {
    e.preventDefault();
    setUploading(true);
    
    // Client-side validation
    if (!newSyllabus.file) {
      toast.error('Please select a file to upload');
      setUploading(false);
      return;
    }
    
    if (!newSyllabus.title || !newSyllabus.department || !newSyllabus.semester || !newSyllabus.year) {
      toast.error('Please fill in all required fields');
      setUploading(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', newSyllabus.title.trim());
      formData.append('description', newSyllabus.description?.trim() || '');
      formData.append('departmentId', newSyllabus.department);
      formData.append('semesterId', newSyllabus.semester);
      formData.append('year', newSyllabus.year);
      formData.append('file', newSyllabus.file);

      const response = await post('/syllabus', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000 // 30 seconds timeout
      });

      if (response.success) {
        toast.success(response.message || 'Syllabus uploaded successfully');
        setShowUploadModal(false);
        
        // Reset form
        setNewSyllabus({
          title: '',
          description: '',
          department: '',
          semester: '',
          year: new Date().getFullYear(),
          file: null
        });
        
        // Refresh the syllabus list
        await fetchSyllabus();
      } else {
        throw new Error(response.error || 'Failed to upload syllabus');
      }
    } catch (error) {
      console.error('Error uploading syllabus:', error);
      
      // Handle different types of errors
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        const { data } = error.response;
        if (data && data.error) {
          toast.error(data.error);
          if (data.allowedTypes) {
            toast.error(`Allowed file types: ${data.allowedTypes.join(', ')}`);
          }
        } else {
          toast.error('An error occurred while uploading the syllabus');
        }
      } else if (error.request) {
        // The request was made but no response was received
        toast.error('No response from server. Please check your connection.');
      } else {
        // Something happened in setting up the request
        toast.error(error.message || 'Failed to upload syllabus');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteSyllabus = async (id) => {
    if (window.confirm('Are you sure you want to delete this syllabus?')) {
      try {
        await del(`/syllabus/${id}`);
        toast.success('Syllabus deleted successfully');
        fetchSyllabus();
      } catch (error) {
        console.error('Error deleting syllabus:', error);
        toast.error('Failed to delete syllabus');
      }
    }
  };

  const filteredSyllabus = syllabus.filter(item => {
    const matchesSearch = (item.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const deptId = item.department?.id?.toString();
    const semId = (item.semester?.id ?? item.semester)?.toString();
    const matchesFilters = 
      (!filters.department || deptId === filters.department) &&
      (!filters.semester || semId === filters.semester) &&
      (!filters.year || item.year?.toString() === filters.year);
    
    return matchesSearch && matchesFilters;
  });

  const getDepartmentName = (departmentId) => {
    const dept = departments.find(d => d.id?.toString() === departmentId?.toString());
    return dept ? dept.name : 'N/A';
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Syllabus Management</h1>
        <button
          onClick={() => setShowUploadModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <FiPlus className="mr-2" /> Add Syllabus
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search syllabus..."
              className="pl-10 w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select
            className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filters.department}
            onChange={(e) => setFilters({...filters, department: e.target.value})}
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept._id} value={dept._id}>{dept.name}</option>
            ))}
          </select>
          
          <select
            className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filters.semester}
            onChange={(e) => setFilters({...filters, semester: e.target.value})}
            disabled={!filters.department}
          >
            <option value="">All Semesters</option>
            {semesters.map((semester) => (
              <option key={semester.id} value={semester.id}>
                {semester.name} {semester.year ? `- ${semester.year}` : ''}
              </option>
            ))}
          </select>
          
          <select
            className="p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filters.year}
            onChange={(e) => setFilters({...filters, year: e.target.value})}
          >
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Syllabus List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredSyllabus.length === 0 ? (
        <div className="text-center py-12">
          <FiBook className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No syllabus found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by uploading a new syllabus.
          </p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <ul className="divide-y divide-gray-200">
            {filteredSyllabus.map((item) => (
              <li key={item.id}>
                <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-blue-600 truncate">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {getDepartmentName(item.department?.id)} • Semester {item.semester?.name || item.semester} • {item.year}
                      </p>
                      {item.description && (
                        <p className="mt-1 text-sm text-gray-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="ml-4 flex-shrink-0 flex space-x-2">
                      <a
                        href={getFileUrl(item.fileUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-gray-400 hover:text-blue-600"
                        title="Download"
                      >
                        <FiDownload className="h-5 w-5" />
                      </a>
                      <button
                        onClick={() => handleDeleteSyllabus(item.id)}
                        className="p-2 text-gray-400 hover:text-red-600"
                        title="Delete"
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Upload New Syllabus</h3>
            </div>
            <form onSubmit={handleUploadSyllabus} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={newSyllabus.title}
                  onChange={(e) => setNewSyllabus({...newSyllabus, title: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  value={newSyllabus.description}
                  onChange={(e) => setNewSyllabus({...newSyllabus, description: e.target.value})}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={newSyllabus.department || ''}
                    onChange={(e) => {
                      const selectedDeptId = e.target.value;
                      console.log('Selected department ID:', selectedDeptId);
                      
                      // Update department and reset semester
                      setNewSyllabus(prev => ({
                        ...prev,
                        department: selectedDeptId,
                        semester: ''
                      }));
                      
                      // No need to call fetchSemesters here, it will be handled by the useEffect
                    }}
                  >
                    <option value="">Select Department</option>
                    {departments && departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Semester <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
                    value={newSyllabus.semester || ''}
                    onChange={(e) => {
                      setNewSyllabus(prev => ({
                        ...prev,
                        semester: e.target.value
                      }));
                    }}
                    disabled={!newSyllabus.department || semesters.length === 0}
                  >
                    <option value="">
                      {!newSyllabus.department 
                        ? 'Select a department first' 
                        : semesters.length === 0 
                          ? 'No semesters available' 
                          : 'Select Semester'}
                    </option>
                    {semesters.map(semester => (
                      <option key={semester.id} value={semester.id}>
                        {semester.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={newSyllabus.year || new Date().getFullYear()}
                    onChange={(e) => {
                      setNewSyllabus({
                        ...newSyllabus,
                        year: e.target.value
                      });
                    }}
                  >
                    {Array.from({length: 5}, (_, i) => {
                      const year = new Date().getFullYear() - i;
                      return (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Syllabus File (PDF) <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                  <div className="space-y-1 text-center">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      stroke="currentColor"
                      fill="none"
                      viewBox="0 0 48 48"
                      aria-hidden="true"
                    >
                      <path
                        d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <div className="flex text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                      >
                        <span>Upload a file</span>
                        <input
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setNewSyllabus({...newSyllabus, file: e.target.files[0]});
                            }
                          }}
                          required
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PDF up to 10MB</p>
                    {newSyllabus.file && (
                      <p className="text-sm text-green-600 mt-1">
                        {newSyllabus.file.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 border border-transparent rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  disabled={uploading || !newSyllabus.file}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Syllabus;
