import { useState, useEffect } from 'react';
import { FiSearch, FiDownload, FiFilter, FiX, FiFileText } from 'react-icons/fi';
import { api, getFileUrl } from '../../lib/api';
import { toast } from 'react-hot-toast';

export default function Questions() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    semester: '',
    year: '',
    examType: ''
  });
  const [departments, setDepartments] = useState([]);
  const [semesters] = useState(['1','2','3','4','5','6']);
  const [showFilters, setShowFilters] = useState(false);
  const [years] = useState(Array.from({length: 10}, (_, i) => new Date().getFullYear() - i));
  const formatBatch = (startYear) => `${startYear}-${(startYear + 3).toString().slice(2)}`;
  const examTypes = ['mid', 'final'];

  // Fetch departments and semesters
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [depts] = await Promise.all([
          api.getDepartments(),
        ]);
        setDepartments(depts);
        // semesters are fixed 1..6
      } catch (error) {
        toast.error('Failed to load initial data');
        console.error(error);
      }
    };
    fetchInitialData();
  }, []);

  // Fetch question papers based on filters
  useEffect(() => {
    const fetchQuestionPapers = async () => {
      setLoading(true);
      try {
        const params = {
          searchQuery: searchQuery || undefined,
          departmentId: filters.department || undefined,
          semesterId: filters.semester || undefined,
          year: filters.year || undefined,
        };
        const data = await api.getPublicQuestionPapers(params);
        setPapers(data.map(p => ({
          id: p.id,
          title: p.title,
          description: p.description,
          file_url: p.fileUrl,
          type: p.examType,
          year: p.year,
          department_name: p.department?.name,
          semester_name: p.semester?.name,
          uploaded_by: 'Teacher',
        })));
      } catch (error) {
        toast.error('Failed to load question papers');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchQuestionPapers();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filters]);

  const handleDownload = async (fileUrl, fileName) => {
    try {
      // In a real app, you would handle the file download here
      window.open(getFileUrl(fileUrl), '_blank');
      toast.success('Starting download...');
    } catch (error) {
      toast.error('Failed to download file');
      console.error(error);
    }
  };

  const clearFilters = () => {
    setFilters({ department: '', semester: '', year: '', examType: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">Previous Question Papers</h2>
        <div className="flex space-x-2">
          <div className="relative flex-1 md:max-w-xs">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <FiSearch className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full py-2 pl-10 pr-3 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Search question papers..."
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
                {semesters.map((s) => (
                  <option key={s} value={s}>{s}</option>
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
                    {formatBatch(year)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="examType" className="block text-sm font-medium text-gray-700">
                Exam Type
              </label>
              <select
                id="examType"
                className="block w-full px-3 py-2 mt-1 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={filters.examType}
                onChange={(e) => setFilters({ ...filters, examType: e.target.value })}
              >
                <option value="">All Types</option>
                {examTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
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

      {/* Question Papers List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
      ) : papers.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-lg shadow">
          <FiFileText className="w-12 h-12 mx-auto text-gray-400" />
          <h3 className="mt-2 text-lg font-medium text-gray-900">No question papers found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {papers.map((paper) => (
            <div key={paper.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="relative w-full pb-[140%] bg-gray-100">
                <object
                  data={`${getFileUrl(paper.file_url)}#page=1&view=FitH`}
                  type="application/pdf"
                  className="absolute inset-0 w-full h-full"
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                    <FiFileText className="h-10 w-10 text-indigo-600" />
                  </div>
                </object>
                <div className="absolute top-2 right-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                    {paper.type}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{paper.title}</h3>
                <div className="mt-1 text-xs text-gray-600 line-clamp-2">{paper.description}</div>
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span>{paper.department_name}</span>
                  <span>{paper.semester_name}</span>
                  <span>{paper.year}</span>
                </div>
                <div className="mt-3 flex justify-between items-center">
                  <span className="text-xs text-gray-400">Uploaded by {paper.uploaded_by}</span>
                  <button
                    onClick={() => handleDownload(paper.file_url, paper.title)}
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
