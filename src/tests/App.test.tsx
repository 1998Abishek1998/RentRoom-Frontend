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

  // The API sends `token`; it must be saved and sent on the next request.
  // Long wait: the room page lazy-loads antd, and vitest's first antd import takes over a second
  expect(await screen.findByText('Sunny room', {}, { timeout: 5000 })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/rooms/5');
  expect(localStorage.getItem('accessToken')).toBe('"abc"');
  await waitFor(() => expect(fetch).toHaveBeenLastCalledWith('/api/room/5', expect.objectContaining({
    headers: expect.objectContaining({ authorization: 'Bearer abc' }),
  })));
}, 15000);

test('asks Cloudinary for a resized image and leaves other URLs alone', () => {
  expect(resized('https://res.cloudinary.com/demo/image/upload/v1/room.jpg', 360))
    .toBe('https://res.cloudinary.com/demo/image/upload/w_360,c_limit,f_auto,q_auto/v1/room.jpg');
  expect(resized('https://example.com/upload/room.jpg', 360)).toBe('https://example.com/upload/room.jpg');
});

test('uploads a room photo to Cloudinary with the signed fields, then saves its URL on the room', async () => {
  const { uploadRoomPhoto } = await import('../api');
  const url = 'https://res.cloudinary.com/demo/image/upload/v1/rooms/5/a.jpg'
  const fetch = vi.fn((target: string, _init?: RequestInit) =>
    target === '/api/room/5/photo' ? json({ data: { uploadUrl: 'https://api.cloudinary.com/v1_1/demo/image/upload', fields: { folder: 'rooms/5', signature: 's' } } })
    : target.startsWith('https://api.cloudinary.com') ? json({ secure_url: url })
    : target === '/api/room/5' ? json({})
    : json({ message: 'unexpected' }, 500))
  vi.stubGlobal('fetch', fetch);

  const file = new File(['x'], 'a.jpg', { type: 'image/jpeg' })
  expect(await uploadRoomPhoto(5, file)).toBe(url);
  const form = fetch.mock.calls[1][1]!.body as FormData
  expect([form.get('folder'), form.get('signature'), form.get('file')]).toEqual(['rooms/5', 's', expect.any(File)]);
  expect(fetch.mock.calls[2][1]).toEqual(expect.objectContaining({ method: 'PUT', body: JSON.stringify({ images: url }) }));
});
