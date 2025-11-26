import { useState, useEffect } from 'react';
import { FiFileText, FiUpload, FiTrash2, FiDownload, FiSearch, FiFilter } from 'react-icons/fi';
import { api, get, del, getFileUrl } from '../../lib/api';

export default function TeacherNotes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [filters, setFilters] = useState({
    departmentId: '',
    semesterId: '',
    year: '',
    searchQuery: ''
  });
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    subject: '',
    departmentId: '',
    semesterId: '',
    year: '',
    file: null
  });

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Map UI filters to backend query params
        const queryParams = {
          departmentId: filters.departmentId,
          semesterId: filters.semesterId,
          year: filters.year,
          q: filters.searchQuery,
        };
        const [depts, sems, notesRes] = await Promise.all([
          api.getDepartments(),
          filters.departmentId ? api.getSemesters(filters.departmentId) : Promise.resolve([]),
          get('/notes', { params: queryParams })
        ]);
        
        setDepartments(depts || []);
        setSemesters(sems || []);
        // Normalize backend response to UI shape
        const normalized = Array.isArray(notesRes)
          ? notesRes.map(n => ({
              id: n.id,
              title: n.title,
              description: n.description,
              year: n.year ?? n.year,
              fileUrl: n.fileUrl ?? n.file_url,
              department: n.department || (n.department_name ? { id: n.department_id, name: n.department_name } : undefined),
              semester: n.semester || (n.semester_name ? { id: n.semester_id, name: n.semester_name } : undefined),
            }))
          : [];
        setNotes(normalized);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  // Load semesters whenever department filter changes
  useEffect(() => {
    const loadSemesters = async () => {
      if (!filters.departmentId) { setSemesters([]); return; }
      try {
        const sems = await api.getSemesters(filters.departmentId);
        setSemesters(sems || []);
      } catch (_e) {
        setSemesters([]);
      }
    };
    loadSemesters();
  }, [filters.departmentId]);

  // Load semesters for Upload Modal when department changes
  useEffect(() => {
    const loadSemestersForModal = async () => {
      if (!newNote.departmentId) { setSemesters([]); return; }
      try {
        const sems = await api.getSemesters(newNote.departmentId);
        setSemesters(sems || []);
      } catch (_e) {
        setSemesters([]);
      }
    };
    loadSemestersForModal();
  }, [newNote.departmentId]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'departmentId' && { semesterId: '' }) // Reset semester when department changes
    }));
  };

  const handleFileChange = (e) => {
    setNewNote(prev => ({
      ...prev,
      file: e.target.files[0]
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewNote(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!newNote.file) {
      setError('Please select a file to upload');
      return;
    }
    if (!newNote.description || newNote.description.trim().length === 0) {
      setError('Description is required');
      return;
    }

    const formData = new FormData();
    formData.append('file', newNote.file);
    formData.append('title', newNote.title);
    formData.append('description', newNote.description);
    formData.append('subject', newNote.subject);
    formData.append('departmentId', newNote.departmentId);
    formData.append('semesterId', newNote.semesterId);
    formData.append('year', newNote.year);

    try {
      setUploading(true);
      // 1) Upload file to get URL
      const uploaded = await api.uploadFile(newNote.file);
      const uploadedPath = typeof uploaded === 'string' ? uploaded : (uploaded?.url || uploaded?.path || uploaded?.fileUrl || '');
      if (!uploadedPath) {
        throw new Error('File upload failed');
      }
      // Ensure absolute URL to satisfy backend zod url() validation
      const fileUrl = uploadedPath.startsWith('http') ? uploadedPath : getFileUrl(uploadedPath);

      // 2) Create note using JSON payload expected by backend
      await api.createNote({
        title: newNote.title,
        description: newNote.description,
        fileUrl,
        year: Number(newNote.year),
        departmentId: Number(newNote.departmentId),
        semesterId: Number(newNote.semesterId),
      });
      
      // Refresh notes list
      const notesRes = await get('/notes', { params: {
        departmentId: filters.departmentId,
        semesterId: filters.semesterId,
        year: filters.year,
        q: filters.searchQuery,
      }});
      const normalized = Array.isArray(notesRes)
        ? notesRes.map(n => ({
            id: n.id,
            title: n.title,
            description: n.description,
            year: n.year ?? n.year,
            fileUrl: n.fileUrl ?? n.file_url,
            department: n.department || (n.department_name ? { id: n.department_id, name: n.department_name } : undefined),
            semester: n.semester || (n.semester_name ? { id: n.semester_id, name: n.semester_name } : undefined),
          }))
        : [];
      setNotes(normalized);
      setShowUploadModal(false);
      setNewNote({
        title: '',
        description: '',
        subject: '',
        departmentId: '',
        semesterId: '',
        year: '',
        file: null
      });
    } catch (err) {
      console.error('Error uploading note:', err);
      setError(err.response?.data?.message || 'Failed to upload note');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await del(`/notes/${noteId}`);
        setNotes(prev => prev.filter(note => note.id !== noteId));
      } catch (err) {
        console.error('Error deleting note:', err);
        setError('Failed to delete note');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Notes</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your teaching materials and notes
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <FiUpload className="-ml-1 mr-2 h-5 w-5" />
          Upload New Note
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
                  placeholder="Search notes..."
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
                {semesters.map(sem => (
                  <option key={sem.id} value={sem.id}>
                    {sem.name}
                  </option>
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
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Notes List */}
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
      ) : notes.length === 0 ? (
        <div className="text-center py-12 bg-white shadow rounded-lg">
          <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No notes found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {Object.values(filters).some(Boolean) 
              ? 'Try adjusting your filters' 
              : 'Get started by uploading your first note'}
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FiUpload className="-ml-1 mr-2 h-5 w-5" />
              Upload Note
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {notes.map((note) => (
              <li key={note.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <FiFileText className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-indigo-600 truncate">
                          {note.title}
                        </div>
                        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:mt-0.5">
                          <div className="flex items-center text-sm text-gray-500 mr-4">
                            <span className="font-medium">Subject:</span> {note.subject}
                          </div>
                          <div className="flex items-center text-sm text-gray-500 mr-4">
                            <span className="font-medium">Department:</span> {note.department?.name}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <span className="font-medium">Semester {note.semester?.name}, Year {note.year}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="ml-2 flex-shrink-0 flex space-x-2">
                      <a
                        href={note.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-8 h-8 bg-white inline-flex items-center justify-center text-gray-400 rounded-full hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <FiDownload className="h-5 w-5" />
                      </a>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="w-8 h-8 bg-white inline-flex items-center justify-center text-gray-400 rounded-full hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <FiTrash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  {note.description && (
                    <div className="mt-2 text-sm text-gray-600 line-clamp-2">
                      {note.description}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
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
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Upload New Note
                  </h3>
                  <div className="mt-4">
                    <form className="space-y-4">
                      <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700 text-left">
                          Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="title"
                          id="title"
                          required
                          value={newNote.title}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 text-left">
                          Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="subject"
                          id="subject"
                          required
                          value={newNote.subject}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="departmentId" className="block text-sm font-medium text-gray-700 text-left">
                            Department <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="departmentId"
                            name="departmentId"
                            required
                            value={newNote.departmentId}
                            onChange={(e) => {
                              handleInputChange(e);
                              setNewNote(prev => ({ ...prev, semesterId: '' }));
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

                        <div>
                          <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 text-left">
                            Semester <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="semesterId"
                            name="semesterId"
                            required
                            value={newNote.semesterId}
                            onChange={handleInputChange}
                            disabled={!newNote.departmentId}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:opacity-50"
                          >
                            <option value="">Select Semester</option>
                            {semesters.map(sem => (
                              <option key={sem.id} value={sem.id}>
                                {sem.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="year" className="block text-sm font-medium text-gray-700 text-left">
                            Year <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="year"
                            name="year"
                            required
                            value={newNote.year}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select Year</option>
                            {[1, 2, 3, 4].map(year => (
                              <option key={year} value={year}>
                                Year {year}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="file" className="block text-sm font-medium text-gray-700 text-left">
                            File (PDF) <span className="text-red-500">*</span>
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
                      </div>

                      <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700 text-left">
                          Description
                        </label>
                        <textarea
                          id="description"
                          name="description"
                          rows={3}
                          value={newNote.description}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          placeholder="Optional description or notes about this material"
                        />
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
                  {uploading ? 'Uploading...' : 'Upload Note'}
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
