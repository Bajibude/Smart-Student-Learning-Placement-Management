import React, { useState, useContext } from 'react'
import api from '../services/api'
import AuthContext from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function PostJob(){
  const { user } = useContext(AuthContext)
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!user || (user.role !== 'trainer' && user.role !== 'admin')) return alert('Unauthorized')
    try {
      await api.post('/jobs', { title, company, location, description })
      alert('Job posted')
      navigate('/jobs')
    } catch (err) {
      alert(err?.response?.data?.msg || 'Post failed')
    }
  }

  return (
    <div>
      <h2>Post a Job</h2>
      <form onSubmit={submit}>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Job title" />
        <input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Company" />
        <input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Location" />
        <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" />
        <button type="submit">Post Job</button>
      </form>
    </div>
  )
}
