import type React from 'react';
import { test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';

const json = (data: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(data), { status }))
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { exact: false }), { target: { value } })

const renderAt = async (path: string, Page: () => React.JSX.Element) => {
  const { default: store } = await import('../store');
  const router = createMemoryRouter([{ path, element: <Page /> }, { path: '*', element: <p>went to {'somewhere'}</p> }], { initialEntries: [path] })
  render(<Provider store={store}><RouterProvider router={router} /></Provider>)
  return { store, router }
}

test('signup sends numbers for the location, then logs the user in', async () => {
  const fetch = vi.fn((_url: string, _init?: RequestInit) => json({ data: { id: 7, role: 'user', token: 'tok' } }))
  vi.stubGlobal('fetch', fetch)
  const { default: Signup } = await import('../pages/Auth/Signup')
  const { store, router } = await renderAt('/signup', Signup)

  for (const [label, value] of [['Username', 'amy'], ['First name', 'A'], ['Last name', 'B'], ['Email', 'a@b.co'], ['Phone', '9800000000'],
    ['Password', 'secret12'], ['Citizenship number', '1-2'], ['Address', 'ktm'], ['Latitude', '27.7'], ['Longitude', '85.3']]) fill(label, value)
  fireEvent.submit(screen.getByRole('button', { name: 'Sign up' }).closest('form')!)

  await screen.findByText('went to somewhere')
  expect(router.state.location.pathname).toBe('/rooms')
  expect(fetch.mock.calls[0][0]).toBe('/api/auth/signup')
  expect(JSON.parse(fetch.mock.calls[0][1]!.body as string)).toMatchObject({ username: 'amy', lat: 27.7, lng: 85.3, isUser: true })
  expect(store.getState().auth).toMatchObject({ token: 'tok', user: { id: 7 } })
})

test('creating a room posts it and opens its page', async () => {
  const fetch = vi.fn((_url: string, _init?: RequestInit) => json({ data: { room: 42 } }))
  vi.stubGlobal('fetch', fetch)
  const { default: CreateRoom } = await import('../pages/Rooms/CreateRoom')
  const { router } = await renderAt('/rooms/new', CreateRoom)

  for (const [label, value] of [['Title', 'Sunny'], ['Description', 'd'], ['Price', '5000'], ['Contact phone', '9800000000'],
    ['Address', 'ktm'], ['Latitude', '27.7'], ['Longitude', '85.3']]) fill(label, value)
  fireEvent.click(screen.getByLabelText('Parking available'))
  fireEvent.submit(screen.getByRole('button', { name: 'Create room' }).closest('form')!)

  await screen.findByText('went to somewhere')
  expect(router.state.location.pathname).toBe('/rooms/42')
  expect(JSON.parse(fetch.mock.calls[0][1]!.body as string)).toMatchObject({ roomName: 'Sunny', price: 5000, lat: 27.7, isParkingAvailable: true, roomType: '1' })
})

test('after a reload the user id and role come from the saved token', async () => {
  vi.resetModules()
  const payload = btoa(JSON.stringify({ id: 9, role: 'admin' })).replace(/=+$/, '')
  localStorage.setItem('accessToken', JSON.stringify(`h.${payload}.s`))
  const { default: store } = await import('../store')
  expect(store.getState().auth.user).toMatchObject({ id: 9, role: 'admin' })
  localStorage.clear()
})
