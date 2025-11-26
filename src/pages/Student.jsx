import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, get, getFileUrl } from '../lib/api';
import { useQueryParams } from '../lib/hooks';
import { debounce } from 'lodash';

// Constants
const ITEMS_PER_PAGE = 9;
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'title_asc', label: 'Title (A-Z)' },
  { value: 'title_desc', label: 'Title (Z-A)' },
];

// Icons
const HomeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const BookIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.819 9.246 5 7.5 5S4.168 5.819 3 6.253v13C4.168 18.48 5.754 18 7.5 18s3.332.48 4.5 1.253m0-13C13.168 5.819 14.754 5 16.5 5c1.747 0 3.332.819 4.5 1.253v13C19.832 18.48 18.247 18 16.5 18c-1.746 0-3.332.48-4.5 1.253" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export default function Student() {
  // State management
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState('newest');
  const [showFavorites, setShowFavorites] = useState(false);
  const [favoriteNotes, setFavoriteNotes] = useState(new Set());
  
  const navigate = useNavigate();
  const [params] = useQueryParams();
  
  // Memoized filtered notes
  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          note.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDepartment = selectedDepartment === 'all' || note.departmentId === parseInt(selectedDepartment);
      const matchesSemester = selectedSemester === 'all' || note.semesterId === parseInt(selectedSemester);
      const isFavorite = !showFavorites || favoriteNotes.has(note.id);
      
      return matchesSearch && matchesDepartment && matchesSemester && isFavorite;
    }).sort((a, b) => {
      switch(sortBy) {
        case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest': return new Date(a.createdAt) - new Date(b.createdAt);
        case 'title_asc': return a.title.localeCompare(b.title);
        case 'title_desc': return b.title.localeCompare(a.title);
        default: return 0;
      }
    });
  }, [notes, searchQuery, selectedDepartment, selectedSemester, sortBy, showFavorites, favoriteNotes]);
  
  // Pagination
  const paginatedNotes = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredNotes.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredNotes, currentPage]);
  
  // Debounced search
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((query) => {
      setSearchQuery(query);
      setCurrentPage(1);
    }, 300),
    []
  );
  
  // Handle search input change
  const handleSearchChange = (e) => {
    const query = e.target.value;
    debouncedSearch(query);
  };

  // Fetch departments on component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const depts = await api.getDepartments();
        setDepartments(depts || []);
      } catch (err) {
        setError('Failed to load initial data');
        console.error('Error fetching initial data:', err);
      }
    };

    fetchInitialData();
  }, []);

  // Load semesters when department filter changes
  useEffect(() => {
    const loadSemesters = async () => {
      try {
        if (selectedDepartment && selectedDepartment !== 'all') {
          const sems = await api.getSemesters(selectedDepartment);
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
  }, [selectedDepartment]);

  // Fetch notes based on filters with pagination
  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true);
      try {
        // Build backend query params (NoteListQuerySchema expects departmentId, semesterId, year, q)
        const queryParams = new URLSearchParams();
        if (searchQuery) queryParams.append('q', searchQuery);
        if (selectedDepartment !== 'all') queryParams.append('departmentId', selectedDepartment);
        if (selectedSemester !== 'all') queryParams.append('semesterId', selectedSemester);

        // Fetch all matching notes (backend returns an array)
        const notesRes = await get(`/notes${queryParams.toString() ? `?${queryParams.toString()}` : ''}`);
        const arr = Array.isArray(notesRes) ? notesRes : [];
        // Normalize to UI shape and add fields used by UI
        const normalized = arr.map(n => ({
          id: n.id,
          title: n.title,
          description: n.description,
          fileUrl: n.fileUrl ?? n.file_url,
          year: n.year,
          department: n.department || (n.department_name ? { id: n.department_id, name: n.department_name } : undefined),
          semester: n.semester || (n.semester_name ? { id: n.semester_id, name: n.semester_name } : undefined),
          departmentId: n.department_id ?? n.department?.id,
          semesterId: n.semester_id ?? n.semester?.id,
          teacher: n.teacher || (n.teacher_name ? { id: n.teacher_id, name: n.teacher_name } : undefined),
          createdAt: n.created_at || n.createdAt,
        }));

        // Client-side sort according to selected sortBy
        const sorted = normalized.sort((a, b) => {
          switch (sortBy) {
            case 'newest': return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            case 'oldest': return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
            case 'title_asc': return (a.title || '').localeCompare(b.title || '');
            case 'title_desc': return (b.title || '').localeCompare(a.title || '');
            default: return 0;
          }
        });

        // Pagination on client side
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const pageItems = sorted.slice(startIndex, startIndex + ITEMS_PER_PAGE);

        setNotes(sorted);
        setTotalPages(Math.max(1, Math.ceil(sorted.length / ITEMS_PER_PAGE)));
        // Replace paginatedNotes usage to slice from notes in memo already
        setError('');
      } catch (err) {
        setError('Failed to load notes. Please try again later.');
        setNotes([]);
        console.error('Error fetching notes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, [currentPage, searchQuery, selectedDepartment, selectedSemester, sortBy, showFavorites]);
  
  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDepartment, selectedSemester, sortBy, showFavorites]);

  // Note actions
  const handleNoteClick = useCallback((noteId) => {
    navigate(`/note/${noteId}`);
  }, [navigate]);
  
  const toggleFavorite = useCallback(async (noteId, e) => {
    e.stopPropagation();
    try {
      const isFavorite = favoriteNotes.has(noteId);
      if (isFavorite) {
        await api.delete(`/notes/${noteId}/favorite`);
        setFavoriteNotes(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(noteId);
          return newFavorites;
        });
      } else {
        await api.post(`/notes/${noteId}/favorite`);
        setFavoriteNotes(prev => new Set(prev).add(noteId));
      }
    } catch (err) {
      console.error('Error updating favorite:', err);
    }
  }, [favoriteNotes]);

  // Handle logout
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);
  
  // Handle page change
  const handlePageChange = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden ${sidebarOpen ? 'block' : 'hidden'}`}
        onClick={() => setSidebarOpen(false)}
      ></div>
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-white shadow-lg z-30 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b">
            <h1 className="text-xl font-bold text-gray-800">Notes App</h1>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            <a href="#" className="flex items-center p-3 rounded-lg bg-[#4EC7BE] text-white">
              <HomeIcon />
              <span className="ml-3">Dashboard</span>
            </a>
            <a href="#" className="flex items-center p-3 rounded-lg text-gray-700 hover:bg-gray-100">
              <BookIcon />
              <span className="ml-3">My Notes</span>
            </a>
            <a href="#" className="flex items-center p-3 rounded-lg text-gray-700 hover:bg-gray-100">
              <UserIcon />
              <span className="ml-3">Profile</span>
            </a>
          </nav>
          
          <div className="p-4 border-t">
            <button 
              onClick={handleLogout}
              className="w-full px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top navbar */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center">
              <button 
                className="p-2 rounded-lg md:hidden text-gray-600 hover:bg-gray-100"
                onClick={() => setSidebarOpen(true)}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h2 className="ml-2 text-lg font-semibold text-gray-800">Dashboard</h2>
            </div>
            
            <div className="relative w-64">
              <input
                type="text"
                placeholder="Search notes..."
                defaultValue={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent transition-all duration-200"
                aria-label="Search notes"
              />
              <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-600 rounded-full hover:bg-gray-100">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <div className="h-8 w-8 rounded-full bg-[#4EC7BE] flex items-center justify-center text-white font-medium">
                U
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-gray-50">
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent transition-colors"
                  aria-label="Filter by department"
                >
                  <option value="all">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
                <select
                  value={selectedSemester}
                  onChange={(e) => setSelectedSemester(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent transition-colors"
                  aria-label="Filter by semester"
                >
                  <option value="all">All Semesters</option>
                  {semesters.map((sem) => (
                    <option key={sem.id} value={sem.id}>
                      {sem.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent transition-colors"
                  aria-label="Sort notes"
                >
                  {SORT_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end space-x-4">
                <button 
                  onClick={() => setShowFavorites(!showFavorites)}
                  className={`flex-1 flex items-center justify-center p-2 rounded-lg ${showFavorites ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'} hover:bg-opacity-80 transition-colors`}
                  aria-label={showFavorites ? 'Show all notes' : 'Show favorites only'}
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  Favorites
                </button>
                <Link 
                  to="/notes/new"
                  className="flex items-center justify-center p-2 bg-[#4EC7BE] hover:bg-[#3db3aa] text-white rounded-lg transition-colors"
                  aria-label="Add new note"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>

          {/* Notes grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm overflow-hidden animate-pulse">
                  <div className="h-40 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-100 rounded w-full mb-1"></div>
                    <div className="h-4 bg-gray-100 rounded w-5/6 mb-3"></div>
                    <div className="flex justify-between">
                      <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-10">
              <p className="text-red-500">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="mt-4 px-4 py-2 bg-[#4EC7BE] text-white rounded-lg hover:bg-[#3db3aa] transition-colors"
              >
                Retry
              </button>
            </div>
          ) : paginatedNotes.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-gray-900">No notes found</h3>
              <p className="mt-1 text-gray-500">Try adjusting your search or filter to find what you're looking for.</p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDepartment('all');
                    setSelectedSemester('all');
                    setSortBy('newest');
                    setShowFavorites(false);
                  }}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#4EC7BE] hover:bg-[#3db3aa] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#4EC7BE] transition-colors"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedNotes.map((note) => (
                  <div 
                    key={note.id}
                    onClick={() => handleNoteClick(note.id)}
                    className="group bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-200 cursor-pointer border border-transparent hover:border-[#4EC7BE]"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleNoteClick(note.id)}
                  >
                    <div className="relative h-40 overflow-hidden bg-gray-100">
                      {(() => {
                        const file = note.fileUrl ? getFileUrl(note.fileUrl) : '';
                        const isPdf = typeof file === 'string' && /\.pdf(\?|$)/i.test(file);
                        if (isPdf) {
                          return (
                            <embed
                              src={`${file}#page=1&view=FitH`}
                              type="application/pdf"
                              className="absolute inset-0 w-full h-full"
                              onError={(e) => {
                                const el = e.currentTarget;
                                if (el && el.parentElement) {
                                  el.parentElement.innerHTML = '<div class="absolute inset-0 flex items-center justify-center bg-gray-200"><svg class="w-12 h-12 text-gray-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm3 1a1 1 0 000 2h6a1 1 0 100-2H7z" clip-rule="evenodd" /></svg></div>';
                                }
                              }}
                            />
                          );
                        }
                        if (note.thumbnailUrl) {
                          return (
                            <img
                              src={note.thumbnailUrl}
                              alt={note.title}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          );
                        }
                        return (
                          <div className="absolute inset-0 bg-gradient-to-r from-[#4EC7BE] to-[#6BD6CF] flex items-center justify-center text-white opacity-20">
                            <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm3 1a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                            </svg>
                          </div>
                        );
                      })()}
                      <button 
                        onClick={(e) => toggleFavorite(note.id, e)}
                        className={`absolute top-2 right-2 p-2 rounded-full ${favoriteNotes.has(note.id) ? 'text-yellow-400' : 'text-white bg-black bg-opacity-30'} hover:bg-opacity-50 transition-colors`}
                        aria-label={favoriteNotes.has(note.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <svg className="w-5 h-5" fill={favoriteNotes.has(note.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </button>
                      {note.fileType && (
                        <span className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                          {note.fileType.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-semibold text-gray-800 line-clamp-1 text-left" title={note.title}>
                          {note.title}
                        </h3>
                        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2 text-left">
                        {note.description || 'No description available'}
                      </p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span className="inline-flex items-center">
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                          </svg>
                          {note.department?.name || 'General'}
                        </span>
                        <span className="inline-flex items-center">
                          <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                          </svg>
                          Sem {note.semester?.name || 'N/A'}
                        </span>
                      </div>
                      <div className="mt-2 flex justify-between items-center text-xs text-gray-400">
                        <span>Year {note.year || '-'}</span>
                        <span>{note.teacher?.name ? `By ${note.teacher.name}` : ''}</span>
                      </div>
                      {note.fileSize && (
                        <div className="mt-2 text-xs text-gray-400">
                          {formatFileSize(note.fileSize)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex justify-center">
                  <nav className="inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNum
                              ? 'z-10 bg-[#4EC7BE] border-[#4EC7BE] text-white'
                              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                        currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}