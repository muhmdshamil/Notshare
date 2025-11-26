import { useState, useEffect } from 'react';
import { FiFileText, FiUpload, FiTrash2, FiDownload, FiSearch, FiFilter } from 'react-icons/fi';
import { api, getFileUrl } from '../../lib/api';

export default function QuestionPapers() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [filterSemesters, setFilterSemesters] = useState([]);
  const [formSemesters, setFormSemesters] = useState([]);
  const [filters, setFilters] = useState({
    departmentId: '',
    semesterId: '',
    year: '',
    searchQuery: ''
  });
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const formatBatch = (startYear) => {
    const end = startYear + 3;
    const endShort = end.toString().slice(2);
    return `${startYear}-${endShort}`;
  };
  const [newPaper, setNewPaper] = useState({
    title: '',
    description: '',
    subject: '',
    departmentId: '',
    semesterId: '',
    year: '',
    examType: 'mid', // mid or final
    file: null
  });

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [depts, papersRes] = await Promise.all([
          api.getDepartments(),
          api.getQuestionPapers(filters)
        ]);
        
        setDepartments(depts || []);
        setPapers(papersRes || []);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load question papers');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'departmentId' && { semesterId: '' }) // Reset semester when department changes
    }));
  };

  const handleFileChange = (e) => {
    setNewPaper(prev => ({
      ...prev,
      file: e.target.files[0]
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPaper(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Load semesters for filters when department changes
  useEffect(() => {
    async function loadFilterSemesters() {
      if (!filters.departmentId) { setFilterSemesters([]); return; }
      try {
        const sems = await api.getSemesters(filters.departmentId);
        if (Array.isArray(sems) && sems.length > 0) {
          setFilterSemesters(sems);
        } else {
          setFilterSemesters(['1','2','3','4','5','6'].map(s => ({ id: s, name: s })));
        }
      } catch (_) { setFilterSemesters([]); }
    }
    loadFilterSemesters();
  }, [filters.departmentId]);

  // Load semesters for upload form when department changes
  useEffect(() => {
    async function loadFormSemesters() {
      if (!newPaper.departmentId) { setFormSemesters([]); return; }
      try {
        const sems = await api.getSemesters(newPaper.departmentId);
        if (Array.isArray(sems) && sems.length > 0) {
          setFormSemesters(sems);
        } else {
          setFormSemesters(['1','2','3','4','5','6'].map(s => ({ id: s, name: s })));
        }
      } catch (_) { setFormSemesters([]); }
    }
    loadFormSemesters();
  }, [newPaper.departmentId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    // Validate required fields to match backend expectations
    if (!newPaper.title || !newPaper.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!newPaper.subject || !newPaper.subject.trim()) {
      setError('Subject is required');
      return;
    }
    if (!newPaper.departmentId) {
      setError('Department is required');
      return;
    }
    if (!newPaper.semesterId) {
      setError('Semester is required');
      return;
    }
    if (!newPaper.year) {
      setError('Year is required');
      return;
    }
    if (!newPaper.examType) {
      setError('Exam type is required');
      return;
    }
    if (!newPaper.file) {
      setError('Please select a file to upload');
      return;
    }

    const formData = new FormData();
    formData.append('file', newPaper.file);
    formData.append('title', newPaper.title);
    formData.append('description', newPaper.description);
    formData.append('subject', newPaper.subject);
    formData.append('departmentId', newPaper.departmentId);
    formData.append('semesterId', newPaper.semesterId);
    formData.append('year', newPaper.year);
    formData.append('examType', newPaper.examType);

    try {
      setUploading(true);
      await api.uploadQuestionPaper(formData);
      
      // Refresh papers list
      const papersRes = await api.getQuestionPapers(filters);
      setPapers(papersRes || []);
      setShowUploadModal(false);
      setNewPaper({
        title: '',
        description: '',
        subject: '',
        departmentId: '',
        semesterId: '',
        year: '',
        examType: 'mid',
        file: null
      });
    } catch (err) {
      console.error('Error uploading paper:', err);
      setError(err.response?.data?.message || 'Failed to upload question paper');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (paperId) => {
    if (window.confirm('Are you sure you want to delete this question paper?')) {
      try {
        await api.deleteQuestionPaper(paperId);
        setPapers(prev => prev.filter(paper => paper.id !== paperId));
      } catch (err) {
        console.error('Error deleting paper:', err);
        setError('Failed to delete question paper');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Question Papers</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage previous year question papers
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <FiUpload className="-ml-1 mr-2 h-5 w-5" />
          Upload New Paper
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-5 gap-x-4">
            <div className="sm:col-span-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="searchQuery"
                  placeholder="Search papers..."
                  value={filters.searchQuery}
                  onChange={handleFilterChange}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>
            
            <div>
              <select
                name="departmentId"
                value={filters.departmentId}
                onChange={handleFilterChange}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                name="semesterId"
                value={filters.semesterId}
                onChange={handleFilterChange}
                disabled={!filters.departmentId}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md disabled:opacity-50"
              >
                <option value="">All Semesters</option>
                {filterSemesters.map(sem => (
                  <option key={sem.id} value={sem.id}>{sem.name}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                name="year"
                value={filters.year}
                onChange={handleFilterChange}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">All Years</option>
                {Array.from({length: 10}, (_, i) => new Date().getFullYear() - i).map(year => (
                  <option key={year} value={year}>
                    {formatBatch(year)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Papers List */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : error ? (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FiAlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      ) : papers.length === 0 ? (
        <div className="text-center py-12 bg-white shadow rounded-lg">
          <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No question papers found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {Object.values(filters).some(Boolean) 
              ? 'Try adjusting your filters' 
              : 'Get started by uploading your first question paper'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {papers.map((paper) => (
            <div key={paper.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="relative w-full pb-[140%] bg-gray-100">
                <object
                  data={`${getFileUrl(paper.fileUrl)}#page=1&view=FitH`}
                  type="application/pdf"
                  className="absolute inset-0 w-full h-full"
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <FiFileText className="h-10 w-10 text-indigo-600" />
                  </div>
                </object>
                <div className="absolute top-2 right-2 flex space-x-2">
                  <a
                    href={getFileUrl(paper.fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 bg-white/90 backdrop-blur inline-flex items-center justify-center rounded-full hover:bg-white shadow"
                  >
                    <FiDownload className="h-5 w-5 text-gray-700" />
                  </a>
                  <button
                    onClick={() => handleDelete(paper.id)}
                    className="w-9 h-9 bg-white/90 backdrop-blur inline-flex items-center justify-center rounded-full hover:bg-white shadow"
                  >
                    <FiTrash2 className="h-5 w-5 text-red-500" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{paper.title}</h3>
                <div className="mt-1 text-xs text-gray-600 line-clamp-2">{paper.description}</div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span>Subject: {paper.subject}</span>
                  <span>Dept: {paper.department?.name}</span>
                  <span>Sem {paper.semester?.name}</span>
                  <span>{paper.examType === 'mid' ? 'Mid' : 'Final'} • {paper.year}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Upload New Question Paper
                  </h3>
                  <div className="mt-4">
                    <form className="space-y-4">
                      <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-6">
                        <div className="sm:col-span-6">
                          <label htmlFor="title" className="block text-sm font-medium text-gray-700 text-left">
                            Title <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="title"
                            id="title"
                            required
                            value={newPaper.title}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="subject" className="block text-sm font-medium text-gray-700 text-left">
                            Subject <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="subject"
                            id="subject"
                            required
                            value={newPaper.subject}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="year" className="block text-sm font-medium text-gray-700 text-left">
                            Year <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="year"
                            name="year"
                            required
                            value={newPaper.year}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select Year</option>
                            {Array.from({length: 10}, (_, i) => new Date().getFullYear() - i).map(year => (
                              <option key={year} value={year}>{formatBatch(year)}</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="examType" className="block text-sm font-medium text-gray-700 text-left">
                            Exam Type <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="examType"
                            name="examType"
                            required
                            value={newPaper.examType}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="mid">Mid Term</option>
                            <option value="final">Final</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="departmentId" className="block text-sm font-medium text-gray-700 text-left">
                            Department <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="departmentId"
                            name="departmentId"
                            required
                            value={newPaper.departmentId}
                            onChange={(e) => {
                              handleInputChange(e);
                              setNewPaper(prev => ({ ...prev, semesterId: '' }));
                            }}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select Department</option>
                            {departments.map(dept => (
                              <option key={dept.id} value={dept.id}>
                                {dept.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 text-left">
                            Semester <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="semesterId"
                            name="semesterId"
                            required
                            value={newPaper.semesterId}
                            onChange={handleInputChange}
                            disabled={!newPaper.departmentId}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:opacity-50"
                          >
                            <option value="">Select Semester</option>
                            {formSemesters.map(sem => (
                              <option key={sem.id} value={sem.id}>{sem.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-6">
                          <label htmlFor="file" className="block text-sm font-medium text-gray-700 text-left">
                            Question Paper (PDF) <span className="text-red-500">*</span>
                          </label>
                          <div className="mt-1 flex items-center">
                            <input
                              type="file"
                              id="file"
                              name="file"
                              required
                              onChange={handleFileChange}
                              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                          </div>
                        </div>

                        <div className="sm:col-span-6">
                          <label htmlFor="description" className="block text-sm font-medium text-gray-700 text-left">
                            Description
                          </label>
                          <textarea
                            id="description"
                            name="description"
                            rows={3}
                            value={newPaper.description}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            placeholder="Optional description or notes about this question paper"
                          />
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : 'Upload Paper'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Add missing FiAlertCircle component
function FiAlertCircle(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  );
}
