import { useState, useEffect } from 'react';
import { FiBook, FiDownload, FiSearch, FiFilter, FiX } from 'react-icons/fi';
import { api, get, getFileUrl } from '../../lib/api';
import { toast } from 'react-hot-toast';

export default function Syllabus() {
  const [syllabus, setSyllabus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    semester: '',
    year: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [years] = useState(Array.from({length: 5}, (_, i) => new Date().getFullYear() - i));

  // Fetch departments on load
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const depts = await api.getDepartments();
        setDepartments(Array.isArray(depts) ? depts : []);
      } catch (error) {
        toast.error('Failed to load departments');
        console.error(error);
      }
    };
    fetchDepartments();
  }, []);

  // Fetch semesters when department changes
  useEffect(() => {
    const fetchSemesters = async () => {
      try {
        if (filters.department) {
          const sems = await api.getSemesters(filters.department);
          setSemesters(Array.isArray(sems) ? sems : []);
        } else {
          setSemesters([]);
        }
      } catch (error) {
        setSemesters([]);
        console.error(error);
      }
    };
    fetchSemesters();
  }, [filters.department]);

  // Fetch syllabus from backend
  useEffect(() => {
    const fetchSyllabus = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.department) params.append('department', filters.department);
        if (filters.semester) params.append('semester', filters.semester);
        if (filters.year) params.append('year', filters.year);

        const url = `/syllabus${params.toString() ? `?${params.toString()}` : ''}`;
        const data = await get(url);
        const list = Array.isArray(data) ? data : [];
        // Optional client-side search filtering (backend doesn't support q)
        const filtered = searchQuery
          ? list.filter(item =>
              (item.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
              (item.description || '').toLowerCase().includes(searchQuery.toLowerCase())
            )
          : list;
        setSyllabus(filtered);
      } catch (error) {
        toast.error('Failed to load syllabus');
        console.error(error);
        setSyllabus([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchSyllabus, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, filters]);

  const handleDownload = (fileUrl, fileName) => {
    // In a real app, you would handle the file download
    window.open(fileUrl, '_blank');
    toast.success('Starting download...');
  };

  const clearFilters = () => {
    setFilters({ department: '', semester: '', year: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">Syllabus</h2>
        <div className="flex space-x-2">
          <div className="relative flex-1 md:max-w-xs">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <FiSearch className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full py-2 pl-10 pr-3 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Search syllabus..."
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

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      ) : syllabus.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow">
          <FiBook className="w-12 h-12 mx-auto text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">No syllabus found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {syllabus.map((item) => (
            <div key={item.id} className="flex flex-col overflow-hidden bg-white rounded-lg shadow">
              {/* PDF thumbnail preview */}
              <div className="relative w-full pb-[56.25%] bg-gray-100">
                <object
                  data={`${getFileUrl(item.fileUrl)}#page=1&view=FitH`}
                  type="application/pdf"
                  className="absolute inset-0 w-full h-full"
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <FiBook className="w-10 h-10 text-gray-400" />
                  </div>
                </object>
              </div>
              <div className="flex-1 p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex px-2.5 py-0.5 text-xs font-semibold leading-5 text-indigo-800 bg-indigo-100 rounded-full">
                    {item.department?.name || 'Department'}
                  </span>
                  <span className="text-sm text-gray-500">
                    Sem {item.semester?.name || '-'} • Y{item.year}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-medium text-gray-900">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-500 line-clamp-3">
                  {item.description}
                </p>
              </div>
              <div className="p-4 bg-gray-50">
                <button
                  onClick={() => handleDownload(getFileUrl(item.fileUrl), item.title)}
                  className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <FiDownload className="w-4 h-4 mr-1" />
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
