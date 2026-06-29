import { useState, useEffect } from 'react'
import { History, ChevronDown, ChevronRight, RefreshCw, Search, Users, Receipt, ClipboardList, Filter } from 'lucide-react'
import { getStudentsAPI, getChallansAPI } from '../services/api'
import clsx from 'clsx'

export default function AuditLogs() {
  const [logs, setLogs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [type, setType]         = useState('all')
  const [expanded, setExpanded] = useState({})
  const [stats, setStats]       = useState({ students: 0, challans: 0, paid: 0 })

  const buildLogs = async () => {
    setLoading(true)
    try {
      const [sr, cr] = await Promise.all([
        getStudentsAPI({ limit: 50, page: 1 }),
        getChallansAPI({ limit: 50, page: 1 }),
      ])
      const students = sr.data.data || []
      const challans = cr.data.data || []

      const studentLogs = students.map(s => ({
        _id:         s._id,
        category:    'Students',
        type:        'STUDENT_REGISTERED',
        description: `${s.fullName} registered (${s.rollNumber || 'no roll#'})`,
        date:        s.createdAt,
        meta:        { email: s.email, mobile: s.mobile, city: s.city, verified: s.isVerified ? 'Yes' : 'No' },
      }))

      const challanLogs = challans.map(c => ({
        _id:         c._id + '_c',
        category:    'Challans',
        type:        c.paid ? 'CHALLAN_PAID' : 'CHALLAN_CREATED',
        description: `Challan ${c.challanId} for ${c.student?.fullName || '—'} — ${c.paid ? 'PAID' : 'Unpaid'}`,
        date:        c.createdAt,
        meta:        { challanId: c.challanId, amount: `PKR ${c.amount}`, paid: c.paid ? 'Yes' : 'No', psid: c.psid || 'N/A' },
      }))

      const all = [...studentLogs, ...challanLogs].sort((a, b) => new Date(b.date) - new Date(a.date))
      setLogs(all)
      setStats({ students: studentLogs.length, challans: challanLogs.length, paid: challans.filter(c => c.paid).length })
    } catch { setLogs([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { buildLogs() }, [])

  const toggle = (id) => setExpanded(e => ({ ...e, [id]: !e[id] }))

  const filtered = logs.filter(l => {
    const matchType   = type === 'all' || l.category.toLowerCase() === type
    const matchSearch = !search || l.description.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  const fmt = (d) => {
    if (!d) return '—'
    const date = new Date(d)
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      + ', ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  }

  const actionBadge = {
    STUDENT_REGISTERED: { label: 'Register', cls: 'bg-blue-100 text-blue-700'     },
    CHALLAN_CREATED:    { label: 'Create',   cls: 'bg-amber-100 text-amber-700'   },
    CHALLAN_PAID:       { label: 'Paid',     cls: 'bg-emerald-500 text-white'     },
  }

  const entityBadge = {
    Students: 'bg-blue-600 text-white',
    Challans: 'bg-emerald-600 text-white',
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#f0fdf4' }}>
            <History size={20} style={{ color: '#0B5D3B' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">Audit Logs</h2>
            <p className="text-sm text-gray-400">Recent activity — students & challans</p>
          </div>
        </div>
        <button onClick={buildLogs} className="p-2.5 text-gray-400 hover:text-[#0B5D3B] hover:bg-[#f0fdf4] rounded-xl border border-gray-200 transition-colors">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'TOTAL ACTIVITY', value: logs.length,     icon: ClipboardList, border: 'border-t-[#0B5D3B]', bg: '#f0fdf4', color: '#0B5D3B' },
          { label: 'STUDENT CHANGES', value: stats.students, icon: Users,         border: 'border-t-blue-400',  bg: '#eff6ff', color: '#3b82f6' },
          { label: 'CHALLAN CHANGES', value: stats.challans, icon: Receipt,       border: 'border-t-amber-400', bg: '#fffbeb', color: '#f59e0b' },
        ].map(({ label, value, icon: Icon, border, bg, color }) => (
          <div key={label} className={clsx('bg-white rounded-2xl border border-gray-100 border-t-4 p-5 shadow-sm', border)}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{loading ? '...' : value}</p>
                <p className="text-xs text-gray-400 mt-1">Last 50 records</p>
              </div>
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: bg }}>
                <Icon size={22} style={{ color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Filter size={14} className="text-gray-500" />
          <span className="text-sm font-bold text-gray-700">Filters</span>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <select value={type} onChange={e => setType(e.target.value)}
            className="pl-3 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:border-[#0B5D3B] cursor-pointer">
            <option value="all">All</option>
            <option value="students">Students</option>
            <option value="challans">Challans</option>
          </select>
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search logs..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B]" />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-12 px-5 py-3 border-b border-gray-100 bg-gray-50/50">
          <div className="col-span-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Timestamp</div>
          <div className="col-span-2 text-xs font-bold text-gray-400 uppercase tracking-wide">Entity</div>
          <div className="col-span-2 text-xs font-bold text-gray-400 uppercase tracking-wide">Action</div>
          <div className="col-span-4 text-xs font-bold text-gray-400 uppercase tracking-wide">Description</div>
          <div className="col-span-1"></div>
        </div>

        {loading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="px-5 py-4 border-b border-gray-50">
              <div className="h-5 bg-gray-100 rounded animate-pulse w-2/3" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400 text-sm">
            <History size={32} className="mx-auto mb-3 text-gray-300" />
            No logs found.
          </div>
        ) : filtered.map(log => {
          const isOpen  = expanded[log._id]
          const action  = actionBadge[log.type] || { label: 'Action', cls: 'bg-gray-100 text-gray-600' }
          const entCls  = entityBadge[log.category] || 'bg-gray-500 text-white'
          const metaKeys = log.meta ? Object.entries(log.meta) : []
          return (
            <div key={log._id} className="border-b border-gray-50 last:border-0">
              <div className="grid grid-cols-12 items-center px-5 py-3.5 hover:bg-gray-50/50 transition-colors cursor-pointer"
                onClick={() => toggle(log._id)}>
                <div className="col-span-3">
                  <p className="text-sm text-gray-600">{fmt(log.date)}</p>
                </div>
                <div className="col-span-2">
                  <span className={clsx('text-xs font-bold px-2 py-0.5 rounded-md w-fit', entCls)}>{log.category}</span>
                </div>
                <div className="col-span-2">
                  <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-lg', action.cls)}>{action.label}</span>
                </div>
                <div className="col-span-4">
                  <p className="text-sm text-gray-600 truncate">{log.description}</p>
                </div>
                <div className="col-span-1 flex justify-end">
                  {isOpen ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
                </div>
              </div>
              {isOpen && (
                <div className="px-5 pb-4 pt-2 bg-gray-50/40 border-t border-gray-100">
                  <div className="space-y-2">
                    {metaKeys.map(([key, value]) => (
                      <div key={key} className="flex items-center gap-3">
                        <span className="text-xs font-bold text-gray-500 w-28 flex-shrink-0">{key}:</span>
                        <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full font-mono">{String(value)}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-xs font-bold text-gray-500 w-28">Timestamp:</span>
                      <span className="text-xs text-gray-600">{fmt(log.date)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
