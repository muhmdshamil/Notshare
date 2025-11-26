import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { setToken } from '../lib/auth'

// Helper function to extract error message from different error formats
function getErrorMessage(error) {
  if (!error) return 'An unknown error occurred';
  
  // Handle error objects with message property
  if (typeof error === 'object' && error.message) {
    return error.message;
  }
  
  // Handle error strings
  if (typeof error === 'string') {
    return error;
  }
  
  // Handle error objects with error property
  if (error.error) {
    if (typeof error.error === 'string') return error.error;
    if (error.error.message) return error.error.message;
  }
  
  // Handle Zod validation errors
  if (error.details) {
    const fieldIssues = Object.entries(error.details.fieldErrors || {})
      .map(([field, errors]) => `${field}: ${errors.join(', ')}`)
      .join('; ');
    
    const formIssues = (error.details.formErrors || []).join('; ');
    
    return [fieldIssues, formIssues].filter(Boolean).join('; ') || 'Validation failed';
  }
  
  // Fallback to string representation
  return String(error);
}

export default function AuthModal({ onClose }) {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onEsc = (e)=>{ if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onEsc)
    return ()=> window.removeEventListener('keydown', onEsc)
  }, [onClose])

  async function onLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const email = e.target.email.value;
    const password = e.target.password.value;
    
    try {
      console.log('Attempting login for:', email);
      const data = await api.login(email, password);
      
      if (!data || !data.token) {
        throw new Error('Invalid response from server');
      }
      
      console.log('Login successful, setting token');
      setToken(data.token);
      onClose?.();
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = getErrorMessage(error.response?.data || error);
      setError(errorMessage);
    } finally { 
      setLoading(false);
    }
  }

  const [rollNo, setRollNo] = useState('');
  const [batch, setBatch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(false);

  // Load departments on component mount
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        setLoadingDepartments(true);
        const data = await api.getDepartments();
        setDepartments(data || []);
      } catch (error) {
        console.error('Failed to load departments:', error);
      } finally {
        setLoadingDepartments(false);
      }
    };
    loadDepartments();
  }, []);


  async function onRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const formData = {
      name: e.target.name.value,
      email: e.target.email.value,
      password: e.target.password.value,
      rollNo: e.target.rollNo?.value || '',
      batch: e.target.batch?.value || '',
      departmentId: departmentId ? parseInt(departmentId) : undefined
    };
    
    try {
      console.log('Attempting registration with:', { ...formData, password: '***' });
      const data = await api.register(formData);
      
      if (!data || !data.token) {
        throw new Error('Invalid response from server');
      }
      
      console.log('Registration successful, setting token');
      setToken(data.token);
      onClose?.();
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = getErrorMessage(error.response?.data || error);
      setError(errorMessage);
    } finally { 
      setLoading(false);
    }
  }

  return (
    <div style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', display:'grid', placeItems:'center'}}>
      <div style={{background:'#fff', borderRadius:8, padding:16, width:360, position:'relative'}}>
        <button onClick={onClose} style={{position:'absolute', right:8, top:8}}>×</button>
        <div style={{display:'flex', gap:12, marginBottom:12}}>
          <button onClick={()=>setTab('login')} disabled={tab==='login'}>Login</button>
          <button onClick={()=>setTab('register')} disabled={tab==='register'}>Register</button>
        </div>
        {error && <div style={{color:'crimson', marginBottom:8}}>{error}</div>}
        {tab==='login' ? (
          <form onSubmit={onLogin} className="stack" style={{display:'grid', gap:8}}>
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password" required />
            <button disabled={loading} type="submit">{loading? 'Logging in...' : 'Login'}</button>
          </form>
        ) : (
          <form onSubmit={onRegister} className="stack" style={{display:'grid', gap:12}}>
            
            <input name="name" type="text" placeholder="Full name" required />
            <input name="email" type="email" placeholder="Email" required />
            <input name="password" type="password" placeholder="Password" required minLength={6} />
            
            <input 
              name="rollNo" 
              type="text" 
              placeholder="Roll Number" 
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              required 
            />
            <input 
              name="batch" 
              type="text" 
              placeholder="Batch (e.g., 2023-2027)" 
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              required 
            />
            
            <div>
              <label>Department</label>
              <select 
                name="departmentId"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                required
                disabled={loadingDepartments}
                style={{width: '100%', padding: '8px', marginTop: '4px'}}
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            
            <button 
              type="submit" 
              disabled={loading || !departmentId}
              style={{marginTop: '16px'}}
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
