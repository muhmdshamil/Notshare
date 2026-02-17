import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { setToken, decodeToken } from '../lib/auth';


// Password visibility toggle component
const PasswordInput = ({ name, placeholder, value, onChange }) => {
  const [showPassword, setShowPassword] = useState(false);
  
  return (
    <div className="relative">
      <input
        name={name}
        type={showPassword ? 'text' : 'password'}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required
        className="w-full pl-4 pr-10 py-2.5 text-sm text-black rounded-full bg-white border border-[#58C8C1] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#58C8C1]"
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
      >
        {showPassword ? (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
          </svg>
        ) : (
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </button>
    </div>
  );
};

export default function Login() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    departmentId: '',
    semesterId: '',
    batch: ''
  });
  
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  
  // Default departments in case API call fails
  const defaultDepartments = [
    { id: 1, name: 'Computer Science' },
    { id: 2, name: 'B.Com' },
    { id: 3, name: 'Artificial Intelligence' },
    { id: 4, name: 'Electronics' },
    { id: 5, name: 'Mechanical' },
    { id: 6, name: 'Civil' },
    { id: 7, name: 'Electrical' },
    { id: 8, name: 'Biotechnology' },
    { id: 9, name: 'Chemistry' },
    { id: 10, name: 'Physics' },
    { id: 11, name: 'Mathematics' },
    { id: 12, name: 'English' },
  ];

  // Fetch departments on component mount
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const depts = await api.getDepartments();
        // Use API departments if available, otherwise use default departments
        setDepartments(depts && depts.length > 0 ? depts : defaultDepartments);
      } catch (err) {
        console.error('Error fetching departments, using default list:', err);
        setDepartments(defaultDepartments);
      }
    };
    
    fetchDepartments();
  }, []);
  
  // Fetch semesters when department changes
  useEffect(() => {
    const fetchSemesters = async () => {
      if (formData.departmentId) {
        try {
          const sems = await api.getSemesters(formData.departmentId);
          setSemesters(sems || []);
        } catch (err) {
          console.error('Error fetching semesters:', err);
        }
      } else {
        setSemesters([]);
      }
    };
    
    fetchSemesters();
  }, [formData.departmentId]);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    document.body.classList.add('bg-page');
    return () => {
      document.body.classList.remove('bg-page');
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const { email, password } = formData;
      const response = await api.login(email, password);
      
      if (response.token) {
        setToken(response.token);
        const user = decodeToken();
        
        // Redirect based on role
        if (user.role === 'teacher') {
          navigate('/teacher/dashboard');
        } else if (user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const { name, email, password, departmentId, semesterId, batch } = formData;
      
      // Validate required fields for student registration (all self-registrations are students)
      if (!departmentId) {
        throw new Error('Please select a department');
      }
      console.log('Registration data:', { name, email, password: '***' });
      
      // Create a properly structured payload
      const payload = {
        name,
        email,
        password,
        departmentId,
        batch: batch || ''
      };
      console.log('Sending payload:', payload);
      
      const response = await api.register(payload);
      
      console.log('Registration response:', response);
      
      if (response.token) {
        // Clear the form
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          departmentId: '',
          semesterId: '',
          batch: ''
        });
        
        // Show success message and switch to login
        setSuccess('Registration successful! Please login with your credentials.');
        setMode('login');
      } else {
        throw new Error('Registration failed: No token received');
      }
    } catch (err) {
      console.error('Registration error:', err);
      console.error('Error details:', {
        response: err.response?.data,
        status: err.response?.status,
        statusText: err.response?.statusText,
        headers: err.response?.headers
      });
      setError(err.response?.data?.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Image Section - Takes full height on mobile, half width on desktop */}
      <div className="w-full md:w-1/2 h-64 md:h-auto relative overflow-hidden">
        <img
          src={mode === 'login' ? '/login/2.webp' : '/login/Reg.jpg'}
          alt={mode === 'login' ? 'Login' : 'Register'}
          className="w-full h-full object-cover md:object-center"
          style={{
            objectPosition: mode === 'login' ? 'center 30%' : 'center center'
          }}
          loading="lazy"
        />
      </div>
      
      {/* Form Section */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 sm:p-8 md:p-10 lg:p-12 overflow-y-auto">
        <div className="w-full max-w-md">

              {/* Mobile Title - Only visible on small screens */}
              <div className="md:hidden text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
                </h1>
                <p className="text-gray-600">
                  {mode === 'login' 
                    ? 'Sign in to continue to your account' 
                    : 'Join us to get started'}
                </p>
              </div>
              {/* Desktop Title - Hidden on mobile */}
              <div className="hidden md:block text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {mode === 'login' ? 'Welcome Back!' : 'Create Account'}
                </h1>
                <p className="text-gray-600">
                  {mode === 'login' 
                    ? 'Sign in to continue to your account' 
                    : 'Join us to get started'}
                </p>
              </div>
              <div className="mx-auto flex items-center bg-[#D9F0EE]/80 rounded-full p-1 w-[220px] mb-8">
                <button 
                  onClick={()=>setMode('login')} 
                  className={`flex-1 px-4 py-1.5 rounded-full text-sm transition ${mode==='login' ? 'bg-[#4EC7BE] text-white' : 'text-gray-700'}`}
                >
                  Login
                </button>
                <button 
                  onClick={()=>setMode('register')} 
                  className={`flex-1 px-4 py-1.5 rounded-full text-sm transition ${mode==='register' ? 'bg-[#4EC7BE] text-white' : 'text-gray-700'}`}
                >
                  Register
                </button>
              </div>

              {error && <div className="text-red-500 text-sm mb-3 text-center">{error}</div>}
              {success && <div className="text-green-600 text-sm font-medium mb-3 text-center bg-green-50 py-2 rounded-full border border-green-200">{success}</div>}

              {mode==='login' ? (
                <form onSubmit={handleLogin} className="grid gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium  mb-1.5">Email Address</label>
                    <input 
                      name="email" 
                      type="email" 
                      placeholder="Enter your email" 
                      value={formData.email}
                      onChange={handleInputChange}
                      required 
                      className="w-full px-4 py-2.5 text-sm text-gray-900 rounded-full bg-white border border-[#58C8C1] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#58C8C1]" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                    <PasswordInput 
                      name="password" 
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <label className="inline-flex items-center gap-2 text-gray-700">
                      <input 
                        type="checkbox" 
                        className="h-3.5 w-3.5 rounded border-gray-300 text-[#4EC7BE] focus:ring-[#4EC7BE]" 
                      /> 
                      Remember me
                    </label>
                    <button type="button" className="text-[#4EC7BE] hover:text-[#3db3aa] font-medium">
                      Forgot Password?
                    </button>
                  </div>
                  <button 
                    disabled={loading} 
                    className="mt-2 h-11 rounded-full bg-[#4EC7BE] text-white font-medium hover:bg-[#3db3aa] transition-colors disabled:opacity-60 disabled:hover:bg-[#4EC7BE]"
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="grid gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                    <input 
                      name="name" 
                      type="text" 
                      placeholder="Enter your full name" 
                      value={formData.name}
                      onChange={handleInputChange}
                      required 
                      className="w-full px-4 py-2.5 text-sm text-gray-900 rounded-full bg-white border border-[#58C8C1] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#58C8C1]" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Department</label>
                    <select
                      name="departmentId"
                      value={formData.departmentId || ''}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2.5 text-sm text-gray-900 rounded-full bg-white border border-[#58C8C1] focus:outline-none focus:ring-2 focus:ring-[#58C8C1]"
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id.toString()}>
                          {dept.name}
                        </option>
                      ))}
                    </select>
                  </div>                      
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Batch (e.g., 2023-2027)</label>
                    <input
                      type="text"
                      name="batch"
                      placeholder="e.g., 2023-2027"
                      value={formData.batch}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2.5 text-sm text-gray-900 rounded-full bg-white border border-[#58C8C1] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#58C8C1]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                    <input 
                      name="email" 
                      type="email" 
                      value={formData.email}
                      onChange={handleInputChange}
                      required 
                      className="w-full px-4 py-2.5 text-gray-900 text-sm rounded-full bg-white border border-[#58C8C1] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#58C8C1]" 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                    <PasswordInput 
                      name="password" 
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleInputChange}
                    />
                  </div>
                  <button 
                    disabled={loading} 
                    className="mt-2 h-11 rounded-full bg-[#4EC7BE] text-white font-medium hover:bg-[#3db3aa] transition-colors disabled:opacity-60 disabled:hover:bg-[#4EC7BE]"
                  >
                    {loading ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
  );
}
