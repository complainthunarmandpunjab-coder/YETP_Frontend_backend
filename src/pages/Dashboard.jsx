import { useEffect, useState } from 'react'
import { getDashboardStatsAPI, getMonthlyStatsAPI } from '../services/api'
import { Users, Receipt, CheckCircle, DollarSign, Clock, XCircle, UserCheck } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function StatCard({ icon: Icon, label, value, sub, color }) {
  const colors = {
    green:  { bg: '#f0fdf4', icon: '#0B5D3B', text: '#0B5D3B' },
    blue:   { bg: '#eff6ff', icon: '#3b82f6', text: '#1d4ed8' },
    amber:  { bg: '#fffbeb', icon: '#f59e0b', text: '#b45309' },
    red:    { bg: '#fef2f2', icon: '#ef4444', text: '#b91c1c' },
    gold:   { bg: '#fefce8', icon: '#C9A227', text: '#92400e' },
    purple: { bg: '#f5f3ff', icon: '#8b5cf6', text: '#7c3aed' },
  }
  const c = colors[color] || colors.green
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.bg }}>
          <Icon size={18} style={{ color: c.icon }} />
        </div>
      </div>
      <p className="text-2xl font-extrabold text-gray-900">{value ?? '...'}</p>
      <p className="text-sm font-semibold text-gray-600 mt-0.5">{label}</p>
      {sub && <p className="text-xs mt-0.5" style={{ color: c.text }}>{sub}</p>}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null)
  const [monthly, setMonthly] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStatsAPI().then(r => setStats(r.data.data)).catch(() => {}).finally(() => setLoading(false))
    getMonthlyStatsAPI().then(r => {
      setMonthly(r.data.data.map((m, i) => ({
        month: MONTHS[i],
        enrollments: m.enrollments,
        revenue: m.revenue,
      })))
    }).catch(() => {})
  }, [])

  const s = stats || {}

  const pieData = [
    { name: 'Paid',   value: s.paidChallans   || 0 },
    { name: 'Unpaid', value: s.unpaidChallans  || 0 },
  ]

  return (
    <div className="space-y-5">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl p-6 shadow-lg" style={{ background: 'linear-gradient(135deg, #052b1c, #0B5D3B)' }}>
        <div className="absolute -top-8 -right-8 w-48 h-48 bg-white/5 rounded-full pointer-events-none" />
        <div className="absolute -bottom-10 right-20 w-36 h-36 bg-white/5 rounded-full pointer-events-none" />
        <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#C9A227' }}>
          {new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        <h2 className="text-white text-xl font-extrabold">YETP Admin Dashboard</h2>
        <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>Real-time overview of students, challans and revenue</p>
      </div>

      {/* Stats Row 1 */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(4)].map((_,i) => <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 h-28 animate-pulse" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon={DollarSign} label="Total Revenue"      value={`PKR ${(s.totalRevenue||0).toLocaleString()}`} color="green" sub={`${s.collectionRate||0}% collection`} />
            <StatCard icon={Users}      label="Total Students"     value={s.totalStudents}   color="blue"   sub="All registrations" />
            <StatCard icon={Receipt}    label="Paid Challans"      value={s.paidChallans}    color="green"  sub="Payments received" />
            <StatCard icon={UserCheck}  label="Verified Students"  value={s.verified}        color="purple" sub="Email verified" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <StatCard icon={Clock}       label="Unverified"      value={s.unverified}      color="amber" sub="Pending verification" />
            <StatCard icon={CheckCircle} label="Test Passed"     value={s.testPassed}      color="green" sub="Passed admission test" />
            <StatCard icon={XCircle}     label="Unpaid Challans" value={s.unpaidChallans}  color="red"   sub="Awaiting payment" />
          </div>
        </>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Monthly Enrollments</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthly}>
              <defs>
                <linearGradient id="colEn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0B5D3B" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0B5D3B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
              <Tooltip />
              <Area type="monotone" dataKey="enrollments" stroke="#0B5D3B" strokeWidth={2} fill="url(#colEn)" name="Enrollments" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Challan Status</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                <Cell fill="#0B5D3B" />
                <Cell fill="#fca5a5" />
              </Pie>
              <Tooltip formatter={(v, n) => [v, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-3">
            <div className="text-center">
              <div className="w-3 h-3 rounded-full mx-auto mb-1" style={{ background: '#0B5D3B' }} />
              <p className="text-xs text-gray-500">Paid</p>
              <p className="text-sm font-bold text-gray-800">{s.paidChallans || 0}</p>
            </div>
            <div className="text-center">
              <div className="w-3 h-3 rounded-full mx-auto mb-1 bg-red-300" />
              <p className="text-xs text-gray-500">Unpaid</p>
              <p className="text-sm font-bold text-gray-800">{s.unpaidChallans || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-4">Monthly Revenue (PKR)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthly}>
            <defs>
              <linearGradient id="colRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#C9A227" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#C9A227" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => v >= 1000 ? `${v/1000}k` : v} />
            <Tooltip formatter={v => [`PKR ${v.toLocaleString()}`, 'Revenue']} />
            <Area type="monotone" dataKey="revenue" stroke="#C9A227" strokeWidth={2} fill="url(#colRev)" name="Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
