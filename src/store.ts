import { legacy_createStore as createStore } from 'redux'
import  rootReducer  from './redux/reducers'
import { useDispatch } from 'react-redux'

const store = createStore(rootReducer)

export type AppDispatch = typeof store.dispatch
export const useAppDispatch: () => AppDispatch = useDispatch

export type RootState = ReturnType<typeof store.getState>

export default store
