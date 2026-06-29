import { Menu, Bell } from 'lucide-react'

export default function Topbar({ onMenuClick }) {
  const user = JSON.parse(localStorage.getItem('adminUser') || '{"name":"YETP Admin"}')
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'

  return (
    <div className="h-16 bg-white flex items-center justify-between px-4 md:px-6 flex-shrink-0" style={{ borderBottom: '1px solid #e5e7eb' }}>
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-xl hover:bg-gray-100 transition-colors" style={{ color: '#0B5D3B' }}>
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <p className="text-sm font-semibold text-gray-800">{greeting}, {user.name?.split(' ')[0]}! 👋</p>
          <p className="text-xs text-gray-400">{new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500">
          <Bell size={18} />
        </button>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: '#0B5D3B' }}>
          {user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'YA'}
        </div>
      </div>
    </div>
  )
}
