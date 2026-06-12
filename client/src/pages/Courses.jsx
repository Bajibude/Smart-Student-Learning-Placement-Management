import React, { useEffect, useState, useContext } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import AuthContext from '../context/AuthContext'

export default function Courses() {
  const { user } = useContext(AuthContext)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [createError, setCreateError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadCourses = async () => {
    setLoading(true)
    try {
      const res = await api.get('/courses')
      setCourses(res.data)
    } catch (err) {
      console.error('Failed to load courses:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    setCreateError('')
    setSubmitting(true)
    try {
      await api.post('/courses', { title, description })
      setTitle('')
      setDescription('')
      setIsModalOpen(false)
      loadCourses()
    } catch (err) {
      setCreateError(err?.response?.data?.msg || 'Failed to create course')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course and all its assignments?')) return
    try {
      await api.delete(`/courses/${courseId}`)
      loadCourses()
    } catch (err) {
      alert(err?.response?.data?.msg || 'Failed to delete course')
    }
  }

  return (
    <div>
      <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Courses Catalog</h1>
          <p>Explore specialized syllabus and placement training programs</p>
        </div>
        {user && (user.role === 'trainer' || user.role === 'admin') && (
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
            + Create Course
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
          <p>Loading course catalogue...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="glass" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <h3>No Courses Found</h3>
          <p style={{ marginTop: '0.5rem' }}>Get started by creating the first training program!</p>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {courses.map(c => (
            <div key={c._id} className="glass info-card" style={{ gap: '1.25rem', height: '100%', minHeight: '220px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <span className="badge badge-student" style={{ fontSize: '0.65rem' }}>Program</span>
                  {user && (user.role === 'admin' || String(c.trainer?._id || c.trainer) === String(user.id)) && (
                    <button 
                      onClick={() => handleDeleteCourse(c._id)} 
                      className="btn btn-danger btn-sm"
                      style={{ padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.7rem' }}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                  <Link to={`/courses/${c._id}`}>{c.title}</Link>
                </h3>
                <p style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {c.description || 'No description provided for this course.'}
                </p>
              </div>
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Trainer: <strong>{c.trainer?.name || 'TBD'}</strong>
                </span>
                <Link to={`/courses/${c._id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.3rem 0.6rem' }}>
                  View Syllabus →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>Create New Course</h3>
              <button onClick={() => setIsModalOpen(false)} className="modal-close">×</button>
            </div>
            
            {createError && <div className="alert alert-error">{createError}</div>}

            <form onSubmit={handleCreateCourse}>
              <div className="form-group">
                <label>Course Title</label>
                <input 
                  value={title} 
                  onChange={e => setTitle(e.target.value)} 
                  placeholder="e.g. Full-Stack Web Development" 
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  placeholder="Provide an overview of the course syllabus and outcomes..." 
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
