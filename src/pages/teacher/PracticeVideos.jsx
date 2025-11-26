import { useState, useEffect } from 'react';
import { FiVideo, FiPlay, FiSearch, FiFilter, FiPlus, FiTrash2 } from 'react-icons/fi';
import { get, post, del } from '../../lib/api';

// Derive a YouTube thumbnail (hqdefault) from a video URL if possible
function getYouTubeThumbnail(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '');
    let id = '';

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      // watch?v=ID or shorts/ID
      if (u.pathname === '/watch') {
        id = u.searchParams.get('v') || '';
      } else if (u.pathname.startsWith('/shorts/')) {
        id = u.pathname.split('/')[2] || '';
      }
    } else if (host === 'youtu.be') {
      // youtu.be/ID
      id = u.pathname.split('/')[1] || '';
    }

    if (!id) return '';
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  } catch {
    return '';
  }
}

export default function PracticeVideos() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [departments, setDepartments] = useState([]);
  const [filterSemesters, setFilterSemesters] = useState([]);
  const [formSemesters, setFormSemesters] = useState([]);
  const [filters, setFilters] = useState({
    departmentId: '',
    semesterId: '',
    searchQuery: ''
  });
  const [uploading, setUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newVideo, setNewVideo] = useState({
    title: '',
    subject: '',
    departmentId: '',
    semesterId: '',
    videoUrl: '',
    duration: ''
  });

  // Clear form when modal is opened/closed
  useEffect(() => {
    if (showUploadModal) {
      setNewVideo({
        title: '',
        subject: '',
        departmentId: '',
        semesterId: '',
        videoUrl: '',
        duration: ''
      });
      setError('');
    }
  }, [showUploadModal]);

  // Fetch departments and semesters from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch departments
        console.log('Fetching departments...');
        const deptsResponse = await get('/departments').catch(err => {
          console.error('Error fetching departments:', err);
          return [];
        });
        const depts = Array.isArray(deptsResponse) ? deptsResponse : [];
        console.log('Departments:', depts);
        setDepartments(depts);
        
        // Try to fetch videos
        try {
          const params = new URLSearchParams();
          if (filters.departmentId) params.append('departmentId', filters.departmentId);
          if (filters.semesterId) params.append('semesterId', filters.semesterId);
          if (filters.searchQuery) params.append('search', filters.searchQuery);
          
          const queryString = params.toString();
          const url = `/teacher/practice-videos${queryString ? `?${queryString}` : ''}`;
          
          console.log('Fetching videos from:', url);
          const response = await get(url);
          setVideos(Array.isArray(response) ? response : []);
        } catch (videoErr) {
          console.error('Error fetching videos:', videoErr);
          if (videoErr.response?.status !== 404) {
            setError('Failed to load practice videos. Please try again.');
          }
          setVideos([]);
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filters]);

  // Load semesters for Filters when department filter changes
  useEffect(() => {
    const loadSemestersForFilter = async () => {
      try {
        if (filters.departmentId) {
          const res = await get(`/departments/${filters.departmentId}/semesters`);
          setFilterSemesters(Array.isArray(res) ? res : []);
        } else {
          setFilterSemesters([]);
        }
      } catch (err) {
        console.error('Error loading semesters for filter:', err);
        setFilterSemesters([]);
      }
    };
    loadSemestersForFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.departmentId]);

  // Load semesters for Upload Modal when department changes
  useEffect(() => {
    const loadSemestersForModal = async () => {
      try {
        if (newVideo.departmentId) {
          const res = await get(`/departments/${newVideo.departmentId}/semesters`);
          setFormSemesters(Array.isArray(res) ? res : []);
        } else {
          setFormSemesters([]);
        }
      } catch (err) {
        console.error('Error loading semesters for modal:', err);
        setFormSemesters([]);
      }
    };
    loadSemestersForModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newVideo.departmentId]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'departmentId' ? { semesterId: '' } : {})
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewVideo(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setNewVideo(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleNumberChange = (e) => {
    const { name, value } = e.target;
    // Only allow numbers and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setNewVideo(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleDepartmentChange = (e) => {
    const { value } = e.target;
    setNewVideo(prev => ({
      ...prev,
      departmentId: value,
      semesterId: '' // Reset semester when department changes
    }));
  };


  const handleUpload = async (e) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      const requiredFields = ['title', 'subject', 'departmentId', 'semesterId', 'videoUrl', 'duration'];
      const missingFields = requiredFields.filter(field => !newVideo[field]);
      
      if (missingFields.length > 0) {
        setError(`Please fill in all required fields: ${missingFields.join(', ')}`);
        return;
      }

      // Validate video URL format
      try {
        new URL(newVideo.videoUrl);
      } catch (err) {
        setError('Please enter a valid video URL (must include http:// or https://)');
        return;
      }

      // Validate duration (minutes) and convert to seconds
      const durationMin = parseFloat(newVideo.duration);
      if (Number.isNaN(durationMin) || durationMin <= 0) {
        setError('Please enter a valid duration in minutes (> 0)');
        return;
      }
      const durationSeconds = Math.round(durationMin * 60);

      // Ensure department and semester exist
      const department = departments.find(d => d.id.toString() === newVideo.departmentId);
      const semester = formSemesters.find(s => s.id.toString() === newVideo.semesterId);

      if (!department) {
        setError('Please select a valid department');
        return;
      }

      if (!semester) {
        setError('Please select a valid semester');
        return;
      }

      // Prepare the data to send
      const videoData = {
        title: newVideo.title.trim(),
        subject: newVideo.subject.trim(),
        videoUrl: newVideo.videoUrl.trim(),
        departmentId: parseInt(department.id, 10),
        semesterId: parseInt(semester.id, 10),
        duration: durationSeconds,
      };

      console.log('Submitting video data:', videoData);

      setUploading(true);
      setError('');
      
      const response = await post('/teacher/practice-videos', videoData);
      
      // Refresh the videos list
      const refreshed = await get('/teacher/practice-videos');
      setVideos(Array.isArray(refreshed) ? refreshed : []);
      
      // Reset form and close modal
      setShowUploadModal(false);
      
    } catch (err) {
      console.error('Error in handleUpload:', err);
      const errorMessage = err.response?.data?.message || 'Failed to upload video. Please try again.';
      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      await del(`/teacher/practice-videos/${videoId}`);
      
      // Update the UI by removing the deleted video
      setVideos(prev => prev.filter(video => video.id !== videoId));
      
    } catch (err) {
      console.error('Error deleting video:', err);
      setError(err.response?.data?.message || 'Failed to delete video. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Practice Videos</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage educational videos for student practice
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <FiPlus className="-ml-1 mr-2 h-5 w-5" />
          Add Video
        </button>
      </div>

      {/* Filters */}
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
                  placeholder="Search videos..."
                  value={filters.searchQuery}
                  onChange={handleFilterChange}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>
            
            <div>
              <select
                name="departmentId"
                value={filters.departmentId}
                onChange={handleFilterChange}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                name="semesterId"
                value={filters.semesterId}
                onChange={handleFilterChange}
                disabled={!filters.departmentId}
                className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md disabled:bg-gray-50 disabled:text-gray-500"
              >
                <option value="">All Semesters</option>
                {filterSemesters.map(sem => (
                  <option key={sem.id} value={sem.id}>
                    {sem.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Videos Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
      ) : error ? (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FiAlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          </div>
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 bg-white shadow rounded-lg">
          <FiVideo className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No videos found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {Object.values(filters).some(Boolean) 
              ? 'Try adjusting your filters' 
              : 'Get started by adding your first practice video'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => {
            const ytThumb = getYouTubeThumbnail(video.videoUrl);
            const showThumb = ytThumb || video.thumbnailUrl;
            return (
              <div key={video.id} className="bg-white overflow-hidden shadow rounded-lg">
                <div className="relative pb-[56.25%] bg-black">
                  {showThumb ? (
                    <img
                      src={showThumb}
                      alt={video.title}
                      className="absolute h-full w-full object-cover"
                    />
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
                  <h3 className="text-lg font-medium text-gray-900 line-clamp-2 h-14">
                    {video.title}
                  </h3>
                  <div className="mt-1 flex items-center text-sm text-gray-500">
                    <span>{video.subject}</span>
                    <span className="mx-2">•</span>
                    <span>{video.department?.name}</span>
                  </div>
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-sm text-gray-500">Sem {video.semester?.name}</span>
                    <button
                      onClick={() => handleDelete(video.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete video"
                    >
                      <FiTrash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
              <div>
                <div className="mt-3 text-center sm:mt-5">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Add New Practice Video
                  </h3>
                  <div className="mt-4">
                    <form onSubmit={handleUpload} className="space-y-4">
                      <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-6">
                        <div className="sm:col-span-6">
                          <label htmlFor="title" className="block text-sm font-medium text-gray-700 text-left">
                            Title <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="title"
                            id="title"
                            required
                            value={newVideo.title}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-6">
                          <label htmlFor="videoUrl" className="block text-sm font-medium text-gray-700 text-left">
                            Video URL <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="url"
                            name="videoUrl"
                            id="videoUrl"
                            required
                            value={newVideo.videoUrl}
                            onChange={handleInputChange}
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-6">
                          <label htmlFor="subject" className="block text-sm font-medium text-gray-700 text-left">
                            Subject <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="subject"
                            id="subject"
                            required
                            value={newVideo.subject}
                            onChange={handleInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-6">
                          <label htmlFor="duration" className="block text-sm font-medium text-gray-700 text-left">
                            Duration (minutes) <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="duration"
                            id="duration"
                            required
                            placeholder="e.g., 10 or 10.5"
                            value={newVideo.duration}
                            onChange={handleNumberChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="departmentId" className="block text-sm font-medium text-gray-700 text-left">
                            Department <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="departmentId"
                            name="departmentId"
                            required
                            value={newVideo.departmentId || ''}
                            onChange={(e) => {
                              const deptId = e.target.value;
                              setNewVideo({
                                ...newVideo,
                                departmentId: deptId,
                                semesterId: ''
                              });
                            }}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                          >
                            <option value="">Select Department</option>
                            {departments.map(dept => (
                              <option key={dept.id} value={dept.id}>
                                {dept.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label htmlFor="semesterId" className="block text-sm font-medium text-gray-700 text-left">
                            Semester <span className="text-red-500">*</span>
                          </label>
                          <select
                            id="semesterId"
                            name="semesterId"
                            required
                            value={newVideo.semesterId || ''}
                            onChange={(e) => {
                              console.log('Selected semester ID:', e.target.value);
                              setNewVideo(prev => ({
                                ...prev,
                                semesterId: e.target.value
                              }));
                            }}
                            disabled={!newVideo.departmentId}
                            className="mt-1 block w-full border border-gray-300 bg-white rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm disabled:bg-gray-50 disabled:text-gray-500"
                          >
                            <option value="">Select Semester</option>
                            {newVideo.departmentId && formSemesters && formSemesters.length > 0 ? (
                              formSemesters.map(sem => (
                                <option key={sem.id} value={sem.id}>
                                  {sem.name}
                                </option>
                              ))
                            ) : (
                              <option disabled>No semesters available</option>
                            )}
                          </select>
                        </div>

                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                {error && (
                  <div className="text-red-500 text-sm mb-2 sm:col-span-2">
                    {error}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Saving...' : 'Save Video'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Add missing FiAlertCircle component
function FiAlertCircle(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  );
}
