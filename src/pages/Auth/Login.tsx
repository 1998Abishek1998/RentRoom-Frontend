import { FormEvent, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../../api'
import { LOGIN_SUCCESS } from '../../redux/actions/Auth/actionTypes'

// Plain HTML form, no antd, to keep /login under its JS budget (scripts/check-size.mjs)
const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [error, setError] = useState<string>()
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setLoading(true)
    setError(undefined)
    try {
      const { data } = await api('/auth/login', { username: form.get('username'), password: form.get('password') })
      dispatch({ type: LOGIN_SUCCESS, payload: data })
      navigate(state?.from ?? '/rooms', { replace: true })
    } catch (e) {
      setError((e as Error).message)
      setLoading(false)
    }
  }

  return (
    <form className="form-page" onSubmit={onSubmit}>
      <h1>Login</h1>
      {error && <p role="alert" className="error">{error}</p>}
      <label>
        Username, email or phone
        <input name="username" required autoComplete="username" />
      </label>
      <label>
        Password
        <input name="password" type="password" required autoComplete="current-password" />
      </label>
      <button className="btn primary" disabled={loading}>{loading ? 'Logging in…' : 'Log in'}</button>
      <p>No account? <Link to="/signup">Sign up</Link></p>
    </form>
  )
}

export default Login
