import { useState, useEffect } from 'react';
import { FiSearch, FiDownload, FiFilter, FiX } from 'react-icons/fi';
import { api, getFileUrl } from '../../lib/api';
import { toast } from 'react-hot-toast';

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    semester: '',
    year: ''
  });
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [years] = useState(Array.from({length: 5}, (_, i) => new Date().getFullYear() - i));

  // Fetch departments
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const depts = await api.getDepartments();
        setDepartments(depts || []);
      } catch (error) {
        toast.error('Failed to load departments');
        console.error('Error fetching departments:', error);
      }
    };
    fetchInitialData();
  }, []);

  // Fetch semesters when department changes
  useEffect(() => {
    const fetchSemesters = async () => {
      try {
        if (!filters.department) { setSemesters([]); return; }
        const sems = await api.getSemesters(filters.department);
        if (Array.isArray(sems) && sems.length > 0) {
          setSemesters(sems);
        } else {
          setSemesters(['1','2','3','4','5','6'].map(s => ({ id: s, name: s })));
        }
      } catch (error) {
        setSemesters([]);
      }
    };
    fetchSemesters();
  }, [filters.department]);

  // Fetch notes based on filters
  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true);
      try {
        const data = await api.getNotes({
          q: searchQuery || undefined,
          departmentId: filters.department || undefined,
          semesterId: filters.semester || undefined,
          year: filters.year || undefined,
        });
        setNotes(data || []);
      } catch (error) {
        toast.error('Failed to load notes. Please try again.');
        setNotes([]);
        console.error('Error fetching notes:', error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchNotes();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filters]);

  const handleDownload = async (fileUrl, fileName) => {
    try {
      // In a real app, you would handle the file download here
      // For now, we'll just open it in a new tab
      window.open(fileUrl, '_blank');
      toast.success('Starting download...');
    } catch (error) {
      toast.error('Failed to download file');
      console.error(error);
    }
  };

  const clearFilters = () => {
    setFilters({ department: '', semester: '', year: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">Study Materials</h2>
        <div className="flex space-x-2">
          <div className="relative flex-1 md:max-w-xs">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <FiSearch className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full py-2 pl-10 pr-3 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <FiFilter className="w-5 h-5 mr-1" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="p-4 bg-white rounded-lg shadow">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                Department
              </label>
              <select
                id="department"
                className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={filters.department}
                onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              >
                <option value="">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="semester" className="block text-sm font-medium text-gray-700">
                Semester
              </label>
              <select
                id="semester"
                className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={filters.semester}
                onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
              >
                <option value="">All Semesters</option>
                {semesters.map((sem) => (
                  <option key={sem.id} value={sem.id}>
                    {sem.name} (Y{sem.year})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="year" className="block text-sm font-medium text-gray-700">
                Year
              </label>
              <select
                id="year"
                className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={filters.year}
                onChange={(e) => setFilters({ ...filters, year: e.target.value })}
              >
                <option value="">All Years</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <FiX className="w-5 h-5 mr-1" />
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      ) : notes.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900">No notes found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div key={note.id} className="flex flex-col overflow-hidden bg-white rounded-lg shadow">
              {/* PDF thumbnail preview */}
              <div className="relative w-full pb-[56.25%] bg-gray-100">
                <object
                  data={`${getFileUrl(note.file_url)}#page=1&view=FitH`}
                  type="application/pdf"
                  className="absolute inset-0 w-full h-full"
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <svg className="w-10 h-10 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm3 1a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                    </svg>
                  </div>
                </object>
              </div>
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex px-2.5 py-0.5 text-xs font-semibold leading-5 text-indigo-800 bg-indigo-100 rounded-full">
                    {note.department_name}
                  </span>
                  <span className="text-sm text-gray-500">
                    {note.semester_name} • Y{note.year}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-medium text-gray-900">{note.title}</h3>
                <p className="mt-2 text-sm text-gray-500 line-clamp-3">
                  {note.description || 'No description available.'}
                </p>
              </div>
              <div className="p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">
                    By {note.teacher_name}
                  </span>
                  <button
                    onClick={() => handleDownload(note.file_url, note.title)}
                    className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <FiDownload className="w-4 h-4 mr-1" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
