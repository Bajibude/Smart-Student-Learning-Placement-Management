import React, { useEffect, useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import AuthContext from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useContext(AuthContext)
  const [loading, setLoading] = useState(true)

  // Student State
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [appliedJobs, setAppliedJobs] = useState([])

  // Trainer State
  const [managedCourses, setManagedCourses] = useState([])

  // Admin State
  const [users, setUsers] = useState([])
  const [coursesCount, setCoursesCount] = useState(0)
  const [jobsCount, setJobsCount] = useState(0)

  // Load Dashboard Data
  const loadDashboardData = async () => {
    setLoading(true)
    try {
      if (user.role === 'student') {
        // Fetch enrolled courses
        const coursesRes = await api.get('/courses/enrolled')
        setEnrolledCourses(coursesRes.data)

        // Fetch jobs and filter applied ones
        const jobsRes = await api.get('/jobs')
        const applied = jobsRes.data.filter(j =>
          j.applicants.some(app => String(app.applicant?._id || app.applicant) === String(user.id))
        )
        // Extract status for ease of use
        const processedApplied = applied.map(j => {
          const record = j.applicants.find(app => String(app.applicant?._id || app.applicant) === String(user.id))
          return {
            ...j,
            status: record?.status || 'applied',
            appliedAt: record?.appliedAt
          }
        })
        setAppliedJobs(processedApplied)
      }

      else if (user.role === 'trainer') {
        // Fetch managed courses
        const managedRes = await api.get('/courses/managed')
        setManagedCourses(managedRes.data)
      }

      else if (user.role === 'admin') {
        // Fetch system-wide stats
        const usersRes = await api.get('/users')
        setUsers(usersRes.data)

        const coursesRes = await api.get('/courses')
        setCoursesCount(coursesRes.data.length)

        const jobsRes = await api.get('/jobs')
        setJobsCount(jobsRes.data.length)
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  // Optimized to look at user.id to prevent infinite loops if context updates
  useEffect(() => {
    if (user?.id) loadDashboardData()
  }, [user?.id])

  // Handle Admin User Role Update
  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}/role`, { role: newRole })
      alert('User role updated successfully!')
      loadDashboardData()
    } catch (err) {
      alert(err?.response?.data?.msg || 'Failed to update user role')
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <p>Loading your learning space...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="dashboard-header">
        <h1>Welcome back, {user?.name}!</h1>
        <p>Institute Management & Placement Workspace | Role: <span className="badge badge-admin" style={{ textTransform: 'capitalize' }}>{user?.role}</span></p>
      </div>

      {/* --- STUDENT DASHBOARD --- */}
      {user.role === 'student' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Stats Cards */}
          <div className="grid grid-cols-3">
            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Enrolled Courses</span>
                <div className="card-icon card-icon-primary">📚</div>
              </div>
              <span className="info-card-val">{enrolledCourses.length}</span>
            </div>

            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Job Applications</span>
                <div className="card-icon card-icon-success">💼</div>
              </div>
              <span className="info-card-val">{appliedJobs.length}</span>
            </div>

            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Shortlisted Status</span>
                <div className="card-icon card-icon-warning">✨</div>
              </div>
              <span className="info-card-val">
                {appliedJobs.filter(j => j.status === 'shortlisted' || j.status === 'hired').length}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2">
            {/* My Courses */}
            <div className="glass list-card">
              <h3 className="list-card-title">
                <span>My Enrolled Courses</span>
                <Link to="/courses" className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>Browse All</Link>
              </h3>
              {enrolledCourses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <p style={{ marginBottom: '1rem' }}>You are not enrolled in any courses yet.</p>
                  <Link to="/courses" className="btn btn-primary btn-sm">Explore Courses</Link>
                </div>
              ) : (
                <ul className="list-items">
                  {enrolledCourses.map(course => (
                    <li key={course._id} className="list-item">
                      <div className="list-item-info">
                        <Link to={`/courses/${course._id}`} className="list-item-title">{course.title}</Link>
                        <span className="list-item-desc">Trainer: {course.trainer?.name || 'TBD'}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="badge badge-student">Active</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* My Job Applications */}
            <div className="glass list-card">
              <h3 className="list-card-title">
                <span>My Job Applications</span>
                <Link to="/jobs" className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}>Job Portal</Link>
              </h3>
              {appliedJobs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                  <p style={{ marginBottom: '1rem' }}>No job applications submitted yet.</p>
                  <Link to="/jobs" className="btn btn-primary btn-sm">Apply for Jobs</Link>
                </div>
              ) : (
                <ul className="list-items">
                  {appliedJobs.map(job => (
                    <li key={job._id} className="list-item">
                      <div className="list-item-info">
                        <span className="list-item-title">{job.title}</span>
                        <span className="list-item-desc">{job.company} — {job.location}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className={`badge badge-${job.status}`}>{job.status}</span>
                        <span className="list-item-desc" style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.75rem' }}>
                          {new Date(job.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- TRAINER DASHBOARD --- */}
      {user.role === 'trainer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Stats Cards */}
          <div className="grid grid-cols-2">
            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Managed Courses</span>
                <div className="card-icon card-icon-primary">👨‍🏫</div>
              </div>
              <span className="info-card-val">{managedCourses.length}</span>
            </div>

            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Actions Panel</span>
                <div className="card-icon card-icon-success">⚡</div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <Link to="/courses" className="btn btn-primary btn-sm">View All Courses</Link>
                <Link to="/post-job" className="btn btn-secondary btn-sm">Post placement job</Link>
              </div>
            </div>
          </div>

          {/* Managed Courses List */}
          <div className="glass list-card">
            <h3 className="list-card-title">
              <span>Courses You Manage</span>
              <Link to="/courses" className="btn btn-primary btn-sm">Create New Course</Link>
            </h3>
            {managedCourses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <p style={{ marginBottom: '1rem' }}>You haven't created any courses yet.</p>
              </div>
            ) : (
              <ul className="list-items">
                {managedCourses.map(course => (
                  <li key={course._id} className="list-item">
                    <div className="list-item-info">
                      <Link to={`/courses/${course._id}`} className="list-item-title">{course.title}</Link>
                      <span className="list-item-desc">{course.description || 'No description provided.'}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <span className="list-item-desc">{course.students?.length || 0} students enrolled</span>
                      <span className="list-item-desc">{course.assignments?.length || 0} assignments</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* --- ADMIN DASHBOARD --- */}
      {user.role === 'admin' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Stats Cards */}
          <div className="grid grid-cols-3">
            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Total Registered Users</span>
                <div className="card-icon card-icon-primary">👥</div>
              </div>
              <span className="info-card-val">{users.length}</span>
            </div>

            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Total Active Courses</span>
                <div className="card-icon card-icon-success">📚</div>
              </div>
              <span className="info-card-val">{coursesCount}</span>
            </div>

            <div className="glass info-card">
              <div className="info-card-header">
                <span className="info-card-title">Active Job Listings</span>
                <div className="card-icon card-icon-warning">💼</div>
              </div>
              <span className="info-card-val">{jobsCount}</span>
            </div>
          </div>

          {/* User Management Section */}
          <div className="glass list-card">
            <h3 className="list-card-title">User Role Management</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Change Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`badge badge-${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        {u._id === user.id ? (
                          /* FIXED: Wrapped var(--text-muted) in string quotes */
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Admin</span>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="applicant-status-select"
                            style={{ margin: 0, padding: '0.25rem 0.5rem', borderRadius: '6px' }}
                          >
                            <option value="student">Student</option>
                            <option value="trainer">Trainer</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}