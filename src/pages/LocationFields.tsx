import { useState } from 'react'

// Latitude and longitude inputs (the API requires both), with a button that fills them from the device
const LocationFields = () => {
  const [pos, setPos] = useState({ lat: '', lng: '' })
  const [error, setError] = useState<string>()

  const locate = () => navigator.geolocation.getCurrentPosition(
    p => { setPos({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) }); setError(undefined) },
    e => setError(e.message || 'Could not get your location'),
  )

  return (
    <fieldset>
      <legend>Location</legend>
      <label>Latitude <input name="lat" type="number" step="any" min="-90" max="90" required value={pos.lat} onChange={e => setPos({ ...pos, lat: e.target.value })} /></label>
      <label>Longitude <input name="lng" type="number" step="any" min="-180" max="180" required value={pos.lng} onChange={e => setPos({ ...pos, lng: e.target.value })} /></label>
      <button type="button" className="btn" onClick={locate}>Use my location</button>
      {error && <p role="alert" className="error">{error}</p>}
    </fieldset>
  )
}

export default LocationFields
