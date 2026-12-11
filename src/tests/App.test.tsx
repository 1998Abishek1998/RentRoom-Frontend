import React from 'react';
import { render, screen } from '@testing-library/react';

test('sends a logged-out visitor from /home to the login page', async () => {
  window.history.pushState({}, '', '/home');
  const { default: App } = await import('../App');
  const { Provider } = await import('react-redux');
  const { default: store } = await import('../store');

  render(<Provider store={store}><App /></Provider>);

  expect(await screen.findByText('Login')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/login');
});
