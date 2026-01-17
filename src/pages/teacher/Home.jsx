import { useEffect, useState } from 'react';
import { FiBook, FiUsers, FiFileText, FiUpload, FiCalendar } from 'react-icons/fi';
import { api } from '../../lib/api';

export default function TeacherHome() {
  const [stats, setStats] = useState({
    courses: 0,
    students: 0,
    assignments: 0,
    notes: 0,
    questionPapers: 0,
    videos: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const statsRes = await api.getTeacherStats();
        
        setStats({
          courses: statsRes.myCourses || 0,
          students: statsRes.totalStudents || 0,
          assignments: statsRes.myAssignments || 0,
          notes: statsRes.myNotes || 0,
          questionPapers: statsRes.myQuestionPapers || 0,
          videos: statsRes.myPracticeVideos || 0
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const StatCard = ({ icon: Icon, title, value, color = 'indigo', link = '#' }) => (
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
          <a href={link} className="font-medium text-indigo-600 hover:text-indigo-500">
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
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard 
          icon={FiBook} 
          title="Total Courses" 
          value={stats.courses} 
          color="indigo"
          link="/teacher/courses" 
        />
        <StatCard 
          icon={FiUsers} 
          title="Students" 
          value={stats.students} 
          color="green" 
          link="/teacher/students"
        />
        <StatCard 
          icon={FiFileText} 
          title="Assignments" 
          value={stats.assignments} 
          color="yellow" 
          link="/teacher/assignments"
        />
        <StatCard 
          icon={FiFileText} 
          title="My Notes" 
          value={stats.notes} 
          color="blue" 
          link="/teacher/notes"
        />
        <StatCard 
          icon={FiFileText} 
          title="Question Papers" 
          value={stats.questionPapers} 
          color="orange" 
          link="/teacher/question-papers"
        />
        <StatCard 
          icon={FiUpload} 
          title="Practice Videos" 
          value={stats.videos} 
          color="purple" 
          link="/teacher/practice-videos"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Quick Actions
          </h3>
        </div>
        <div className="p-6">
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
                <p className="text-sm text-gray-500 truncate">Share study materials</p>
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
                <p className="text-sm font-medium text-gray-900">Manage Assignments</p>
                <p className="text-sm text-gray-500 truncate">View and create assignments</p>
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
                <p className="text-sm text-gray-500 truncate">Manage your courses</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
