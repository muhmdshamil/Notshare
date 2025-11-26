import { useEffect, useState } from 'react';
import { FiBook, FiUsers, FiFileText, FiUpload, FiCalendar } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function TeacherHome() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    assignments: 0,
    materials: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch dashboard statistics
        const [statsRes, activityRes] = await Promise.all([
          api.get('/teacher/dashboard/stats'),
          api.get('/teacher/activity')
        ]);
        
        setStats({
          courses: statsRes.courses || 0,
          students: statsRes.students || 0,
          assignments: statsRes.assignments || 0,
          materials: statsRes.materials || 0
        });
        
        setRecentActivity(activityRes || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ icon: Icon, title, value, color = 'indigo' }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 rounded-md p-3 bg-${color}-100`}>
            <Icon className={`h-6 w-6 text-${color}-600`} />
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="flex items-baseline">
                <div className="text-2xl font-semibold text-gray-900">
                  {loading ? '...' : value}
                </div>
              </dd>
            </dl>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 px-5 py-3">
        <div className="text-sm">
          <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
            View all
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your teaching activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          icon={FiBook} 
          title="Total Courses" 
          value={stats.courses} 
          color="indigo" 
        />
        <StatCard 
          icon={FiUsers} 
          title="Students" 
          value={stats.students} 
          color="green" 
        />
        <StatCard 
          icon={FiFileText} 
          title="Assignments" 
          value={stats.assignments} 
          color="yellow" 
        />
        <StatCard 
          icon={FiUpload} 
          title="Materials" 
          value={stats.materials} 
          color="purple" 
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Recent Activity
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            Your recent teaching activities and updates
          </p>
        </div>
        <div className="border-t border-gray-200">
          {loading ? (
            <div className="p-6 text-center text-gray-500">
              Loading activities...
            </div>
          ) : recentActivity.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {recentActivity.map((activity) => (
                <li key={activity.id} className="px-4 py-4 sm:px-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                        {activity.type === 'assignment' ? (
                          <FiFileText className="h-4 w-4 text-indigo-600" />
                        ) : activity.type === 'material' ? (
                          <FiUpload className="h-4 w-4 text-indigo-600" />
                        ) : (
                          <FiCalendar className="h-4 w-4 text-indigo-600" />
                        )}
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-sm text-gray-500">{activity.description}</p>
                    </div>
                    <div className="ml-auto text-sm text-gray-500">
                      {new Date(activity.date).toLocaleDateString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6 text-center text-gray-500">
              No recent activities found
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Quick Actions
          </h3>
        </div>
        <div className="border-t border-gray-200 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <a
              href="/teacher/upload"
              className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-indigo-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                  <FiUpload className="h-5 w-5 text-indigo-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="absolute inset-0" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-900">Upload Material</p>
                <p className="text-sm text-gray-500 truncate">Share study materials with students</p>
              </div>
            </a>

            <a
              href="/teacher/assignments"
              className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-indigo-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <FiFileText className="h-5 w-5 text-green-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="absolute inset-0" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-900">Create Assignment</p>
                <p className="text-sm text-gray-500 truncate">Set up a new assignment</p>
              </div>
            </a>

            <a
              href="/teacher/students"
              className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-indigo-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <FiUsers className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="absolute inset-0" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-900">View Students</p>
                <p className="text-sm text-gray-500 truncate">Manage your students</p>
              </div>
            </a>

            <a
              href="/teacher/courses"
              className="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-indigo-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
              <div className="flex-shrink-0">
                <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <FiBook className="h-5 w-5 text-purple-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="absolute inset-0" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-900">My Courses</p>
                <p className="text-sm text-gray-500 truncate">View and manage your courses</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
