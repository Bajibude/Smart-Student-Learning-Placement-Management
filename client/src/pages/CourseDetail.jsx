import React, { useEffect, useState, useContext } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'
import AuthContext from '../context/AuthContext'

export default function CourseDetail() {
  const { id } = useParams()
  const { user } = useContext(AuthContext)
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  
  // Assignment Modal/Form State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [createError, setCreateError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadCourse = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/courses/${id}`)
      setCourse(res.data)
    } catch (err) {
      console.error('Failed to load course details:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCourse()
  }, [id])

  const enroll = async () => {
    try {
      await api.post(`/courses/${id}/enroll`)
      alert('You have successfully enrolled in this course!')
      loadCourse()
    } catch (err) {
      alert(err?.response?.data?.msg || 'Enrollment failed')
    }
  }

  const handleAddAssignment = async (e) => {
    e.preventDefault()
    setCreateError('')
    setSubmitting(true)
    try {
      await api.post(`/courses/${id}/assignments`, { title, description, dueDate })
      setTitle('')
      setDescription('')
      setDueDate('')
      setIsModalOpen(false)
      loadCourse()
    } catch (err) {
      setCreateError(err?.response?.data?.msg || 'Failed to create assignment')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
        <p>Loading course content...</p>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="glass" style={{ textAlign: 'center', padding: '3rem' }}>
        <h3>Course Not Found</h3>
        <p>The requested course program does not exist or has been deleted.</p>
        <Link to="/courses" className="btn btn-primary btn-sm" style={{ marginTop: '1rem' }}>Back to Catalog</Link>
      </div>
    )
  }

  const isEnrolled = course.students?.some(s => String(s._id || s) === String(user?.id))
  const isOwner = String(course.trainer?._id || course.trainer) === String(user?.id)

  return (
    <div>
      {/* Header Panel */}
      <div className="glass detail-header">
        <div className="detail-header-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span className="badge badge-student" style={{ marginBottom: '0.5rem' }}>Course Syllabus</span>
              <h1>{course.title}</h1>
              <p style={{ marginTop: '0.5rem', maxWidth: '800px' }}>{course.description}</p>
            </div>
            <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.9rem' }}>
                Trainer: <strong>{course.trainer?.name || 'TBD'}</strong>
              </span>
              {user?.role === 'student' && (
                isEnrolled ? (
                  <span className="badge badge-hired" style={{ padding: '0.5rem 1rem', display: 'inline-block' }}>✓ Enrolled</span>
                ) : (
                  <button onClick={enroll} className="btn btn-primary btn-sm">Enroll Now</button>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2">
        {/* Assignments Section */}
        <div className="glass list-card">
          <h3 className="list-card-title">
            <span>Course Assignments ({course.assignments?.length || 0})</span>
            {user && (user.role === 'trainer' || user.role === 'admin') && (isOwner || user.role === 'admin') && (
              <button onClick={() => setIsModalOpen(true)} className="btn btn-primary btn-sm">
                + Add Assignment
              </button>
            )}
          </h3>
          
          {course.assignments?.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
              <p>No assignments posted for this course yet.</p>
            </div>
          ) : (
            <ul className="list-items">
              {course.assignments?.map(a => (
                <li key={a._id} className="list-item">
                  <div className="list-item-info">
                    <Link to={`/assignments/${a._id}`} className="list-item-title">{a.title}</Link>
                    <span className="list-item-desc">
                      Due: {a.dueDate ? new Date(a.dueDate).toLocaleDateString() + ' ' + new Date(a.dueDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No due date'}
                    </span>
                  </div>
                  <div>
                    <Link to={`/assignments/${a._id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.6rem' }}>
                      Open →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Enrolled Students Section for Trainers and Admins */}
        {(user?.role === 'trainer' || user?.role === 'admin') && (
          <div className="glass list-card">
            <h3 className="list-card-title">
              <span>Enrolled Students ({course.students?.length || 0})</span>
            </h3>
            {course.students?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <p>No students have enrolled in this course yet.</p>
              </div>
            ) : (
              <ul className="list-items">
                {course.students?.map(student => (
                  <li key={student._id} className="list-item" style={{ cursor: 'default' }}>
                    <div className="list-item-info">
                      <span className="list-item-title">{student.name}</span>
                      <span className="list-item-desc">{student.email}</span>
                    </div>
                    <div>
                      <span className="badge badge-student" style={{ fontSize: '0.65rem' }}>Student</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Add Assignment Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>Add New Assignment</h3>
              <button onClick={() => setIsModalOpen(false)} className="modal-close">×</button>
            </div>

            {createError && <div className="alert alert-error">{createError}</div>}

            <form onSubmit={handleAddAssignment}>
              <div className="form-group">
                <label>Assignment Title</label>
                <input 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="e.g. Building a REST API in Node.js" 
                  required
                />
              </div>

              <div className="form-group">
                <label>Instructions / Description</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  placeholder="Describe the tasks, specifications, or provide questions..." 
                  required
                />
              </div>

              <div className="form-group">
                <label>Due Date & Time</label>
                <input 
                  type="datetime-local" 
                  value={dueDate} 
                  onChange={e => setDueDate(e.target.value)} 
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Posting...' : 'Post Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
