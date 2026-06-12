import React, { useContext } from 'react'
import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Jobs from './pages/Jobs'
import PostJob from './pages/PostJob'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import AssignmentDetail from './pages/AssignmentDetail'
import AuthContext from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  const { user, logout } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="app-container">
      <nav className="navbar glass">
        <div className="nav-brand">
          <Link to="/">🎓 SmartPrep</Link>
        </div>
        
        <div className="nav-links">
          {user && (
            <>
              <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Dashboard
              </NavLink>
              <NavLink to="/courses" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Courses
              </NavLink>
              <NavLink to="/jobs" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                Job Portal
              </NavLink>
              {user.role !== 'student' && (
                <NavLink to="/post-job" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                  Post Job
                </NavLink>
              )}
            </>
          )}
        </div>

        <div className="nav-profile">
          {user ? (
            <>
              <div className="nav-user-info">
                <span className="nav-username">{user.name || 'User'}</span>
                <span className={`badge badge-${user.role}`}>{user.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Logout
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={
          <ProtectedRoute>
            <Jobs />
          </ProtectedRoute>
        } />
        <Route path="/courses" element={
          <ProtectedRoute>
            <Courses />
          </ProtectedRoute>
        } />
        <Route path="/courses/:id" element={
          <ProtectedRoute>
            <CourseDetail />
          </ProtectedRoute>
        } />
        <Route path="/assignments/:id" element={
          <ProtectedRoute>
            <AssignmentDetail />
          </ProtectedRoute>
        } />
        <Route path="/post-job" element={
          <ProtectedRoute roles={["trainer", "admin"]}>
            <PostJob />
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  )
}
