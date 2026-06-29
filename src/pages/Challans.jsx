import { useState, useEffect } from 'react'
import { Search, RefreshCw, Filter, X, ChevronLeft, ChevronRight, CheckCircle, Clock } from 'lucide-react'
import { getChallansAPI, markChallanPaidAPI } from '../services/api'
import clsx from 'clsx'

const PAGE_SIZE = 10

export default function Challans() {
  const [challans, setChallans] = useState([])
  const [total, setTotal]       = useState(0)
  const [loading, setLoading]   = useState(true)
  const [filters, setFilters]   = useState({ search: '', paid: '' })
  const [page, setPage]         = useState(1)

  const [markTarget, setMarkTarget] = useState(null)
  const [markForm, setMarkForm]     = useState({ txnId: '', txnDate: '' })
  const [marking, setMarking]       = useState(false)
  const [markErr, setMarkErr]       = useState('')

  const fetchChallans = async () => {
    setLoading(true)
    try {
      const params = { page, limit: PAGE_SIZE }
      if (filters.search) params.search = filters.search
      if (filters.paid !== '') params.paid = filters.paid
      const res = await getChallansAPI(params)
      setChallans(res.data.data || [])
      setTotal(res.data.total || 0)
    } catch { setChallans([]); setTotal(0) }
    finally  { setLoading(false) }
  }

  useEffect(() => {
    const d = setTimeout(fetchChallans, filters.search ? 400 : 0)
    return () => clearTimeout(d)
  }, [page, filters])

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1) }
  const clearFilters = () => { setFilters({ search: '', paid: '' }); setPage(1) }
  const hasFilters = Object.values(filters).some(Boolean)
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const openMark = (c) => {
    setMarkTarget(c)
    setMarkForm({ txnId: '', txnDate: new Date().toISOString().split('T')[0] })
    setMarkErr('')
  }

  const handleMarkPaid = async () => {
    if (!markForm.txnId.trim()) { setMarkErr('Transaction ID is required.'); return }
    setMarking(true); setMarkErr('')
    try {
      await markChallanPaidAPI({ challanId: markTarget.challanId, txnId: markForm.txnId, txnDate: markForm.txnDate })
      setMarkTarget(null); fetchChallans()
    } catch (err) { setMarkErr(err.response?.data?.message || 'Failed to mark as paid.') }
    finally { setMarking(false) }
  }

  return (
    <div className="space-y-5">
      {/* Mark Paid Modal */}
      {markTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMarkTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm z-10 p-6">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#f0fdf4' }}>
              <CheckCircle size={22} style={{ color: '#0B5D3B' }} />
            </div>
            <h3 className="text-base font-bold text-gray-800 mb-1 text-center">Mark Challan Paid</h3>
            <p className="text-xs text-gray-400 mb-4 text-center font-mono">{markTarget.challanId}</p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Transaction ID *</label>
                <input type="text" value={markForm.txnId} onChange={e => setMarkForm(f => ({...f, txnId: e.target.value}))}
                  placeholder="Enter transaction ID" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0B5D3B]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Transaction Date</label>
                <input type="date" value={markForm.txnDate} onChange={e => setMarkForm(f => ({...f, txnDate: e.target.value}))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#0B5D3B]" />
              </div>
            </div>
            {markErr && <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl mt-3">{markErr}</p>}
            <div className="flex gap-3 mt-4">
              <button onClick={handleMarkPaid} disabled={marking} className="flex-1 py-2.5 text-white text-sm font-bold rounded-xl disabled:opacity-60" style={{ background: '#0B5D3B' }}>
                {marking ? 'Saving...' : 'Confirm Paid'}
              </button>
              <button onClick={() => setMarkTarget(null)} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-gray-800">Challans</h2>
          <p className="text-sm text-gray-400 mt-0.5">{total} challans total</p></div>
        <button onClick={fetchChallans} className="p-2.5 text-gray-400 hover:text-[#0B5D3B] hover:bg-[#f0fdf4] rounded-xl border border-gray-200 transition-colors"><RefreshCw size={16} /></button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Filter size={14} style={{ color: '#0B5D3B' }} /><span className="text-sm font-bold text-gray-700">Filters</span></div>
          {hasFilters && <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200"><X size={12} /> Clear</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Student name, challan ID..." value={filters.search} onChange={e => setFilter('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B]" />
          </div>
          <select value={filters.paid} onChange={e => setFilter('paid', e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B] cursor-pointer">
            <option value="">All Status</option><option value="true">Paid</option><option value="false">Unpaid</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: 700 }}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Challan ID','PSID','Student','Amount','Issue Date','Due Date','Status','Actions'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_,i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse w-full" /></td></tr>
              )) : challans.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400 text-sm">No challans found.</td></tr>
              ) : challans.map(c => (
                <tr key={c._id} className="hover:bg-gray-50/40 transition-colors">
                  <td className="px-4 py-3.5"><p className="text-sm font-bold font-mono text-gray-800">{c.challanId}</p></td>
                  <td className="px-4 py-3.5"><p className="text-xs font-mono text-gray-600">{c.psid || '—'}</p></td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-semibold text-gray-800">{c.student?.fullName || '—'}</p>
                    <p className="text-xs text-gray-400 font-mono">{c.student?.rollNumber || ''}</p>
                  </td>
                  <td className="px-4 py-3.5"><p className="text-sm font-bold" style={{ color: '#0B5D3B' }}>PKR {(c.amount||0).toLocaleString()}</p></td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{c.issueDate ? new Date(c.issueDate).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3.5 text-xs text-gray-600">{c.dueDate ? new Date(c.dueDate).toLocaleDateString() : '—'}</td>
                  <td className="px-4 py-3.5">
                    <span className={clsx('flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg w-fit whitespace-nowrap', c.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-600')}>
                      {c.paid ? <CheckCircle size={11} /> : <Clock size={11} />}{c.paid ? 'Paid' : 'Unpaid'}
                    </span>
                    {c.paid && c.txnId && <p className="text-xs text-gray-400 mt-1 font-mono">{c.txnId}</p>}
                  </td>
                  <td className="px-4 py-3.5">
                    {!c.paid && (
                      <button onClick={() => openMark(c)} className="flex items-center gap-1.5 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap" style={{ background: '#0B5D3B' }}>
                        <CheckCircle size={12} /> Mark Paid
                      </button>
                    )}
                    {c.paid && <span className="text-xs text-gray-400">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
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
