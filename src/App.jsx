import { useState } from 'react'
import Entry from "./components/Entry"
import logo from "./assets/JarringJargonLogo.png"
import "./App.css"

function App() {

  const [entries, setEntries] = useState([])
  const [notice, setNotice] = useState("")
  const [specialty, setSpecialty] = useState("")
  const [complexText, setComplexText] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [hasSearched, setHasSearched] = useState(false)
  const [uiMode, setUIMode] = useState(false)

  const SIMPLIFY_URL = import.meta.env.VITE_JARRING_JARGON_API_URL || 'http://localhost:8000/simplify';

  // 1. NEW: Character limits & live validation right above simplifyJargon
  const MAX_JARGON = 3000
  const MAX_CONTEXT = 300

  const trimmedLength = complexText.trim().length
  const jargonExcess = trimmedLength - MAX_JARGON
  const contextExcess = specialty.length - MAX_CONTEXT
  const isOverLimit = jargonExcess > 0 || contextExcess > 0

  const lengthError =
    jargonExcess > 0
      ? `Complex Text is ${jargonExcess.toLocaleString()} character${jargonExcess === 1 ? "" : "s"} too long (${trimmedLength.toLocaleString()} / ${MAX_JARGON.toLocaleString()}).`
      : contextExcess > 0
      ? `Specialty is ${contextExcess.toLocaleString()} character${contextExcess === 1 ? "" : "s"} too long (${specialty.length.toLocaleString()} / ${MAX_CONTEXT.toLocaleString()}).`
      : ""

  const displayedError = lengthError || errorMessage

  const simplifyJargon = async (context, jargon) => {
    const trimmed = jargon.trim()
    // 2. UPDATED: Also stop if isOverLimit is true
    if (!trimmed || isLoading || isOverLimit) return

    setIsLoading(true)
    setErrorMessage("")
    setNotice("")

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 35000)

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
        signal: controller.signal,
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        console.warn("Simplify request failed:", response.status, data?.detail || data)
        if (response.status === 429) {
          setErrorMessage("Rate limit reached. Please try again tomorrow.")
        } else if (response.status === 422) {
          // 3. NEW: Handle backend 422 validation error if triggered
          setErrorMessage("Input exceeds the maximum allowed character length.")
        } else {
          setErrorMessage("Could not simplify text right now. Please try again later.")
        }
        return
      }

      const items = Array.isArray(data?.simplified) ? data.simplified : []
      setHasSearched(true)
      setEntries([...items])
      setNotice(typeof data?.notice === "string" ? data.notice.trim() : "")
    } catch (error) {
      if (error?.name === "AbortError") {
        console.warn("Simplify request timed out after 35s")
        setErrorMessage("Request timed out. Please try again.")
      } else {
        console.error("Network error calling /simplify:", error)
        setErrorMessage("Unable to reach the server. Please try again later.")
      }
    } finally {
      clearTimeout(timeoutId)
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
        )}
        {uiMode && (
          <button onClick={() => setUIMode(!uiMode)}>
            <svg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="black">
              <polygon points="14,2 7.5,5.5 4,12 7,18.5 14.5,22 20,19.5 14.5,19 10,15.5 9.5,10.5 12.5,6.5 18,4.5" />
            </svg>
          </button>
        )}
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
            {/* 4. UPDATED: Disable when isOverLimit, and show displayedError */}
            <button
              className={isLoading ? "is-loading" : undefined}
              disabled={isLoading || !trimmedLength || isOverLimit}
              onClick={() => simplifyJargon(specialty, complexText)}
            >
              {isLoading ? "Simplifying..." : "Simplify"}
            </button>
            {displayedError && (
              <p className="errorMessage" role="alert">
                {displayedError}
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

          {/* 5. UPDATED: Use !displayedError here too */}
          {!isLoading && !displayedError && !notice && hasSearched && entries.length === 0 && (
            <p className="noticeBanner" role="status" aria-live="polite">
              Please try again. Enter a specialized term, technical phrase, or complex passage.
            </p>
          )}

          <div className={`solutionEntries ${isLoading ? "isDimmed" : ""}`}>
            {!isLoading && notice && (
              <div className="noticeBanner" role="status" aria-live="polite">
                {notice}
              </div>
            )}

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