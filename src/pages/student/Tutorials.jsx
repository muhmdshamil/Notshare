import { useEffect, useState } from 'react';
import { FiPlay, FiSearch, FiVideo } from 'react-icons/fi';
import { api, get } from '../../lib/api';

function getYouTubeThumbnail(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '');
    let id = '';
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
      else if (u.pathname.startsWith('/shorts/')) id = u.pathname.split('/')[2] || '';
    } else if (host === 'youtu.be') {
      id = u.pathname.split('/')[1] || '';
    }
    if (!id) return '';
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  } catch {
    return '';
  }
}

export default function Tutorials() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [filters, setFilters] = useState({ departmentId: '', semesterId: '', searchQuery: '' });

  useEffect(() => {
    const init = async () => {
      try {
        const depts = await api.getDepartments();
        setDepartments(Array.isArray(depts) ? depts : []);
      } catch (e) {
        setDepartments([]);
      }
    };
    init();
  }, []);

  useEffect(() => {
    const loadSemesters = async () => {
      try {
        if (filters.departmentId) {
          const res = await api.getSemesters(filters.departmentId);
          setSemesters(Array.isArray(res) ? res : []);
        } else {
          setSemesters([]);
        }
      } catch (e) {
        setSemesters([]);
      }
    };
    loadSemesters();
  }, [filters.departmentId]);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.departmentId) params.append('departmentId', filters.departmentId);
        if (filters.semesterId) params.append('semesterId', filters.semesterId);
        const url = `/practice-videos${params.toString() ? `?${params.toString()}` : ''}`;
        const data = await get(url);
        let arr = Array.isArray(data) ? data : [];
        if (filters.searchQuery) {
          const q = filters.searchQuery.toLowerCase();
          arr = arr.filter(v => (v.title || '').toLowerCase().includes(q) || (v.subject || '').toLowerCase().includes(q));
        }
        setVideos(arr);
        setError('');
      } catch (e) {
        console.error(e);
        setError('Failed to load tutorials');
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };
    const t = setTimeout(fetchVideos, 200);
    return () => clearTimeout(t);
  }, [filters]);

  const formatDuration = (seconds) => {
    const s = Number(seconds) || 0;
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <h2 className="text-2xl font-bold text-gray-900">Tutorials</h2>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 gap-x-4">
            <div className="sm:col-span-2">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiSearch className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="searchQuery"
                  placeholder="Search tutorials..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <select
                name="departmentId"
                value={filters.departmentId}
                onChange={(e) => setFilters(prev => ({ ...prev, departmentId: e.target.value, semesterId: '' }))}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <div>
              <select
                name="semesterId"
                value={filters.semesterId}
                onChange={(e) => setFilters(prev => ({ ...prev, semesterId: e.target.value }))}
                disabled={!filters.departmentId}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md disabled:bg-gray-50 disabled:text-gray-500"
              >
                <option value="">All Semesters</option>
                {semesters.map(sem => (
                  <option key={sem.id} value={sem.id}>{sem.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : error ? (
        <div className="text-center py-10">
          <p className="text-red-500">{error}</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 bg-white shadow rounded-lg">
          <FiVideo className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No tutorials found</h3>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const thumb = getYouTubeThumbnail(video.videoUrl) || video.thumbnailUrl;
            return (
              <div key={video.id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="relative pb-[56.25%] bg-black">
                  {thumb ? (
                    <img src={thumb} alt={video.title} className="absolute h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-black">
                      <FiVideo className="h-12 w-12 text-white" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <a
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center w-16 h-16 rounded-full bg-white/70 text-red-600 hover:bg-white transition-all duration-200 transform hover:scale-110"
                    >
                      <FiPlay className="h-8 w-8 ml-1" />
                    </a>
                  </div>
                  {video.duration && (
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                      {formatDuration(video.duration)}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-medium text-gray-900 line-clamp-2 h-14">{video.title}</h3>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <span>{video.subject}</span>
                    <span className="mx-2">•</span>
                    <span>{video.department?.name}</span>
                  </div>
                  <div className="mt-2 text-sm text-gray-500">Sem {video.semester?.name}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
