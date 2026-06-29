import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, Receipt,
  CreditCard, BarChart2, Settings,
  ChevronLeft, LogOut, X, Edit, ClipboardList, Shield,
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/'          },
  { label: 'Students',  icon: Users,           path: '/students'  },
  { label: 'Challans',  icon: Receipt,         path: '/challans'  },
  { label: 'Payments',  icon: CreditCard,      path: '/payments'  },
  { label: 'Reports',   icon: BarChart2,       path: '/reports'   },
]

const managementItems = [
  { label: 'Edit Records',  icon: Edit,         path: '/edit-records' },
  { label: 'Users & Roles', icon: Shield,       path: '/users-roles'  },
  { label: 'Audit Logs',    icon: ClipboardList,path: '/audit-logs'   },
  { label: 'Settings',      icon: Settings,     path: '/settings'     },
]

export default function Sidebar({ collapsed, onToggle, onMobileClose }) {
  const location = useLocation()
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('adminUser') || '{"name":"YETP Admin","email":"admin@yetp.pk"}')
  const initials = user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'YA'

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUser')
    navigate('/login')
  }

  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  const NavItem = ({ item }) => (
    <NavLink to={item.path} onClick={onMobileClose}>
      <div className={clsx(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 cursor-pointer',
        isActive(item.path)
          ? 'text-white shadow-md'
          : 'hover:bg-white/10'
      )}
      style={isActive(item.path) ? { background: '#0B5D3B' } : { color: 'rgba(255,255,255,0.6)' }}
      >
        <item.icon size={18} className="flex-shrink-0" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.15 }}
              className="text-sm font-medium whitespace-nowrap overflow-hidden"
            >
              {item.label}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </NavLink>
  )

  return (
    <motion.div
      animate={{ width: collapsed ? 72 : 256 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col h-full flex-shrink-0"
      style={{ backgroundColor: '#073d27' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 flex-shrink-0" style={{ borderBottom: '1px solid rgba(201,162,39,0.2)' }}>
        <div className="flex items-center gap-3 min-w-0">
          <img src="/yetp.png" alt="YETP" className="w-10 h-10 rounded-full object-cover flex-shrink-0" style={{ border: '2px solid rgba(201,162,39,0.4)' }} />
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden"
              >
                <p className="text-white font-bold text-sm leading-tight whitespace-nowrap">YETP Admin</p>
                <p className="text-xs whitespace-nowrap" style={{ color: '#C9A227' }}>Management System</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button onClick={onMobileClose} className="lg:hidden p-1" style={{ color: '#C9A227' }}>
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-4 px-2 space-y-0.5">
        {navItems.map(item => <NavItem key={item.path} item={item} />)}

        {/* Management section */}
        <div className="my-3 mx-1">
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />
          <AnimatePresence>
            {!collapsed && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs font-semibold uppercase tracking-wider mt-3 mb-1 px-1"
                style={{ color: 'rgba(201,162,39,0.6)' }}
              >
                Management
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {managementItems.map(item => <NavItem key={item.path} item={item} />)}
      </nav>

      {/* User */}
      <div className="flex-shrink-0 p-3" style={{ borderTop: '1px solid rgba(201,162,39,0.2)' }}>
        <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#0B5D3B' }}>
            <span className="text-white text-xs font-bold">{initials}</span>
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 overflow-hidden">
                <p className="text-white text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.4)' }}>{user.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button onClick={handleLogout} className="flex-shrink-0 hover:text-red-400 transition-colors" style={{ color: 'rgba(255,255,255,0.4)' }} title="Sign Out">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse toggle — desktop */}
      <button
        onClick={onToggle}
        className="hidden lg:flex absolute -right-3.5 top-[72px] w-7 h-7 rounded-full items-center justify-center text-white shadow-lg transition-colors z-50 border-2"
        style={{ background: '#0B5D3B', borderColor: '#073d27' }}
      >
        <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <ChevronLeft size={14} />
        </motion.div>
      </button>
    </motion.div>
  )
}
