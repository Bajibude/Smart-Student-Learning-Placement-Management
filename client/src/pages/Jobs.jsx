import React, { useEffect, useState, useContext } from 'react'
import api from '../services/api'
import AuthContext from '../context/AuthContext'

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [resumeUrl, setResumeUrl] = useState('')
  const { user } = useContext(AuthContext)

  const load = async () => {
    const res = await api.get('/jobs')
    setJobs(res.data)
  }

  useEffect(() => { load() }, [])

  const apply = async (jobId) => {
    if (!user) return alert('Please login as student to apply')
    try {
      await api.post(`/jobs/${jobId}/apply`, { resumeUrl })
      alert('Applied')
      load()
    } catch (err) {
      alert(err?.response?.data?.msg || 'Apply failed')
    }
  }

  return (
    <div>
      <h2>Job Portal</h2>
      <div>
        <input placeholder="Resume URL" value={resumeUrl} onChange={e => setResumeUrl(e.target.value)} />
      </div>
      <ul>
        {jobs.map(j => (
          <li key={j._id} style={{ marginBottom: 12 }}>
            <strong>{j.title}</strong> — {j.company} ({j.location})
            <p>{j.description}</p>
            <button onClick={() => apply(j._id)}>Apply</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
