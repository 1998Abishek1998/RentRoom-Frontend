import { useDispatch, useSelector } from 'react-redux';
import { Link, Outlet } from 'react-router-dom';
import { RootState } from '../../store';
import { LOG_OUT } from '../../redux/actions/Auth/actionTypes';

// Plain HTML on purpose: this renders on every page, including /login, which must stay small
const AppLayout = () => {
  const token = useSelector((state: RootState) => state.auth.token)
  const dispatch = useDispatch()

  return (
    <>
      <header className="app-header">
        <Link to="/rooms" className="brand">RentRoom</Link>
        <nav>
          {token
            ? <><Link to="/rooms/new" className="btn">List a room</Link> <button className="btn" onClick={() => dispatch({ type: LOG_OUT, payload: null })}>Log out</button></>
            : <><Link to="/signup" className="btn">Sign up</Link> <Link to="/login" className="btn">Log in</Link></>}
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  )
}

export default AppLayout;
