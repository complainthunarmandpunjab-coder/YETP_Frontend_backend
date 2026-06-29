import { useState, useEffect } from 'react'
import { getChallansAPI } from '../services/api'
import { CreditCard, TrendingUp, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import clsx from 'clsx'

const PAGE_SIZE = 10

export default function Payments() {
  const [payments, setPayments] = useState([])
  const [total, setTotal]       = useState(0)
  const [totalRev, setTotalRev] = useState(0)
  const [loading, setLoading]   = useState(true)
  const [page, setPage]         = useState(1)

  const fetchPaid = async () => {
    setLoading(true)
    try {
      const res = await getChallansAPI({ page, limit: PAGE_SIZE, paid: 'true' })
      setPayments(res.data.data || [])
      setTotal(res.data.total || 0)
      // sum all paid challans amount from current page (rough; ideally backend returns totalRevenue)
      const rev = (res.data.data || []).reduce((s, c) => s + (c.amount || 0), 0)
      setTotalRev(rev)
    } catch { setPayments([]); setTotal(0) }
    finally  { setLoading(false) }
  }

  useEffect(() => { fetchPaid() }, [page])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-gray-800">Payments</h2>
          <p className="text-sm text-gray-400 mt-0.5">{total} confirmed payments</p></div>
        <button onClick={fetchPaid} className="p-2.5 text-gray-400 hover:text-[#0B5D3B] hover:bg-[#f0fdf4] rounded-xl border border-gray-200 transition-colors"><RefreshCw size={16} /></button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#f0fdf4' }}>
            <CreditCard size={20} style={{ color: '#0B5D3B' }} />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">{total}</p>
            <p className="text-sm font-semibold text-gray-500">Total Paid Challans</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: '#fefce8' }}>
            <TrendingUp size={20} style={{ color: '#C9A227' }} />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-gray-900">PKR {(totalRev).toLocaleString()}</p>
            <p className="text-sm font-semibold text-gray-500">Revenue (this page)</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: 650 }}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Challan ID','Student','Amount','Txn ID','Txn Date','Paid Date'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_,i) => (
                <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse w-full" /></td></tr>
              )) : payments.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400 text-sm">No payments found.</td></tr>
              ) : payments.map(c => (
                <tr key={c._id} className="hover:bg-gray-50/40 transition-colors">
                  <td className="px-4 py-3.5"><p className="text-sm font-bold font-mono text-gray-800">{c.challanId}</p></td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-semibold text-gray-800">{c.student?.fullName || '—'}</p>
                    <p className="text-xs text-gray-400 font-mono">{c.student?.rollNumber || ''}</p>
                  </td>
                  <td className="px-4 py-3.5"><p className="text-sm font-bold" style={{ color: '#0B5D3B' }}>PKR {(c.amount||0).toLocaleString()}</p></td>
                  <td className="px-4 py-3.5"><p className="text-xs font-mono text-gray-700">{c.txnId || '—'}</p></td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{c.txnDate ? new Date(c.txnDate).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{c.paidAt ? new Date(c.paidAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            {total === 0 ? 'No results' : `Showing ${((page-1)*PAGE_SIZE)+1}–${Math.min(page*PAGE_SIZE,total)} of ${total}`}
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronLeft size={16} /></button>
            {Array.from({length:Math.min(totalPages,5)},(_,i)=>i+1).map(p=>(
              <button key={p} onClick={()=>setPage(p)} className={clsx('w-8 h-8 rounded-lg text-sm font-medium transition-colors', p===page ? 'text-white' : 'text-gray-500 hover:bg-gray-100')} style={p===page ? {background:'#0B5D3B'} : {}}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page>=totalPages||totalPages===0} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
