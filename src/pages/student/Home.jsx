import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBook, FiFileText, FiDownload, FiPlay, FiClock, FiUser, FiInfo } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function StudentHome() {
  const [stats, setStats] = useState({
    courses: 0,
    assignments: 0,
    pendingAssignments: 0,
    notes: 0,
    questionPapers: 0,
    videos: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await api.getStudentStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch student stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { name: 'My Courses', value: stats.courses, icon: FiBook, color: 'indigo', link: '/courses' },
    { name: 'Assignments', value: stats.assignments, icon: FiFileText, color: 'blue', link: '/assignments' },
    { name: 'Pending', value: stats.pendingAssignments, icon: FiClock, color: 'orange', link: '/assignments' },
    { name: 'Study Notes', value: stats.notes, icon: FiBook, color: 'green', link: '/notes' },
    { name: 'Question Papers', value: stats.questionPapers, icon: FiDownload, color: 'purple', link: '/questions' },
    { name: 'Tutorials', value: stats.videos, icon: FiPlay, color: 'red', link: '/tutorials' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <div className="text-sm text-gray-500">
          Welcome back! Here's your academic overview.
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Link 
            key={stat.name} 
            to={stat.link}
            className="block px-4 py-5 bg-white rounded-lg shadow hover:shadow-md transition-shadow sm:p-6 group"
          >
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-md bg-${stat.color}-500 bg-opacity-10 group-hover:bg-opacity-20 transition-all`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600`} aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate group-hover:text-gray-700">{stat.name}</dt>
                <dd className="flex items-baseline">
                  <div className="text-2xl font-semibold text-gray-900">
                    {loading ? (
                      <div className="h-8 w-12 bg-gray-100 animate-pulse rounded" />
                    ) : (
                      stat.value
                    )}
                  </div>
                </dd>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <FiInfo className="mr-2 text-indigo-500" />
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/courses"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-indigo-400 transition-colors"
          >
            <div className="flex-shrink-0">
              <FiBook className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">Browse Courses</p>
              <p className="truncate text-xs text-gray-500">Access your subjects</p>
            </div>
          </Link>
          <Link
            to="/assignments"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-blue-400 transition-colors"
          >
            <div className="flex-shrink-0">
              <FiFileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">Assignments</p>
              <p className="truncate text-xs text-gray-500">Check due dates</p>
            </div>
          </Link>
          <Link
            to="/questions"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-purple-400 transition-colors"
          >
            <div className="flex-shrink-0">
              <FiDownload className="h-8 w-8 text-purple-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">Exam Library</p>
              <p className="truncate text-xs text-gray-500">Practice past papers</p>
            </div>
          </Link>
          <Link
            to="/profile"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400 transition-colors"
          >
            <div className="flex-shrink-0">
              <FiUser className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">My Profile</p>
              <p className="truncate text-xs text-gray-500">View your settings</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
