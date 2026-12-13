import { ConfigProvider } from 'antd'
import { Outlet } from 'react-router-dom'

// Pages that use antd sit under this lazy route, so /login never downloads antd.
// Same blue, radius and font as the plain-HTML pages (index.css), so both halves of the app look alike.
const theme = { token: { colorPrimary: '#1677ff', borderRadius: 6, fontFamily: 'system-ui, sans-serif' } }

const AntdLayout = () => (
  <ConfigProvider theme={theme}>
    <Outlet />
  </ConfigProvider>
)

export default AntdLayout
