import { FormEvent, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { LOGIN_SUCCESS } from '../../redux/actions/Auth/actionTypes'
import LocationFields from '../LocationFields'

// Plain HTML like Login; the API checks every field and its message is shown as is
const Signup = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setLoading(true)
    setError(undefined)
    try {
      // The signup response is the same as login's: the user plus a token
      const { data } = await api('/auth/signup', { ...f, lat: Number(f.lat), lng: Number(f.lng), isUser: true })
      dispatch({ type: LOGIN_SUCCESS, payload: data })
      navigate('/rooms', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setLoading(false)
    }
  }

  return (
    <form className="form-page" onSubmit={onSubmit}>
      <h1>Sign up</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <label>Username <input name="username" required pattern="\S+" title="No spaces" autoComplete="username" /></label>
      <label>First name <input name="firstName" required autoComplete="given-name" /></label>
      <label>Last name <input name="lastName" required autoComplete="family-name" /></label>
      <label>Email <input name="email" type="email" required autoComplete="email" /></label>
      <label>Phone <input name="phoneNumber" type="tel" required pattern="\d{10}" title="10 digits" autoComplete="tel" /></label>
      <label>
        Password <small>at least 7 characters, ending in a number</small>
        <input name="password" type="password" required minLength={7} autoComplete="new-password" />
      </label>
      <label>Citizenship number <input name="citizenshipNumber" required /></label>
      <label>Address <input name="address" required autoComplete="street-address" /></label>
      <LocationFields />
      <button className="btn primary" disabled={loading}>{loading ? 'Signing up…' : 'Sign up'}</button>
      <p>Have an account? <Link to="/login">Log in</Link></p>
    </form>
  )
}

export default Signup
