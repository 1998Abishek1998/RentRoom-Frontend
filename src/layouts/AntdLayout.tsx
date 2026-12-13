import { ConfigProvider } from 'antd'
import { Outlet } from 'react-router-dom'

const theme = { token: { colorPrimary: '#1677ff', borderRadius: 6, fontFamily: 'system-ui, sans-serif' } }

const AntdLayout = () => (
  <ConfigProvider theme={theme}>
    <Outlet />
  </ConfigProvider>
)

export default AntdLayout
