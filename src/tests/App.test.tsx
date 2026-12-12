import { test, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { resized } from '../utils/image';

const json = (data: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(data), { status }))

test('sends a logged-out visitor from a room page to login, and back after logging in', async () => {
  window.history.pushState({}, '', '/rooms/5');
  const fetch = vi.fn((url: string, init?: RequestInit) =>
    url === '/api/auth/login' ? json({ data: { id: 1, username: 'alice', token: 'abc' } })
    : url === '/api/room/5' ? json({ data: { room_name: 'Sunny room', price: 5000, description: 'd', phone_number: '9800000000' } })
    : json({ message: 'unexpected' }, 500))
  vi.stubGlobal('fetch', fetch);

  const { default: App } = await import('../App');
  const { Provider } = await import('react-redux');
  const { default: store } = await import('../store');
  render(<Provider store={store}><App /></Provider>);

  fireEvent.change(await screen.findByLabelText('Username, email or phone'), { target: { value: 'alice' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } });
  fireEvent.submit(screen.getByLabelText('Password').closest('form')!);

  // The API sends `token`; it must be saved and sent on the next request
  expect(await screen.findByText('Sunny room')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/rooms/5');
  expect(localStorage.getItem('accessToken')).toBe('"abc"');
  await waitFor(() => expect(fetch).toHaveBeenLastCalledWith('/api/room/5', expect.objectContaining({
    headers: expect.objectContaining({ authorization: 'Bearer abc' }),
  })));
});

test('asks Cloudinary for a resized image and leaves other URLs alone', () => {
  expect(resized('https://res.cloudinary.com/demo/image/upload/v1/room.jpg', 360))
    .toBe('https://res.cloudinary.com/demo/image/upload/w_360,c_limit,f_auto,q_auto/v1/room.jpg');
  expect(resized('https://example.com/upload/room.jpg', 360)).toBe('https://example.com/upload/room.jpg');
});
