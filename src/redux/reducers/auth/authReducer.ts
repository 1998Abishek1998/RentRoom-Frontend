import { LOGIN_SUCCESS, AUTH_ERROR, USER_LOADED, LOG_OUT } from '../../actions/Auth/actionTypes';
import { clearStorage, getLocalStorage, setLocalStorage } from '../../../utils/localStorage';
import { ACCESS_TOKEN } from '../../../configs/constants';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: any;
  error: string | null;
}

// Read once at startup so a reload keeps the user logged in
const savedToken: string | null = getLocalStorage(ACCESS_TOKEN);

// After a reload only the token is saved; its claims (id, role) are enough to show owner controls
const claims = (token: string | null) => {
  try { return token && JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) } catch { return null }
}

const initialState: AuthState = {
  isAuthenticated: !!savedToken,
  token: savedToken,
  user: claims(savedToken) || null,
  error: null,
};

const AuthReducer = (state = initialState, action: Action): AuthState => {
  const { type, payload } = action;

  switch (type) {
    // payload is the login/signup response data: the user's fields plus `token`
    case LOGIN_SUCCESS: {
      const { token, ...user } = payload;
      setLocalStorage(ACCESS_TOKEN, token)
      return {
        ...state,
        isAuthenticated: true,
        token,
        user,
        error: null,
      };
    }

    case USER_LOADED:
      return {
        ...state,
        isAuthenticated: true,
        user: payload,
        error: null,
      };

    case AUTH_ERROR:
    case LOG_OUT:
      clearStorage();
      return {
        ...state,
        isAuthenticated: false,
        token: null,
        user: null,
        error: payload?.message ?? null,
      };
    default:
      return state;
  }
};

export default AuthReducer;
