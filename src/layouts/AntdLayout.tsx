import { ConfigProvider } from 'antd'
import { Outlet } from 'react-router-dom'
import { theme } from '../configs/theme.constant'

// Pages that use antd sit under this lazy route, so /login never downloads antd
const AntdLayout = () => (
  <ConfigProvider theme={theme}>
    <Outlet />
  </ConfigProvider>
)

export default AntdLayout
