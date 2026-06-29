import { useState, useEffect } from 'react'
import { Search, Eye, RefreshCw, Filter, X, Trash2, CheckCircle, Pencil, Save, ChevronLeft, ChevronRight } from 'lucide-react'
import { getStudentsAPI, deleteStudentAPI, updateStudentAPI } from '../services/api'
import clsx from 'clsx'

const PAGE_SIZE = 10

export default function Students() {
  const [students, setStudents] = useState([])
  const [total, setTotal]       = useState(0)
  const [loading, setLoading]   = useState(true)
  const [filters, setFilters]   = useState({ search: '', verified: '', gender: '', paymentStatus: '' })
  const [admissionTab, setAdmissionTab] = useState('all')
  const [page, setPage]         = useState(1)

  const [selected,  setSelected]  = useState(null)
  const [showView,  setShowView]  = useState(false)
  const [showEdit,  setShowEdit]  = useState(false)
  const [editForm,  setEditForm]  = useState({})
  const [saving,    setSaving]    = useState(false)
  const [saveOk,    setSaveOk]    = useState(false)
  const [saveErr,   setSaveErr]   = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const params = { page, limit: PAGE_SIZE }
      if (filters.search)        params.search        = filters.search
      if (filters.verified)      params.verified      = filters.verified === 'verified' ? 'true' : 'false'
      if (filters.gender)        params.gender        = filters.gender
      if (filters.paymentStatus) params.paymentStatus = filters.paymentStatus
      if (admissionTab === 'online')   params.admissionType = 'online'
      if (admissionTab === 'onsite')   params.admissionType = 'physical'
      const res = await getStudentsAPI(params)
      setStudents(res.data.data || [])
      setTotal(res.data.total || 0)
    } catch { setStudents([]); setTotal(0) }
    finally  { setLoading(false) }
  }

  useEffect(() => {
    const d = setTimeout(fetchStudents, filters.search ? 400 : 0)
    return () => clearTimeout(d)
  }, [page, filters, admissionTab])

  const setFilter = (k, v) => { setFilters(f => ({ ...f, [k]: v })); setPage(1) }
  const clearFilters = () => { setFilters({ search: '', verified: '', gender: '', paymentStatus: '' }); setPage(1) }
  const hasFilters = Object.values(filters).some(Boolean)
  const totalPages = Math.ceil(total / PAGE_SIZE)

  const openEdit = (s) => {
    setSelected(s)
    setEditForm({ fullName: s.fullName||'', fatherName: s.fatherName||'', email: s.email||'', mobile: s.mobile||'', cnic: s.cnic||'', gender: s.gender||'', city: s.city||'', qualification: s.qualification||'', permanentAddress: s.permanentAddress||'' })
    setSaveOk(false); setSaveErr('')
    setShowEdit(true)
  }

  const handleSaveEdit = async () => {
    setSaving(true); setSaveErr('')
    try {
      await updateStudentAPI(selected._id, editForm)
      setSaveOk(true); fetchStudents()
      setTimeout(() => { setShowEdit(false); setSaveOk(false) }, 1200)
    } catch (err) { setSaveErr(err.response?.data?.message || 'Update failed.') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try { await deleteStudentAPI(deleteTarget._id); setDeleteTarget(null); fetchStudents() }
    catch (err) { alert(err.response?.data?.message || 'Delete failed.') }
  }


  const initials = (name) => name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??'

  return (
    <div className="space-y-5">

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteTarget(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm z-10 p-6 text-center">
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-red-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Delete Student?</h3>
            <p className="text-sm text-gray-500 mb-1 font-semibold">{deleteTarget.fullName}</p>
            <p className="text-xs text-gray-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showView && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowView(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg z-10 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="text-base font-bold text-gray-800">Student Details</h3>
              <button onClick={() => setShowView(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="px-6 py-5 max-h-[75vh] overflow-y-auto space-y-3">
              <div className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: '#f0fdf4' }}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg" style={{ background: '#0B5D3B' }}>
                  {initials(selected.fullName)}
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-800">{selected.fullName}</p>
                  <p className="text-sm text-gray-500 font-mono">{selected.rollNumber}</p>
                  <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-lg mt-1 inline-block', selected.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>
                    {selected.isVerified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              </div>

              {[
                ['Father Name', selected.fatherName], ['CNIC', selected.cnic], ['Email', selected.email],
                ['Mobile', selected.mobile], ['Gender', selected.gender], ['DOB', selected.dateOfBirth?.split('T')[0]],
                ['City', selected.city], ['Address', selected.permanentAddress], ['Qualification', selected.qualification],
                ['Test Score', selected.testScore !== null ? `${selected.testScore}%` : 'Not taken'],
                ['Test Status', selected.testPassed ? '✓ Passed' : selected.testScore !== null ? '✗ Failed' : 'Not taken'],
              ].map(([label, val]) => (
                <div key={label} className="flex items-start gap-4 py-2 border-b border-gray-50">
                  <span className="text-xs text-gray-400 w-28 flex-shrink-0 mt-0.5">{label}</span>
                  <span className="text-sm font-medium text-gray-800">{val || '—'}</span>
                </div>
              ))}

              {selected.courses?.length > 0 && (
                <div><p className="text-xs text-gray-400 mb-2">Courses</p>
                  <div className="flex flex-wrap gap-2">
                    {selected.courses.map((c, i) => <span key={i} className="text-xs font-semibold px-2.5 py-1 rounded-lg border" style={{ background: '#f0fdf4', color: '#0B5D3B', borderColor: '#bbf7d0' }}>{c}</span>)}
                  </div>
                </div>
              )}

              {selected.challan && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-xs text-gray-400 mb-2">Challan Info</p>
                  {[['Challan ID', selected.challan.challanId], ['PSID', selected.challan.psid || 'N/A'], ['Amount', `PKR ${selected.challan.amount}`], ['Paid', selected.challan.paid ? 'Yes ✓' : 'No ✗']].map(([l, v]) => (
                    <div key={l} className="flex justify-between text-sm mt-1">
                      <span className="text-gray-500">{l}:</span>
                      <span className={clsx('font-semibold', l === 'Paid' ? (selected.challan.paid ? 'text-emerald-600' : 'text-orange-500') : 'text-gray-800')}>{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex gap-2">
              <button onClick={() => { setShowView(false); openEdit(selected) }} className="flex items-center gap-2 text-white text-sm font-semibold px-4 py-2.5 rounded-xl" style={{ background: '#0B5D3B' }}>
                <Pencil size={14} /> Edit
              </button>
              <button onClick={() => setShowView(false)} className="flex-1 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowEdit(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl z-10 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100" style={{ background: '#f0fdf4' }}>
              <div><h3 className="text-base font-bold text-gray-800">Edit Student</h3>
                <p className="text-xs text-gray-400">{selected.fullName} · {selected.rollNumber}</p></div>
              <button onClick={() => setShowEdit(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>
            <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[['fullName','Full Name','text'],['fatherName','Father Name','text'],['email','Email','email'],['mobile','Mobile','text'],['cnic','CNIC','text'],['city','City','text'],['qualification','Qualification','text']].map(([k, l, t]) => (
                  <div key={k}>
                    <label className="block text-xs font-semibold text-gray-500 mb-1">{l}</label>
                    <input type={t} value={editForm[k]||''} onChange={e => setEditForm(p => ({...p,[k]:e.target.value}))}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#0B5D3B] transition-colors" />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Gender</label>
                  <select value={editForm.gender?.toLowerCase()||''} onChange={e => setEditForm(p => ({...p,gender:e.target.value}))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#0B5D3B] cursor-pointer">
                    <option value="">Select</option><option value="male">Male</option><option value="female">Female</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Permanent Address</label>
                  <input type="text" value={editForm.permanentAddress||''} onChange={e => setEditForm(p => ({...p,permanentAddress:e.target.value}))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#0B5D3B] transition-colors" />
                </div>
              </div>
            </div>
            {saveErr && <div className="mx-6 mb-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-2.5 rounded-xl">{saveErr}</div>}
            <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
              <button onClick={handleSaveEdit} disabled={saving||saveOk}
                className={clsx('flex items-center gap-2 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all', saveOk ? 'bg-emerald-500' : 'disabled:opacity-60')}
                style={!saveOk ? { background: '#0B5D3B' } : {}}>
                <Save size={15} />{saving ? 'Saving...' : saveOk ? '✓ Saved!' : 'Save Changes'}
              </button>
              <button onClick={() => setShowEdit(false)} className="px-5 py-2.5 text-sm font-semibold text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-gray-800">Students</h2>
          <p className="text-sm text-gray-400 mt-0.5">{total} students registered</p></div>
        <button onClick={fetchStudents} className="p-2.5 text-gray-400 hover:text-[#0B5D3B] hover:bg-[#f0fdf4] rounded-xl border border-gray-200 transition-colors"><RefreshCw size={16} /></button>
      </div>

      {/* Online / Onsite Tabs */}
      <div className="flex items-center gap-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5 w-fit">
        {[
          { key: 'all',    label: 'All Students', color: null },
          { key: 'online', label: 'Online',        color: '#0B5D3B' },
          { key: 'onsite', label: 'Onsite',        color: '#C9A227' },
        ].map(tab => (
          <button key={tab.key}
            onClick={() => { setAdmissionTab(tab.key); setPage(1) }}
            className={clsx(
              'px-5 py-2 rounded-xl text-sm font-semibold transition-all',
              admissionTab === tab.key
                ? 'text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            )}
            style={admissionTab === tab.key ? { background: tab.color || '#374151' } : {}}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Filter size={14} style={{ color: '#0B5D3B' }} /><span className="text-sm font-bold text-gray-700">Filters</span></div>
          {hasFilters && <button onClick={clearFilters} className="flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200"><X size={12} /> Clear</button>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Name, Email, Roll No..." value={filters.search} onChange={e => setFilter('search', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B] transition-colors" />
          </div>
          <select value={filters.verified} onChange={e => setFilter('verified', e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B] cursor-pointer">
            <option value="">Verification</option><option value="verified">Verified</option><option value="unverified">Unverified</option>
          </select>
          <select value={filters.gender} onChange={e => setFilter('gender', e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B] cursor-pointer">
            <option value="">Gender</option><option value="Male">Male</option><option value="Female">Female</option>
          </select>
          <select value={filters.paymentStatus} onChange={e => setFilter('paymentStatus', e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#0B5D3B] cursor-pointer">
            <option value="">Payment</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option><option value="no-challan">No Challan</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: 900 }}>
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {['Student','Roll No','Contact','Gender','Courses','Challan','Payment','Mode','Status','Actions'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? [...Array(5)].map((_,i) => (
                <tr key={i}><td colSpan={10} className="px-4 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse w-full" /></td></tr>
              )) : students.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-12 text-gray-400 text-sm">No students found.</td></tr>
              ) : students.map(s => (
                <tr key={s._id} className="hover:bg-gray-50/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#f0fdf4' }}>
                        <span className="text-xs font-bold" style={{ color: '#0B5D3B' }}>{initials(s.fullName)}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{s.fullName}</p>
                        <p className="text-xs text-gray-400 truncate">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><p className="text-xs font-mono font-semibold text-gray-700">{s.rollNumber||'N/A'}</p></td>
                  <td className="px-4 py-3.5"><p className="text-xs text-gray-700 whitespace-nowrap">{s.mobile}</p><p className="text-xs text-gray-400">CNIC: {s.cnic}</p></td>
                  <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap">{s.gender||'—'}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1">
                      {(s.courses||[]).map((c,i) => <span key={i} className="text-xs px-2 py-0.5 rounded-lg border whitespace-nowrap" style={{ background: '#f0fdf4', color: '#0B5D3B', borderColor: '#bbf7d0' }}>{c}</span>)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><span className="text-xs font-mono text-gray-600">{s.challan?.challanId||'N/A'}</span></td>
                  <td className="px-4 py-3.5">
                    {s.challan ? (
                      <span className={clsx('text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap', s.challan.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-600')}>
                        {s.challan.paid ? '✓ Paid' : '✗ Unpaid'}
                      </span>
                    ) : <span className="text-xs text-gray-400">N/A</span>}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-col gap-1">
                      {(s.admissionType || ['online']).map((type, i) => (
                        <span key={i} className={clsx('text-xs font-bold px-2.5 py-1 rounded-lg whitespace-nowrap w-fit',
                          type === 'physical'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-blue-100 text-blue-700'
                        )}>
                          {type === 'physical' ? 'Onsite' : 'Online'}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={clsx('flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg w-fit whitespace-nowrap', s.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>
                      {s.isVerified && <CheckCircle size={11} />}{s.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => { setSelected(s); setShowView(true) }} className="p-1.5 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors" title="View"><Eye size={14} className="text-blue-600" /></button>
                      <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-[#f0fdf4] rounded-lg transition-colors" title="Edit" style={{ color: '#0B5D3B' }}><Pencil size={14} /></button>
<button onClick={() => setDeleteTarget(s)} className="p-1.5 bg-red-50 hover:bg-red-100 rounded-lg transition-colors" title="Delete"><Trash2 size={14} className="text-red-500" /></button>
                    </div>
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
