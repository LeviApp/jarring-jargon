import { useState } from 'react'
import Entry from "./components/Entry"
import logo from "./assets/JarringJargonLogo.png"
import "./App.css"
function App() {

  const [entries, setEntries] = useState([])
  const [specialty, setSpecialty] = useState("")
  const [complexText, setComplexText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const [uiMode, setUIMode] = useState(false)

  const SIMPLIFY_URL = import.meta.env.VITE_JARRING_JARGON_API_URL || 'http://localhost:8000/simplify';

  const simplifyJargon = async (context, jargon) => {
    const trimmed = jargon.trim()
    if (!trimmed || isLoading) return

    setIsLoading(true)
    setErrorMessage("")

    try {
      const response = await fetch(SIMPLIFY_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jargon: trimmed,
          context,
        }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        console.warn("Simplify request failed:", response.status, data?.detail || data)
        if (response.status === 429) {
          setErrorMessage("Rate limit reached. Please try again tomorrow.")
        } else {
          setErrorMessage("Could not simplify text right now. Please try again later.")
        }
        return
      }

      const items = Array.isArray(data?.simplified) ? data.simplified : []
      setEntries([...items])
    } catch (error) {
      console.error("Network error calling /simplify:", error)
      setErrorMessage("Unable to reach the server. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }



  return (
    <>
      <header>
        <img src={logo} alt="Jarring Jargon Logo" />
        {!uiMode && (
          <button onClick={() => setUIMode(!uiMode)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="#F8BE00">
              <polygon points="12,7 15.5,8.5 17,12 15.2,15.8 11.5,17 8,15.2 7,11.5 9,8.2" />
              <polygon points="12,1 13.2,5.5 10.8,5.5" />
              <polygon points="12,23 10.5,18.2 13.5,18.2" />
              <polygon points="1,12 5.8,10.5 5.5,13.2" />
              <polygon points="23,11.5 18.2,13.5 18.5,10.8" />
              <polygon points="4.2,4.2 8.2,6.8 6.5,8.5" />
              <polygon points="19.8,19.8 15.5,17.2 17.5,15.5" />
              <polygon points="19.5,4.5 17.2,8.5 15.5,6.8" />
              <polygon points="4.5,19.5 6.8,15.2 8.8,17" />
            </svg>
          </button>
        )
        }
        {uiMode && (
          <button onClick={() => setUIMode(!uiMode)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="black">
              <polygon points="14,2 7.5,5.5 4,12 7,18.5 14.5,22 20,19.5 14.5,19 10,15.5 9.5,10.5 12.5,6.5 18,4.5" />
            </svg>
          </button>
        )
        }
      </header>
      <div className='content'>
        <section className={`${uiMode ? "lightMode" : "darkMode"}`}>
          <div className='inputField'>
            <h2>Specialty</h2>
            <input onChange={(e) => setSpecialty(e.target.value)} type="text" />
          </div>
          <div className='inputField'>
            <h2>Complex Text</h2>
            <textarea onChange={(e) => setComplexText(e.target.value)} type="text" />
          </div>
          <div className="submitRow">
            <button
              className={isLoading ? "is-loading" : undefined}
              disabled={isLoading || !complexText.trim()}
              onClick={() => simplifyJargon(specialty, complexText)}
            >
              {isLoading ? "Simplifying..." : "Simplify"}
            </button>
            {errorMessage && (
              <p className="errorMessage" role="alert">
                {errorMessage}
              </p>
            )}
          </div>
        </section>
        <section className={`${uiMode ? "lightMode" : "darkMode"} solution`}>
          {isLoading && (
            <div className="loadingOverlay" role="status" aria-live="polite">
              <div className="loadingSpinner" aria-hidden="true" />
              <p>Loading...</p>
            </div>
          )}

          <div className={`solutionEntries ${isLoading ? "isDimmed" : ""}`}>
            {entries.map((entry, i) => {
              return (
                <Entry key={i} entry={entry} index={i + 1} />
              )
            })}
          </div>
        </section>
      </div>
    </>
  )
}

export default App;