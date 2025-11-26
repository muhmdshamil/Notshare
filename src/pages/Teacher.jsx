import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useQueryParams } from '../lib/hooks';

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

const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
);

const Teacher = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [stats, setStats] = useState({ totalStudents: 0, myNotes: 0, myQuestionPapers: 0, myPracticeVideos: 0 });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const navigate = useNavigate();
  const [params] = useQueryParams();

  // Form state for new note
  const [newNote, setNewNote] = useState({
    title: '',
    description: '',
    departmentId: '',
    semesterId: '',
    file: null
  });

  // Fetch departments and semesters on component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [depts, sems] = await Promise.all([
          api.departments(),
          api.semesters()
        ]);
        setDepartments(depts);
        setSemesters(sems);
        
        // Set initial department and semester if available
        if (depts.length > 0) setNewNote(prev => ({ ...prev, departmentId: depts[0].id }));
        if (sems.length > 0) setNewNote(prev => ({ ...prev, semesterId: sems[0].id }));
      } catch (err) {
        setError('Failed to load initial data');
        console.error(err);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch dashboard stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const s = await api.getTeacherStats();
        if (s && typeof s === 'object') setStats(s);
      } catch (err) {
        // non-blocking
        console.warn('Failed to load stats', err);
      }
    };
    fetchStats();
  }, []);

  // Fetch notes based on filters
  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true);
      try {
        const deptId = selectedDepartment === 'all' ? '' : selectedDepartment;
        const semId = selectedSemester === 'all' ? '' : selectedSemester;
        const data = await api.notes({
          departmentId: deptId,
          semesterId: semId,
          q: searchQuery
        });
        setNotes(data);
      } catch (err) {
        setError('Failed to load notes');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchNotes();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedDepartment, selectedSemester]);

  // Handle note click
  const handleNoteClick = (noteId) => {
    navigate(`/note/${noteId}`);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  // Handle new note input change
  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setNewNote(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  // Handle add new note
  const handleAddNote = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', newNote.title);
      formData.append('description', newNote.description);
      formData.append('departmentId', newNote.departmentId);
      formData.append('semesterId', newNote.semesterId);
      if (newNote.file) {
        formData.append('file', newNote.file);
      }
      
      await api.createNote(formData);
      setShowAddNoteModal(false);
      setNewNote({
        title: '',
        description: '',
        departmentId: departments[0]?.id || '',
        semesterId: semesters[0]?.id || '',
        file: null
      });
      
      // Refresh notes
      const data = await api.notes({});
      setNotes(data);
    } catch (err) {
      setError('Failed to add note');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle delete note
  const handleDeleteNote = async (noteId, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await api.deleteNote(noteId);
        setNotes(notes.filter(note => note.id !== noteId));
      } catch (err) {
        setError('Failed to delete note');
        console.error(err);
      }
    }
  };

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
            <h1 className="text-xl font-bold text-gray-800">Teacher Portal</h1>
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
              <h2 className="ml-2 text-lg font-semibold text-gray-800">Teacher Dashboard</h2>
            </div>
            
            <div className="relative w-64">
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
              />
              <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowAddNoteModal(true)}
                className="flex items-center px-4 py-2 bg-[#4EC7BE] text-white rounded-lg hover:bg-[#3db3aa] transition-colors"
              >
                <PlusIcon className="mr-2" />
                Add Note
              </button>
              <div className="h-8 w-8 rounded-full bg-[#4EC7BE] flex items-center justify-center text-white font-medium">
                T
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {/* Stats cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="text-sm text-gray-500">Students</div>
              <div className="text-2xl font-semibold text-gray-900">{stats.totalStudents}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="text-sm text-gray-500">My Notes</div>
              <div className="text-2xl font-semibold text-gray-900">{stats.myNotes}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="text-sm text-gray-500">My Question Papers</div>
              <div className="text-2xl font-semibold text-gray-900">{stats.myQuestionPapers}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-4">
              <div className="text-sm text-gray-500">My Practice Videos</div>
              <div className="text-2xl font-semibold text-gray-900">{stats.myPracticeVideos}</div>
            </div>
          </div>
          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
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
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
                >
                  <option value="all">All Semesters</option>
                  {semesters.map((sem) => (
                    <option key={sem.id} value={sem.id}>
                      {sem.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-end">
                <button 
                  onClick={() => {
                    setSelectedDepartment('all');
                    setSelectedSemester('all');
                    setSearchQuery('');
                  }}
                  className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Notes grid */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#4EC7BE]"></div>
            </div>
          ) : error ? (
            <div className="text-center py-10">
              <p className="text-red-500">{error}</p>
            </div>
          ) : notes.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-gray-500">No notes found. Try adjusting your filters or add a new note.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notes.map((note) => (
                <div 
                  key={note.id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow relative group"
                >
                  <div className="h-40 bg-gradient-to-r from-[#4EC7BE] to-[#6BD6CF] relative">
                    <button 
                      onClick={(e) => handleDeleteNote(note.id, e)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete note"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                  <div className="p-4" onClick={() => handleNoteClick(note.id)}>
                    <h3 className="font-semibold text-gray-800 mb-1 line-clamp-1">{note.title}</h3>
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">{note.description || 'No description available'}</p>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>{note.department?.name || 'General'}</span>
                      <span>Semester {note.semester?.name || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Note Modal */}
      {showAddNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Add New Note</h3>
                <button 
                  onClick={() => setShowAddNoteModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={handleAddNote} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={newNote.title}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
                    placeholder="Enter note title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={newNote.description}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
                    placeholder="Enter note description"
                  ></textarea>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <select
                      name="departmentId"
                      value={newNote.departmentId}
                      onChange={handleInputChange}
                      required
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
                    >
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
                      name="semesterId"
                      value={newNote.semesterId}
                      onChange={handleInputChange}
                      required
                      className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4EC7BE] focus:border-transparent"
                    >
                      {semesters.map((sem) => (
                        <option key={sem.id} value={sem.id}>
                          {sem.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF, DOC, PPT, etc.)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="file-upload"
                          className="relative cursor-pointer bg-white rounded-md font-medium text-[#4EC7BE] hover:text-[#3db3aa] focus-within:outline-none"
                        >
                          <span>Upload a file</span>
                          <input
                            id="file-upload"
                            name="file"
                            type="file"
                            className="sr-only"
                            onChange={handleInputChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PDF, DOC, PPT up to 10MB</p>
                      {newNote.file && (
                        <p className="text-sm text-gray-700 mt-2">
                          Selected: {newNote.file.name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddNoteModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-[#4EC7BE] rounded-lg hover:bg-[#3db3aa] disabled:opacity-50"
                  >
                    {loading ? 'Uploading...' : 'Add Note'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Teacher;