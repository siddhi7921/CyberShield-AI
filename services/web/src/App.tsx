import { useCallback, useEffect, useState } from 'react'
import './App.css'

type User = {
  id: number
  name: string
}

type Incident = {
  id: number
  description: string
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000')

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)

    try {
      const [usersResponse, incidentsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/users`, { signal }),
        fetch(`${API_BASE_URL}/incidents`, { signal }),
      ])

      if (!usersResponse.ok || !incidentsResponse.ok) {
        throw new Error('The API returned an unsuccessful response.')
      }

      const [usersData, incidentsData] = await Promise.all([
        usersResponse.json() as Promise<User[]>,
        incidentsResponse.json() as Promise<Incident[]>,
      ])

      setUsers(usersData)
      setIncidents(incidentsData)
    } catch (loadError) {
      if (signal?.aborted) return

      setError(
        loadError instanceof Error
          ? loadError.message
          : 'An unexpected error occurred while loading CyberShield data.',
      )
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void loadData(controller.signal)
    return () => controller.abort()
  }, [loadData])

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Security Operations Center</p>
          <h1>CyberShield AI</h1>
          <p className="subtitle">
            Monitor active security incidents and authorized SOC team members.
          </p>
        </div>
        <div className="header-actions">
          <span className={`status-pill ${error ? 'status-error' : loading ? 'status-loading' : 'status-ok'}`}>
            {error ? 'API Unreachable' : loading ? 'Syncing…' : 'API Connected'}
          </span>
          <button
            type="button"
            className="refresh-btn"
            onClick={() => void loadData()}
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        {error && (
          <div className="alert-banner" role="alert">
            <strong>Unable to load CyberShield data:</strong> {error}{' '}
            Check the API service and <code>VITE_API_BASE_URL</code> configuration, then retry.
          </div>
        )}

        <section className="metrics-grid" aria-label="Summary metrics">
          <article className="metric-card">
            <span className="metric-label">Active Incidents</span>
            <strong className="metric-value">{loading ? '—' : incidents.length}</strong>
          </article>
          <article className="metric-card">
            <span className="metric-label">SOC Team Members</span>
            <strong className="metric-value">{loading ? '—' : users.length}</strong>
          </article>
          <article className="metric-card">
            <span className="metric-label">API Endpoint</span>
            <strong className="metric-value metric-mono">{API_BASE_URL}</strong>
          </article>
        </section>

        <section className="panels-grid">
          <article className="panel">
            <h2>Incidents</h2>
            {loading ? (
              <p className="muted" role="status">Loading incidents…</p>
            ) : error ? (
              <p className="muted">No data available while API is unreachable.</p>
            ) : incidents.length > 0 ? (
              <ul className="item-list">
                {incidents.map((incident) => (
                  <li key={incident.id} className="list-item">
                    <span className="badge">#{incident.id}</span>
                    <span>{incident.description}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No incidents found.</p>
            )}
          </article>

          <article className="panel">
            <h2>Authorized Users</h2>
            {loading ? (
              <p className="muted" role="status">Loading users…</p>
            ) : error ? (
              <p className="muted">No data available while API is unreachable.</p>
            ) : users.length > 0 ? (
              <ul className="item-list">
                {users.map((user) => (
                  <li key={user.id} className="list-item">
                    <span className="badge">ID {user.id}</span>
                    <span>{user.name}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No users found.</p>
            )}
          </article>
        </section>
      </main>
    </div>
  )
}

export default App
