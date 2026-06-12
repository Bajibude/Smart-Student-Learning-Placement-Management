import React, { useEffect, useState, useContext } from 'react'
import { useParams } from 'react-router-dom'
import api from '../services/api'
import AuthContext from '../context/AuthContext'

export default function AssignmentDetail(){
  const { id } = useParams()
  const [assignment, setAssignment] = useState(null)
  const [content, setContent] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const { user } = useContext(AuthContext)

  const load = async () => { const res = await api.get(`/assignments/${id}`); setAssignment(res.data) }
  useEffect(()=>{ load() },[id])

  const submit = async (e) => {
    e.preventDefault()
    try{ await api.post(`/assignments/${id}/submit`, { content, fileUrl }); alert('Submitted'); load() }
    catch(e){ alert(e?.response?.data?.msg || 'Submit failed') }
  }

  if(!assignment) return <div>Loading...</div>
  return (
    <div>
      <h2>{assignment.title}</h2>
      <p>{assignment.description}</p>
      <p>Due: {assignment.dueDate ? new Date(assignment.dueDate).toLocaleString() : '—'}</p>

      {user?.role === 'student' && (
        <form onSubmit={submit}>
          <textarea value={content} onChange={e=>setContent(e.target.value)} placeholder="Your answer" />
          <input value={fileUrl} onChange={e=>setFileUrl(e.target.value)} placeholder="File URL (optional)" />
          <button type="submit">Submit Assignment</button>
        </form>
      )}

      <h3>Submissions</h3>
      <ul>
        {assignment.submissions?.map(s => (
          <li key={s._id}>{s.student} — grade: {s.grade ?? 'n/a'} — {s.content}</li>
        ))}
      </ul>
    </div>
  )
}
