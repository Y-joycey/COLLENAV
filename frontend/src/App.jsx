import { useState, useEffect, useCallback } from 'react'
import './App.css'
import floorPlan from './floor-plan.png'
import { translations } from './translations'
import AiAssistant from './AiAssistant'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'

function buildTurnDirections(route, coordinates, t) {
  if (!route || route.length < 2) return []

  const steps = [t.startAt(route[0])]

  for (let i = 1; i < route.length - 1; i++) {
    const prev = coordinates[route[i - 1]]
    const curr = coordinates[route[i]]
    const next = coordinates[route[i + 1]]

    if (!prev || !curr || !next) {
      steps.push(t.passThrough(route[i]))
      continue
    }

    const v1x = curr[0] - prev[0]
    const v1y = curr[1] - prev[1]
    const v2x = next[0] - curr[0]
    const v2y = next[1] - curr[1]

    const cross = v1x * v2y - v1y * v2x
    const dot = v1x * v2x + v1y * v2y
    const angleDeg = (Math.atan2(cross, dot) * 180) / Math.PI

    if (angleDeg > 35 && angleDeg <= 145) {
      steps.push(t.turnRight(route[i], route[i + 1]))
    } else if (angleDeg < -35 && angleDeg >= -145) {
      steps.push(t.turnLeft(route[i], route[i + 1]))
    } else if (Math.abs(angleDeg) > 145) {
      steps.push(t.turnAround(route[i], route[i + 1]))
    } else {
      steps.push(t.goStraight(route[i], route[i + 1]))
    }
  }

  steps.push(t.arriveAt(route[route.length - 1]))
  return steps
}

