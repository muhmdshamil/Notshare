import { Link, NavLink, useNavigate } from 'react-router-dom'
import { clearToken, decodeToken } from '../lib/auth'

export default function Header({ user, links = [] }) {
  const navigate = useNavigate()
  const role = user?.role
  function logout() {
    clearToken()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/60 backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center">
        <Link to="/" className="font-bold text-slate-100">Not Share</Link>
        <nav className="ml-6 hidden sm:flex gap-4 text-slate-300">
          {links.includes('home') && <NavLink to="/" end className={({isActive})=>isActive? 'text-white' : 'hover:text-white'}>Home</NavLink>}
          {links.includes('student') && <NavLink to="/student" className={({isActive})=>isActive? 'text-white' : 'hover:text-white'}>Student</NavLink>}
          {links.includes('teacher') && role==='teacher' && <NavLink to="/teacher" className={({isActive})=>isActive? 'text-white' : 'hover:text-white'}>Teacher</NavLink>}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {user ? (
            <>
              <span className="text-xs font-semibold px-2 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-400/30">
                {user.role?.toUpperCase()}{user.name ? ` · ${user.name}` : ''}
              </span>
              <button onClick={logout} className="px-3 py-1 rounded-md bg-red-500/90 text-white text-sm hover:bg-red-500">Logout</button>
            </>
          ) : (
            <Link to="/login" className="px-3 py-1 rounded-md border border-slate-700 text-slate-200 hover:border-slate-500">Login</Link>
          )}
        </div>
      </div>
    </header>
  )
}
