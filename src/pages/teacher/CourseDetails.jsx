import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../../lib/api';

export default function CourseDetails() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getTeacherCourse(id);
        setCourse(data);
      } catch (e) {
        setError(e?.response?.message || e?.message || 'Failed to load course');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-red-600 mb-3">{error}</div>
        <Link to="/teacher/courses" className="text-indigo-600 hover:text-indigo-800">Back to Courses</Link>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{course.name}</h2>
          <p className="text-gray-600">{course.code}</p>
        </div>
        <Link to="/teacher/courses" className="text-indigo-600 hover:text-indigo-800">Back to Courses</Link>
      </div>

      <div className="bg-white shadow rounded-lg p-6 space-y-3">
        <div className="text-sm text-gray-700">Department: <span className="font-medium">{course.department?.name || 'N/A'}</span></div>
        <div className="text-sm text-gray-700">Semester: <span className="font-medium">{course.semester?.name || 'N/A'}</span></div>
        {course.videoUrl && (
          <div className="pt-2">
            <a href={course.videoUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 font-medium">
              Watch video →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
