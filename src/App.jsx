import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Login       from './pages/Login'
import Dashboard   from './pages/Dashboard'
import Students    from './pages/Students'
import Challans    from './pages/Challans'
import Payments    from './pages/Payments'
import Reports     from './pages/Reports'
import EditRecords from './pages/EditRecords'
import UsersRoles  from './pages/UsersRoles'
import AuditLogs   from './pages/AuditLogs'
import Settings    from './pages/Settings'

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken')
  return token ? children : <Navigate to="/login" />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
          <Route index                 element={<Dashboard />} />
          <Route path="students"       element={<Students />} />
          <Route path="challans"       element={<Challans />} />
          <Route path="payments"       element={<Payments />} />
          <Route path="reports"        element={<Reports />} />
          <Route path="edit-records"   element={<EditRecords />} />
          <Route path="users-roles"    element={<UsersRoles />} />
          <Route path="audit-logs"     element={<AuditLogs />} />
          <Route path="settings"       element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
