import { useEffect, useState } from 'react'
import { getDashboardStatsAPI, getMonthlyStatsAPI } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

export default function Reports() {
  const [stats, setStats]     = useState(null)
  const [monthly, setMonthly] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStatsAPI(), getMonthlyStatsAPI()])
      .then(([sr, mr]) => {
        setStats(sr.data.data)
        setMonthly(mr.data.data.map((m, i) => ({
          month: MONTHS[i],
          enrollments: m.enrollments,
          challans: m.challans || 0,
          revenue: m.revenue,
        })))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const s = stats || {}

  const summaryItems = [
    ['Total Students',     s.totalStudents     ?? '...'],
    ['Verified',           s.verified          ?? '...'],
    ['Test Passed',        s.testPassed        ?? '...'],
    ['Paid Challans',      s.paidChallans      ?? '...'],
    ['Unpaid Challans',    s.unpaidChallans    ?? '...'],
    ['Total Revenue (PKR)',`${(s.totalRevenue || 0).toLocaleString()}`],
    ['Collection Rate',    `${s.collectionRate ?? 0}%`],
  ]

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Reports</h2>
        <p className="text-sm text-gray-400 mt-0.5">Monthly enrollment and revenue analytics</p>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryItems.map(([label, val]) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <p className={`text-xl font-extrabold ${loading ? 'text-gray-300' : 'text-gray-800'}`}>{loading ? '...' : val}</p>
          </div>
        ))}
      </div>

      {/* Enrollments + Challans Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-4">Monthly Enrollments vs Challans</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="enrollments" fill="#0B5D3B" name="Enrollments" radius={[4,4,0,0]} />
            <Bar dataKey="challans"    fill="#C9A227"  name="Challans"   radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue Line */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-4">Revenue Trend (PKR)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} tickFormatter={v => v >= 1000 ? `${v/1000}k` : v} />
            <Tooltip formatter={v => [`PKR ${v.toLocaleString()}`, 'Revenue']} />
            <Line type="monotone" dataKey="revenue" stroke="#0B5D3B" strokeWidth={2.5} dot={{ fill: '#0B5D3B', r: 4 }} activeDot={{ r: 6 }} name="Revenue" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
