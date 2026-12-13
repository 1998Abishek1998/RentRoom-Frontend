import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../api'
import LocationFields from '../LocationFields'

// After creating, the room page opens, where the owner can add a photo
const CreateRoom = () => {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setLoading(true)
    setError(undefined)
    try {
      const { data } = await api('/room', {
        ...f, price: Number(f.price), lat: Number(f.lat), lng: Number(f.lng), isParkingAvailable: f.isParkingAvailable === 'on',
        roomType: '1', // ponytail: the only room type in the DB; add a select when there are more
      })
      navigate(`/rooms/${data.room}`)
    } catch (e) {
      setError((e as Error).message)
      setLoading(false)
    }
  }

  return (
    <form className="form-page" onSubmit={onSubmit}>
      <h1>List a room</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <label>Title <input name="roomName" required /></label>
      <label>Description <textarea name="description" required rows={4} /></label>
      <label>Price per month (Rs.) <input name="price" type="number" min="0" step="1" required /></label>
      <label>Contact phone <input name="phoneNumber" type="tel" required pattern="\d{10}" title="10 digits" /></label>
      <label>Address <input name="address" required /></label>
      <LocationFields />
      <label className="check"><input name="isParkingAvailable" type="checkbox" /> Parking available</label>
      <button className="btn primary" disabled={loading}>{loading ? 'Saving…' : 'Create room'}</button>
    </form>
  )
}

export default CreateRoom
