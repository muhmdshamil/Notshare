import { Navigate } from 'react-router-dom'
import { decodeToken } from '../lib/auth'

export default function ProtectedRoute({ children, role, allowedRoles }) {
  const user = decodeToken()
  if (!user) return <Navigate to="/login" replace />
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />
  }
  if (role && user.role !== role) return <Navigate to="/login" replace />
  return children
}
