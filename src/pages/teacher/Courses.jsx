import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiSearch, FiFilter, FiBookOpen } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function TeacherCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    semester: ''
  });
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  
  // Create Course modal state
  const [showCreate, setShowCreate] = useState(false);
  const [createData, setCreateData] = useState({
    name: '',
    code: '',
    departmentId: '',
    semesterId: '',
    videoUrl: ''
  });
  const [createSemesters, setCreateSemesters] = useState([]);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [depts, crs] = await Promise.all([
          api.getDepartments(),
          api.getTeacherCourses()
        ]);
        setDepartments(depts || []);
        setCourses(crs || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Load semesters when department filter changes
  useEffect(() => {
    const loadSemesters = async () => {
      try {
        if (filters.department) {
          const sems = await api.getSemesters(filters.department);
          setSemesters(Array.isArray(sems) ? sems : []);
        } else {
          setSemesters([]);
        }
      } catch (err) {
        console.error('Error loading semesters:', err);
        setSemesters([]);
      }
    };
    loadSemesters();
  }, [filters.department]);

  // Load semesters for Create modal when department changes
  useEffect(() => {
    const loadCreateSemesters = async () => {
      try {
        if (createData.departmentId) {
          const sems = await api.getSemesters(createData.departmentId);
          setCreateSemesters(Array.isArray(sems) ? sems : []);
        } else {
          setCreateSemesters([]);
        }
      } catch (err) {
        console.error('Error loading create semesters:', err);
        setCreateSemesters([]);
      }
    };
    loadCreateSemesters();
  }, [createData.departmentId]);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         course.code.toLowerCase().includes(searchQuery.toLowerCase());
    const deptFilter = filters.department ? Number(filters.department) : null;
    const semFilter = filters.semester ? Number(filters.semester) : null;
    const matchesDept = !deptFilter || course.departmentId === deptFilter;
    const matchesSem = !semFilter || course.semesterId === semFilter;
    
    return matchesSearch && matchesDept && matchesSem;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <FiPlus className="w-5 h-5 mr-2" />
          Add Course
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-4 space-y-4">
        <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:space-x-4">
          <div className="flex-1">
            <label htmlFor="search" className="sr-only">Search courses</label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                name="search"
                id="search"
                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <FiFilter className="h-5 w-5 text-gray-400" />
            <select
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={filters.department}
              onChange={(e) => setFilters({...filters, department: e.target.value})}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            <select
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={filters.semester}
              onChange={(e) => setFilters({...filters, semester: e.target.value})}
            >
              <option value="">All Semesters</option>
              {semesters.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <div key={course.id} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                    <FiBookOpen className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">{course.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">{course.code}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{course.department?.name || 'N/A'}</span>
                    <span>Semester {course.semester?.name || 'N/A'}</span>
                  </div>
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
                  <div className="mt-4">
                    <Link
                      to={`/teacher/courses/${course.id}`}
                      className="text-indigo-600 hover:text-indigo-900 font-medium"
                    >
                      View details →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white shadow rounded-lg">
          <FiBookOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No courses</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new course.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <FiPlus className="-ml-1 mr-2 h-5 w-5" />
              New Course
            </button>
          </div>
        </div>
      )}

      {/* Create Course Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create Course</h3>
              <button onClick={() => setShowCreate(false)} className="text-gray-500 hover:text-gray-700">✕</button>
            </div>
            {createError && (
              <div className="mb-3 text-sm text-red-600">{createError}</div>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setCreateLoading(true);
                setCreateError('');
                try {
                  if (!createData.name || !createData.code || !createData.departmentId || !createData.semesterId) {
                    throw new Error('Please fill all fields');
                  }
                  const created = await api.createCourse({
                    name: createData.name,
                    code: createData.code,
                    departmentId: createData.departmentId,
                    semesterId: createData.semesterId,
                    ...(createData.videoUrl ? { videoUrl: createData.videoUrl } : {}),
                  });
                  setCourses(prev => [created, ...prev]);
                  setShowCreate(false);
                  setCreateData({ name: '', code: '', departmentId: '', semesterId: '', videoUrl: '' });
                } catch (err) {
                  const msg = err?.response?.message || err?.response?.error || err.message || 'Failed to create course';
                  setCreateError(msg);
                } finally {
                  setCreateLoading(false);
                }
              }}
              className="grid gap-3"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={createData.name}
                  onChange={(e) => setCreateData({ ...createData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Code</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-md"
                  value={createData.code}
                  onChange={(e) => setCreateData({ ...createData, code: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">YouTube Video URL (optional)</label>
                <input
                  type="url"
                  placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 border rounded-md"
                  value={createData.videoUrl}
                  onChange={(e) => setCreateData({ ...createData, videoUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={createData.departmentId}
                  onChange={(e) => setCreateData({ ...createData, departmentId: e.target.value, semesterId: '' })}
                  required
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                <select
                  className="w-full px-3 py-2 border rounded-md"
                  value={createData.semesterId}
                  onChange={(e) => setCreateData({ ...createData, semesterId: e.target.value })}
                  required
                  disabled={!createData.departmentId}
                >
                  <option value="">Select Semester</option>
                  {createSemesters.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-md border">Cancel</button>
                <button type="submit" disabled={createLoading} className="px-4 py-2 rounded-md bg-indigo-600 text-white disabled:opacity-60">
                  {createLoading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
