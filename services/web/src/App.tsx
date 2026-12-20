import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

type User = {
  id: number
  name: string
  role?: string
}

type Incident = {
  id: number
  description: string
  severity?: string
  status?: string
}

type HealthResponse = {
  message?: string
  status?: string
  users_count?: number
  incidents_count?: number
}

type TabKey = 'overview' | 'incidents' | 'users' | 'health'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ||
  (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000')

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [users, setUsers] = useState<User[]>([])
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newSeverity, setNewSeverity] = useState('Medium')
  const [newStatus, setNewStatus] = useState('Open')
  const [submitting, setSubmitting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const loadData = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)

    try {
      const [usersRes, incidentsRes, healthRes] = await Promise.all([
        fetch(`${API_BASE_URL}/users`, { signal }),
        fetch(`${API_BASE_URL}/incidents`, { signal }),
        fetch(`${API_BASE_URL}/health`, { signal }),
      ])

      if (!usersRes.ok || !incidentsRes.ok) {
        throw new Error('The API returned an unsuccessful response.')
      }

      const [usersData, incidentsData] = await Promise.all([
        usersRes.json() as Promise<User[]>,
        incidentsRes.json() as Promise<Incident[]>,
      ])

      setUsers(usersData)
      setIncidents(incidentsData)
      if (healthRes.ok) {
        setHealth((await healthRes.json()) as HealthResponse)
      }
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

  const filteredIncidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return incidents
    return incidents.filter(
      (item) =>
        item.description.toLowerCase().includes(query) ||
        (item.severity ?? '').toLowerCase().includes(query) ||
        (item.status ?? '').toLowerCase().includes(query),
    )
  }, [incidents, searchQuery])

  const handleCreateIncident = async (event: FormEvent) => {
    event.preventDefault()
    const trimmed = newDescription.trim()
    if (trimmed.length < 3) {
      setActionError('Please enter at least 3 characters for the incident description.')
      return
    }

    setSubmitting(true)
    setActionError(null)

    try {
      const response = await fetch(`${API_BASE_URL}/incidents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: trimmed,
          severity: newSeverity,
          status: newStatus,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to log incident.')
      }

      const created = (await response.json()) as Incident
      setIncidents((prev) => [...prev, created])
      setNewDescription('')
      setNewSeverity('Medium')
      setNewStatus('Open')
    } catch (submitError) {
      setActionError(
        submitError instanceof Error ? submitError.message : 'Unable to create incident.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteIncident = async (id: number) => {
    setActionError(null)
    try {
      const response = await fetch(`${API_BASE_URL}/incidents/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok && response.status !== 204) {
        throw new Error('Failed to delete incident.')
      }
      setIncidents((prev) => prev.filter((item) => item.id !== id))
    } catch (deleteError) {
      setActionError(
        deleteError instanceof Error ? deleteError.message : 'Unable to delete incident.',
      )
    }
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'incidents', label: `Incidents (${incidents.length})` },
    { key: 'users', label: `Users (${users.length})` },
    { key: 'health', label: 'API Health' },
  ]

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Security Operations Center</p>
          <h1>CyberShield AI</h1>
          <p className="subtitle">
            Monitor active security incidents, manage SOC alerts, and inspect API health.
          </p>
        </div>
        <div className="header-actions">
          <span
            className={`status-pill ${
              error ? 'status-error' : loading ? 'status-loading' : 'status-ok'
            }`}
          >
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

      <nav className="tabs-bar" aria-label="Dashboard sections">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tab-btn ${activeTab === tab.key ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="dashboard-main">
        {error && (
          <div className="alert-banner" role="alert">
            <strong>Unable to load CyberShield data:</strong> {error} Check the API service and{' '}
            <code>VITE_API_BASE_URL</code> configuration, then retry.
          </div>
        )}

        {actionError && (
          <div className="alert-banner" role="alert">
            {actionError}
          </div>
        )}

        {activeTab === 'overview' && (
          <>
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
                <div className="panel-header">
                  <h2>Recent Incidents</h2>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setActiveTab('incidents')}
                  >
                    Manage →
                  </button>
                </div>
                {loading ? (
                  <p className="muted" role="status">Loading incidents…</p>
                ) : incidents.length > 0 ? (
                  <ul className="item-list">
                    {incidents.map((incident) => (
                      <li key={incident.id} className="list-item">
                        <span className="badge">#{incident.id}</span>
                        <span className="item-text">{incident.description}</span>
                        {incident.severity && (
                          <span className="tag">{incident.severity}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">No incidents found.</p>
                )}
              </article>

              <article className="panel">
                <div className="panel-header">
                  <h2>Authorized Users</h2>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setActiveTab('users')}
                  >
                    View all →
                  </button>
                </div>
                {loading ? (
                  <p className="muted" role="status">Loading users…</p>
                ) : users.length > 0 ? (
                  <ul className="item-list">
                    {users.map((user) => (
                      <li key={user.id} className="list-item">
                        <span className="badge">ID {user.id}</span>
                        <span className="item-text">{user.name}</span>
                        {user.role && <span className="tag">{user.role}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">No users found.</p>
                )}
              </article>
            </section>
          </>
        )}

        {activeTab === 'incidents' && (
          <section className="panel">
            <h2>Log New Incident</h2>
            <form className="incident-form" onSubmit={(e) => void handleCreateIncident(e)}>
              <input
                type="text"
                className="text-input"
                placeholder="Describe security incident (e.g. Repeated failed SSH logins)"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                required
              />
              <select
                className="select-input"
                value={newSeverity}
                onChange={(e) => setNewSeverity(e.target.value)}
                aria-label="Severity"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
              <select
                className="select-input"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                aria-label="Status"
              >
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
              <button type="submit" className="primary-btn" disabled={submitting}>
                {submitting ? 'Adding…' : '+ Log Incident'}
              </button>
            </form>

            <div className="panel-header" style={{ marginTop: '1.5rem' }}>
              <h2>All Incidents ({filteredIncidents.length})</h2>
              <input
                type="search"
                className="search-input"
                placeholder="Filter incidents…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Filter incidents"
              />
            </div>

            {filteredIncidents.length > 0 ? (
              <ul className="item-list">
                {filteredIncidents.map((incident) => (
                  <li key={incident.id} className="list-item">
                    <span className="badge">#{incident.id}</span>
                    <span className="item-text">{incident.description}</span>
                    {incident.severity && <span className="tag">{incident.severity}</span>}
                    {incident.status && <span className="tag tag-status">{incident.status}</span>}
                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => void handleDeleteIncident(incident.id)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No matching incidents found.</p>
            )}
          </section>
        )}

        {activeTab === 'users' && (
          <section className="panel">
            <h2>Authorized SOC Users</h2>
            {users.length > 0 ? (
              <ul className="item-list">
                {users.map((user) => (
                  <li key={user.id} className="list-item">
                    <span className="badge">ID {user.id}</span>
                    <span className="item-text">{user.name}</span>
                    {user.role && <span className="tag">{user.role}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No users found.</p>
            )}
          </section>
        )}

        {activeTab === 'health' && (
          <section className="panel">
            <h2>API Health Check</h2>
            <p className="muted" style={{ marginBottom: '1rem' }}>
              Target: <code>{API_BASE_URL}/health</code>
            </p>
            <pre className="json-box">
              {health ? JSON.stringify(health, null, 2) : 'No health response received yet.'}
            </pre>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
