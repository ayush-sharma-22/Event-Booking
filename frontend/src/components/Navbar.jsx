import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth-context'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-emerald-50 text-emerald-700' : 'text-gray-600 hover:text-emerald-600'
  }`

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
              <path d="M13 5v2M13 17v2M13 11v2" />
            </svg>
          </span>
          <span className="font-semibold text-gray-900">Ticket Booking System</span>
        </NavLink>
        
        <div>
            <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
            <NavLink to='/events' className={linkClass}>Book Tickets</NavLink>
            <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>
            {user?.role === 'ADMIN' && (
                <NavLink to="/admin" className={linkClass}>Admin</NavLink>
            )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => { logout(); navigate('/login') }}
            className="ml-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}