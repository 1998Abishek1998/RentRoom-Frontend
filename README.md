# RentRoom frontend

React 18 + Vite + antd 5. Talks to the backend at `/api`.

```sh
npm ci
npm start          # http://localhost:3000, proxies /api to the backend on :8000
npm test           # vitest (watch mode; `npm test -- --run` for one pass)
npm run build      # typecheck, then build to build/
npm run size       # after build: fails if /login JS is over 100 KB gzipped
```

Set `VITE_API_URL` at build time if the API is not served from the same origin under `/api`.

`/login` and the header are plain HTML so the login page stays small. Pages that use antd go under the lazy `AntdLayout` route in `src/router/index.tsx`.
