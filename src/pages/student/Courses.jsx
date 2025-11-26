import { useEffect, useState } from 'react';
import { FiBook, FiSearch } from 'react-icons/fi';
import { api } from '../../lib/api';
import { useDebounce } from '../../lib/hooks';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [filters, setFilters] = useState({ department: '', semester: '' });
  const q = useDebounce(searchQuery, 300);

  useEffect(() => {
    const loadDeps = async () => {
      try {
        const depts = await api.getDepartments();
        setDepartments(depts || []);
      } catch (_) {}
    };
    loadDeps();
  }, []);

  useEffect(() => {
    const loadSems = async () => {
      try {
        if (filters.department) {
          const sems = await api.getSemesters(filters.department);
          setSemesters(Array.isArray(sems) ? sems : []);
        } else {
          setSemesters([]);
        }
      } catch (_) {
        setSemesters([]);
      }
    };
    loadSems();
  }, [filters.department]);

  useEffect(() => {
    const loadCourses = async () => {
      setLoading(true);
      try {
        const params = {
          ...(filters.department ? { departmentId: filters.department } : {}),
          ...(filters.semester ? { semesterId: filters.semester } : {}),
          ...(q ? { q } : {}),
        };
        const data = await api.getCourses(params);
        setCourses(Array.isArray(data) ? data : []);
      } catch (_) {
        setCourses([]);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, [filters.department, filters.semester, q]);

  const filtered = courses;

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative w-full md:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <select
            className="block w-full md:w-52 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            value={filters.department}
            onChange={(e) => setFilters({ department: e.target.value, semester: '' })}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <select
            className="block w-full md:w-40 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            value={filters.semester}
            onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
            disabled={!filters.department}
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FiBook className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
          <p className="mt-1 text-sm text-gray-500">Your enrolled courses will appear here once available.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <div key={course.id} className="bg-white shadow rounded-lg overflow-hidden">
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{course.name}</h3>
                <div className="mt-1 text-sm text-gray-500">{course.code}</div>
                <div className="mt-2 text-xs text-gray-500">
                  {course.department?.name} • Sem {course.semester?.name}
                </div>
                {course.teacher?.name && (
                  <div className="mt-1 text-xs text-gray-500">By {course.teacher.name}</div>
                )}
                {course.videoUrl && (
                  <div className="mt-3">
                    <a
                      href={course.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      Watch video →
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
