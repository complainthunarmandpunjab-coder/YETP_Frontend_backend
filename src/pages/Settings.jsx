import { useNavigate } from 'react-router-dom'
import { LogOut, User, Shield } from 'lucide-react'

export default function Settings() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('adminUser') || '{"name":"YETP Admin","email":"admin@yetp.pk"}')

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    navigate('/login')
  }

  return (
    <div className="space-y-5 max-w-lg">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Settings</h2>
        <p className="text-sm text-gray-400 mt-0.5">Admin account settings</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-bold" style={{ background: '#0B5D3B' }}>
            {user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'YA'}
          </div>
          <div>
            <p className="text-base font-bold text-gray-800">{user.name || 'YETP Admin'}</p>
            <p className="text-sm text-gray-400">{user.email || '—'}</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <User size={16} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Username</p>
              <p className="text-sm font-semibold text-gray-700">{user.username || 'admin'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <Shield size={16} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Role</p>
              <p className="text-sm font-semibold text-gray-700">Administrator</p>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="text-sm font-bold text-gray-700 mb-4">Session</h3>
        <button onClick={handleLogout} className="flex items-center gap-2.5 w-full px-4 py-3 text-left text-red-600 bg-red-50 hover:bg-red-100 rounded-xl border border-red-200 transition-colors font-semibold text-sm">
          <LogOut size={16} /> Sign Out of Admin Panel
        </button>
      </div>
    </div>
  )
}