function App() {
  const [lang, setLang] = useState('en')
  const t = translations[lang] || translations.en

  const [locations, setLocations] = useState([])
  const [coordinates, setCoordinates] = useState({})
  const [start, setStart] = useState('')
  const [destination, setDestination] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [routeData, setRouteData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [findingRoute, setFindingRoute] = useState(false)
  const [error, setError] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)
  const [qrDetected, setQrDetected] = useState(false)
  const [is3D, setIs3D] = useState(false)
  const calculateRoute = useCallback(async (fromLoc, toLoc) => {
    setError('')
    setRouteData(null)
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)

    if (!fromLoc || !toLoc) {
      setError('Please select both locations.')
      return
    }
    if (fromLoc === toLoc) {
      setError('Starting point and destination must be different.')
      return
    }

    setFindingRoute(true)
    try {
      const response = await fetch(`${API_URL}/api/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ start: fromLoc, destination: toLoc })
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || 'Unable to find a route.')
      }
      setRouteData(data)
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setFindingRoute(false)
    }
  }, [])

  useEffect(() => {
    async function fetchData() {
      try {
        const [locationsResponse, coordinatesResponse] = await Promise.all([
          fetch(`${API_URL}/api/locations`),
          fetch(`${API_URL}/api/coordinates`)
        ])

        if (!locationsResponse.ok || !coordinatesResponse.ok) {
          throw new Error('Could not retrieve navigation data.')
        }

        const locationsData = await locationsResponse.json()
        const coordinatesData = await coordinatesResponse.json()
        const fetchedLocs = locationsData.locations || []

        setLocations(fetchedLocs)
        setCoordinates(coordinatesData.coordinates || {})

        const params = new URLSearchParams(window.location.search)
        const urlStart = params.get('start')
        const urlDest = params.get('destination')

        const matchedStart = fetchedLocs.find(
          (l) => l.toLowerCase() === urlStart?.toLowerCase()
        )
        const matchedDest = fetchedLocs.find(
          (l) => l.toLowerCase() === urlDest?.toLowerCase()
        )

        if (matchedStart) {
          setStart(matchedStart)
          setQrDetected(true)
          if (matchedDest && matchedDest !== matchedStart) {
            setDestination(matchedDest)
            calculateRoute(matchedStart, matchedDest)
          } else {
            setDestination('')
          }
        } else if (fetchedLocs.length > 0) {
          setStart(fetchedLocs[0])
          setDestination(fetchedLocs[1] || fetchedLocs[0])
        }
      } catch {
        setError(
          'Unable to connect to Flask. Please check whether the backend is running.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [calculateRoute])
  function handlePinClick(locationName) {
    setError('')
    setRouteData(null)

    if (!start || (start && destination && start !== destination)) {
      setStart(locationName)
      setDestination('')
    } else if (locationName !== start) {
      setDestination(locationName)
      calculateRoute(start, locationName)
    }
  }

  function handleSwapLocations() {
    setStart(destination)
    setDestination(start)
    setRouteData(null)
    setError('')
  }

  function handleFindRoute(event) {
    event.preventDefault()
    calculateRoute(start, destination)
  }

  function handleAiRoute(fromLoc, toLoc) {
    setStart(fromLoc)
    setDestination(toLoc)
    calculateRoute(fromLoc, toLoc)
  }

  function handleQuickDestination(targetLoc) {
    setDestination(targetLoc)
    if (start && start !== targetLoc) {
      calculateRoute(start, targetLoc)
    }
  }

  function handleSpeakDirections(steps) {
    if (!('speechSynthesis' in window)) return

    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      return
    }

    const utterance = new SpeechSynthesisUtterance(steps.join(' '))
    utterance.lang = lang === 'kn' ? 'kn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN'

    const voices = window.speechSynthesis.getVoices()
    const matchedVoice =
      voices.find((v) =>
        v.lang
          .toLowerCase()
          .includes(lang === 'kn' ? 'kn' : lang === 'hi' ? 'hi' : 'en-in')
      ) || voices.find((v) => v.lang.toLowerCase().includes('-in'))

    if (matchedVoice) {
      utterance.voice = matchedVoice
    }

    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  function handleShareRoute() {
    if (!routeData) return
    const url = new URL(window.location.origin + window.location.pathname)
    url.searchParams.set('start', routeData.start)
    url.searchParams.set('destination', routeData.destination)
    navigator.clipboard.writeText(url.toString())
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2500)
  }

  const filteredLocations = locations.filter((loc) =>
    loc.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const quickChips = locations
    .filter((loc) =>
      /office|library|lab|washroom|toilet|canteen|entrance|gate|principal|hall/i.test(
        loc
      )
    )
    .slice(0, 6)

  const routePoints =
    routeData?.route
      ?.map((location) => coordinates[location])
      .filter(
        (point) =>
          Array.isArray(point) &&
          point.length >= 2 &&
          point.every(Number.isFinite)
      ) || []

  const routeLine = routePoints
    .map((point) => `${point[0]},${point[1]}`)
    .join(' ')

  const walkingSeconds = routeData
    ? Math.max(1, Math.round(routeData.distance / 1.4))
    : 0
  const walkingTimeText =
    walkingSeconds >= 60
      ? `${Math.ceil(walkingSeconds / 60)} min`
      : `${walkingSeconds} sec`

  const turnDirections = routeData
    ? buildTurnDirections(routeData.route, coordinates, t)
    : []

  const activeStartRoom = start || locations[0] || 'Entrance 1'
  const roomLink =
    window.location.origin + '/?start=' + encodeURIComponent(activeStartRoom)
  const qrHost = ['https://api', 'qrserver', 'com'].join('.')
  const qrImageUrl =
    qrHost +
    '/v1/create-qr-code/?size=130x130&data=' +
    encodeURIComponent(roomLink)
  return (
    <main className="app-container">
      <header className="app-header">
        <div className="header-text">
          <h1>{t.appTitle}</h1>
          <p>{t.appSubtitle}</p>
        </div>

        <div className="header-controls">
          {qrDetected && <span className="qr-badge">{t.qrBadge}</span>}
          <label htmlFor="lang-select" className="lang-label">
            🌐 {t.languageLabel}:
          </label>
          <select
            id="lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="lang-select"
          >
            <option value="en">English</option>
            <option value="kn">ಕನ್ನಡ (Kannada)</option>
            <option value="hi">हिंदी (Hindi)</option>
          </select>
        </div>
      </header>

      <div className="floor-plan-container">
        <div className="floor-plan-top">
          <div>
            <h2>{t.floorPlanTitle}</h2>
            <p className="map-hint">{t.mapHint}</p>
          </div>
          <div className="legend">
            <span>
              <i className="dot start"></i> Start
            </span>
            <span>
              <i className="dot dest"></i> Destination
            </span>
            <button
              type="button"
              className="view-toggle-btn"
              onClick={() => setIs3D(!is3D)}
            >
              {is3D ? '🗺️ 2D Flat' : '🧊 3D View'}
            </button>
          </div>
        </div>

        <div className={`floor-plan-image-wrap ${is3D ? 'mode-3d' : ''}`}>
          <img
            src={floorPlan}
            alt="College Ground Floor Plan"
            className="floor-plan-image"
          />

          <svg
            className="route-overlay"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
          >
            {Object.entries(coordinates).map(([locName, point]) => {
              if (!Array.isArray(point) || point.length < 2) return null
              const isStart = locName === start
              const isDest = locName === destination

              return (
                <circle
                  key={locName}
                  cx={point[0]}
                  cy={point[1]}
                  r={isStart || isDest ? '12' : '8'}
                  fill={isStart ? '#16a34a' : isDest ? '#2563eb' : '#64748b'}
                  fillOpacity={isStart || isDest ? '1' : '0.65'}
                  stroke="white"
                  strokeWidth="2.5"
                  className="map-pin"
                  onClick={() => handlePinClick(locName)}
                >
                  <title>{locName}</title>
                </circle>
              )
            })}

            {routePoints.length > 1 && (
              <>
                <polyline
                  points={routeLine}
                  fill="none"
                  stroke="#e63946"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {routePoints.map((point, index) => (
                  <circle
                    key={`route-${index}`}
                    cx={point[0]}
                    cy={point[1]}
                    r="13"
                    fill={
                      index === 0
                        ? '#16a34a'
                        : index === routePoints.length - 1
                        ? '#2563eb'
                        : '#e63946'
                    }
                    stroke="white"
                    strokeWidth="4"
                  />
                ))}
              </>
            )}
          </svg>
        </div>
      </div>

      <div className="right-column">
        <section className="navigation-card">
          <h2>{t.findRouteTitle}</h2>
          <p>{t.findRouteSubtitle}</p>

          {quickChips.length > 0 && (
            <div className="quick-chips-section">
              <span className="chips-label">{t.quickPlacesTitle}:</span>
              <div className="chips-wrap">
                {quickChips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className={`quick-chip ${
                      destination === chip ? 'active' : ''
                    }`}
                    onClick={() => handleQuickDestination(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading ? (
            <p>Loading college locations...</p>
          ) : (
            <>
              <input
                type="text"
                className="search-input"
                placeholder={`🔍 ${t.searchPlaceholder}`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <form onSubmit={handleFindRoute}>
                <label htmlFor="start">{t.startLabel}</label>
                <select
                  id="start"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                >
                  <option value="" disabled>
                    {t.selectStart}
                  </option>
                  {(filteredLocations.length > 0
                    ? filteredLocations
                    : locations
                  ).map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  className="swap-button"
                  onClick={handleSwapLocations}
                  disabled={!start && !destination}
                >
                  {t.swapButton}
                </button>

                <label htmlFor="destination">{t.destLabel}</label>
                <select
                  id="destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                >
                  <option value="" disabled>
                    {t.selectDest}
                  </option>
                  {(filteredLocations.length > 0
                    ? filteredLocations
                    : locations
                  ).map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  disabled={findingRoute || locations.length < 2}
                >
                  {findingRoute ? t.findingButton : t.findButton}
                </button>
              </form>

              <p className="location-count">
                {locations.length} {t.locationsAvailable}
              </p>
            </>
          )}

          {error && <p className="error-message">{error}</p>}
          {routeData && (
            <div className="route-result">
              <div className="result-header">
                <h3>{t.routeFoundTitle}</h3>
                <div className="result-actions">
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => handleSpeakDirections(turnDirections)}
                  >
                    {isSpeaking ? t.stopListeningButton : t.listenButton}
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={handleShareRoute}
                  >
                    {copiedLink ? t.copiedButton : t.shareButton}
                  </button>
                </div>
              </div>

              <div className="route-stats">
                <span>
                  <strong>{t.fromLabel}:</strong> {routeData.start}
                </span>
                <span>
                  <strong>{t.toLabel}:</strong> {routeData.destination}
                </span>
                <span>
                  <strong>{t.distanceLabel}:</strong> {routeData.distance}{' '}
                  {t.metres} (~{walkingTimeText} {t.walk})
                </span>
              </div>

              <h4>{t.directionsTitle}</h4>
              <ol className="directions-list">
                {turnDirections.map((step, index) => (
                  <li key={`step-${index}`}>{step}</li>
                ))}
              </ol>

              {routePoints.length !== routeData.route.length && (
                <p className="error-message">
                  Some route locations are missing floor plan coordinates.
                </p>
              )}
            </div>
          )}
        </section>

        <section className="directory-card">
          <h3>📲 Room QR & Campus Info</h3>
          <p className="dir-subtitle">
            Scan to lock <strong>{activeStartRoom}</strong> as your starting
            point:
          </p>

          <div className="qr-box">
            <img src={qrImageUrl} alt="Room QR Code" className="qr-image" />
            <div className="qr-details">
              <span className="qr-room-name">{activeStartRoom}</span>
              <p>
                Place this QR code outside the room so visitors can navigate
                from here.
              </p>
            </div>
          </div>

          <div className="campus-hours">
            <h4>🕒 Ground Floor Timings</h4>
            <ul>
              <li>
                <span>Main Office & Principal</span>
                <strong>9:00 AM – 5:00 PM</strong>
              </li>
              <li>
                <span>Maths Lab & Classrooms</span>
                <strong>8:30 AM – 4:30 PM</strong>
              </li>
              <li>
                <span>Stationery Office</span>
                <strong>9:30 AM – 4:00 PM</strong>
              </li>
            </ul>
          </div>
        </section>
      </div>

      <AiAssistant
        locations={locations}
        currentStart={start}
        onSelectRoute={handleAiRoute}
        lang={lang}
        t={t}
      />

      <footer>
        <p>COLLENAV | Smart Campus Indoor Navigation</p>
      </footer>
    </main>
  )
}

export default App
