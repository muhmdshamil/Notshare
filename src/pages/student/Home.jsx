import { Link } from 'react-router-dom';
import { FiBook, FiCalendar, FiClock, FiAward } from 'react-icons/fi';

export default function StudentHome() {
  // Placeholder data - replace with actual data from your API
  const stats = [
    { name: 'Enrolled Courses', value: '5', icon: FiBook },
    { name: 'Upcoming Classes', value: '2', icon: FiCalendar },
    { name: 'Study Hours', value: '24h 30m', icon: FiClock },
    { name: 'Achievements', value: '3', icon: FiAward },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="px-4 py-5 bg-white rounded-lg shadow sm:p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0 p-3 rounded-md bg-indigo-500 bg-opacity-10">
                <stat.icon className="w-6 h-6 text-indigo-600" aria-hidden="true" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                <dd className="flex items-baseline">
                  <div className="text-2xl font-semibold text-gray-900">{stat.value}</div>
                </dd>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/courses"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
          >
            <div className="flex-shrink-0">
              <FiBook className="h-10 w-10 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">My Courses</p>
              <p className="truncate text-sm text-gray-500">View and manage your courses</p>
            </div>
          </Link>
          <Link
            to="/tutorials"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
          >
            <div className="flex-shrink-0">
              <FiCalendar className="h-10 w-10 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">Tutorials</p>
              <p className="truncate text-sm text-gray-500">Watch learning materials</p>
            </div>
          </Link>
          <Link
            to="/questions"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
          >
            <div className="flex-shrink-0">
              <FiAward className="h-10 w-10 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">Question Papers</p>
              <p className="truncate text-sm text-gray-500">Practice previous exams</p>
            </div>
          </Link>
          <Link
            to="/profile"
            className="relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:border-gray-400"
          >
            <div className="flex-shrink-0">
              <FiAward className="h-10 w-10 text-indigo-600" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="absolute inset-0" aria-hidden="true" />
              <p className="text-sm font-medium text-gray-900">My Profile</p>
              <p className="truncate text-sm text-gray-500">Update your information</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
