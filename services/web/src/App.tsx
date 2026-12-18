import { useEffect, useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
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

  useEffect(() => {
    const controller = new AbortController()

    const loadData = async () => {
      setLoading(true)
      setError(null)

      try {
        const [usersResponse, incidentsResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/users`, { signal: controller.signal }),
          fetch(`${API_BASE_URL}/incidents`, { signal: controller.signal }),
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
        if (controller.signal.aborted) return

        setError(
          loadError instanceof Error
            ? loadError.message
            : 'An unexpected error occurred while loading CyberShield data.',
        )
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadData()
    return () => controller.abort()
  }, [])

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>User List</h1>
          {loading && <p role="status">Loading CyberShield data…</p>}
          {error && (
            <p className="api-error" role="alert">
              Unable to load CyberShield data: {error} Check the API service and
              its VITE_API_BASE_URL configuration, then refresh the page.
            </p>
          )}
          {!loading && !error && (
            <ul>
              {users.length > 0 ? (
                users.map((user) => <li key={user.id}>{user.name}</li>)
              ) : (
                <li>No users found.</li>
              )}
            </ul>
          )}
          <h1>Incident List</h1>
          {!loading && !error && (
            <ul>
              {incidents.length > 0 ? (
                incidents.map((incident) => (
                  <li key={incident.id}>{incident.description}</li>
                ))
              ) : (
                <li>No incidents found.</li>
              )}
            </ul>
          )}
        </div>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank" rel="noreferrer">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank" rel="noreferrer">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank" rel="noreferrer">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank" rel="noreferrer">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank" rel="noreferrer">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank" rel="noreferrer">
                <svg className="button-icon" role="presentation" aria-hidden="true">
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
