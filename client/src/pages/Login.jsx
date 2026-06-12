import React, { useState, useContext } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import AuthContext from '../context/AuthContext'

export default function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    if (e) e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err?.response?.data?.msg || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoLogin = async (demoEmail) => {
    setError('')
    setLoading(true)
    try {
      await login(demoEmail, 'password123')
      navigate('/')
    } catch (err) {
      setError(`Demo user not found. Please register ${demoEmail.split('@')[0]} first!`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card glass">
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Sign in to your learning dashboard</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit} className="auth-form">
          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="name@institute.com" 
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••" 
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>

        <div className="demo-section">
          <p className="demo-title">Quick Demo Login</p>
          <div className="demo-buttons">
            <button onClick={() => handleDemoLogin('student@capstone.com')} className="btn btn-secondary btn-sm">
              Student Demo
            </button>
            <button onClick={() => handleDemoLogin('trainer@capstone.com')} className="btn btn-secondary btn-sm">
              Trainer Demo
            </button>
            <button onClick={() => handleDemoLogin('admin@capstone.com')} className="btn btn-secondary btn-sm">
              Admin Demo
            </button>
          </div>
          <p className="demo-help">* Make sure to register them first with password "password123" if database is empty!</p>
        </div>
      </div>
    </div>
  )
}
