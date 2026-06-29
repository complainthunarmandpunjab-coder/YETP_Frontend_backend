import { useState, useEffect } from 'react'
import { Search, Save, AlertTriangle, User, Receipt, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { getStudentsAPI, updateStudentAPI, getChallansAPI, markChallanPaidAPI } from '../services/api'
import clsx from 'clsx'

const PAGE_SIZE = 20

export default function EditRecords() {
  const [activeTab, setActiveTab] = useState('users')

  // Users tab
  const [users, setUsers]               = useState([])
  const [userTotal, setUserTotal]       = useState(0)
  const [userSearch, setUserSearch]     = useState('')
  const [userPage, setUserPage]         = useState(1)
  const [userLoading, setUserLoading]   = useState(false)
  const [editingUser, setEditingUser]   = useState(null)
  const [editUserForm, setEditUserForm] = useState({})
  const [savingUser, setSavingUser]     = useState(false)
  const [savedUser, setSavedUser]       = useState(null)

  // Challans tab
  const [challans, setChallans]               = useState([])
  const [challanTotal, setChallanTotal]       = useState(0)
  const [challanSearch, setChallanSearch]     = useState('')
  const [challanPage, setChallanPage]         = useState(1)
  const [challanLoading, setChallanLoading]   = useState(false)
  const [editingChallan, setEditingChallan]   = useState(null)
  const [editChallanForm, setEditChallanForm] = useState({})
  const [savingChallan, setSavingChallan]     = useState(false)
  const [challanSaved, setChallanSaved]       = useState(null)

  const fetchUsers = async () => {
    setUserLoading(true)
    try {
      const params = { page: userPage, limit: PAGE_SIZE }
      if (userSearch) params.search = userSearch
      const res = await getStudentsAPI(params)
      setUsers(res.data.data || [])
      setUserTotal(res.data.total || 0)
    } catch { setUsers([]) }
    finally { setUserLoading(false) }
  }

  const fetchChallans = async () => {
    setChallanLoading(true)
    try {
      const params = { page: challanPage, limit: PAGE_SIZE }
      if (challanSearch) params.search = challanSearch
      const res = await getChallansAPI(params)
      setChallans(res.data.data || [])
      setChallanTotal(res.data.total || 0)
    } catch { setChallans([]) }
    finally { setChallanLoading(false) }
  }

  useEffect(() => {
    const d = setTimeout(() => fetchUsers(), userSearch ? 400 : 0)
    return () => clearTimeout(d)
  }, [userPage, userSearch])

  useEffect(() => {
    const d = setTimeout(() => fetchChallans(), challanSearch ? 400 : 0)
    return () => clearTimeout(d)
  }, [challanPage, challanSearch])

  const userTotalPages    = Math.ceil(userTotal    / PAGE_SIZE)
  const challanTotalPages = Math.ceil(challanTotal / PAGE_SIZE)

  const startEditUser = (user) => {
    setEditingUser(user._id)
    setSavedUser(null)
    setEditUserForm({
      fullName:         user.fullName         || '',
      email:            user.email            || '',
      mobile:           user.mobile           || '',
      city:             user.city             || '',
      gender:           user.gender           || '',
      qualification:    user.qualification    || '',
      permanentAddress: user.permanentAddress || '',
    })
  }

  const saveUser = async () => {
    setSavingUser(true)
    try {
      await updateStudentAPI(editingUser, editUserForm)
      setSavedUser(editingUser)
      fetchUsers()
      setTimeout(() => { setEditingUser(null); setSavedUser(null) }, 1200)
    } catch (err) { alert(err.response?.data?.message || 'Failed to update.') }
    finally { setSavingUser(false) }
  }

  const startEditChallan = (c) => {
    setEditingChallan(c._id)
    setChallanSaved(null)
    setEditChallanForm({
      amount: c.amount  || '',
      txnId:  c.txnId   || '',
      paid:   c.paid    || false,
    })
  }

  const saveChallan = async () => {
    setSavingChallan(true)
    try {
      if (editChallanForm.paid && !challans.find(c => c._id === editingChallan)?.paid) {
        await markChallanPaidAPI({
          challanId: challans.find(c => c._id === editingChallan)?.challanId,
          txnId: editChallanForm.txnId,
          txnDate: new Date().toISOString().split('T')[0],
        })
      }
      setChallanSaved(editingChallan)
      fetchChallans()
      setTimeout(() => { setEditingChallan(null); setChallanSaved(null) }, 1500)
    } catch (err) { alert(err.response?.data?.message || 'Failed to update.') }
    finally { setSavingChallan(false) }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Edit Records</h2>
        <p className="text-sm text-gray-400 mt-0.5">Manage student and challan records</p>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <AlertTriangle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold text-amber-700">Warning</p>
          <p className="text-xs text-amber-600 mt-0.5">Changes made here will immediately reflect in the database. All modifications are logged for audit purposes.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'users',    label: 'Edit Users',    icon: User    },
          { key: 'challans', label: 'Edit Challans', icon: Receipt },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={clsx('flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all',
              activeTab === tab.key
                ? 'border-[#0B5D3B] text-[#0B5D3B]'
                : 'border-transparent text-gray-400 hover:text-gray-600'
            )}>
            <tab.icon size={15} />{tab.label.toUpperCase()}
          </button>
        ))}
      </div>

      {/* ── EDIT USERS ─────────────────────────────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#0B5D3B] bg-gray-50 focus-within:bg-white transition-colors">
              <Search size={15} className="text-gray-400 flex-shrink-0" />
              <input type="text" placeholder="Search by name, email, roll number..."
                value={userSearch} onChange={e => { setUserSearch(e.target.value); setUserPage(1) }}
                className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none" />
            </div>
            <p className="text-xs text-gray-400 mt-1.5">Shows {PAGE_SIZE} records per page</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-700">
                Select User to Edit &nbsp;
                <span className="text-gray-400 font-normal text-xs">
                  Showing {users.length} of {userTotal} (Page {userPage} of {userTotalPages || 1})
                </span>
              </h3>
            </div>

            {userLoading ? (
              <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
            ) : users.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No users found.</div>
            ) : (
              <div className="divide-y divide-gray-50">
                {users.map(user => (
                  <div key={user._id}>
                    <div
                      className={clsx('flex items-center justify-between px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition-colors',
                        editingUser === user._id && 'bg-emerald-50')}
                      onClick={() => editingUser === user._id ? setEditingUser(null) : startEditUser(user)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#f0fdf4' }}>
                          <span className="text-xs font-bold" style={{ color: '#0B5D3B' }}>
                            {user.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{user.fullName}</p>
                          <p className="text-xs text-gray-400">{user.email} · {user.rollNumber}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={clsx('text-xs font-semibold px-2 py-0.5 rounded-lg',
                          user.isVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700')}>
                          {user.isVerified ? 'Verified' : 'Pending'}
                        </span>
                        <span className="text-xs font-medium" style={{ color: '#0B5D3B' }}>
                          {editingUser === user._id ? '▲ Close' : '✏️ Edit'}
                        </span>
                      </div>
                    </div>

                    {editingUser === user._id && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                        className="px-5 pb-5 bg-emerald-50/50 border-t border-emerald-100">
                        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {[
                            { key: 'fullName',         label: 'Full Name'     },
                            { key: 'email',            label: 'Email'         },
                            { key: 'mobile',           label: 'Mobile'        },
                            { key: 'city',             label: 'City'          },
                            { key: 'gender',           label: 'Gender'        },
                            { key: 'qualification',    label: 'Qualification' },
                            { key: 'permanentAddress', label: 'Address', col: 3 },
                          ].map(f => (
                            <div key={f.key} className={f.col === 3 ? 'sm:col-span-2 lg:col-span-3' : ''}>
                              <label className="block text-xs font-semibold text-gray-500 mb-1">{f.label}</label>
                              <input type="text"
                                value={editUserForm[f.key] || ''}
                                onChange={e => setEditUserForm(p => ({ ...p, [f.key]: e.target.value }))}
                                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#0B5D3B] transition-colors" />
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 mt-4">
                          <button onClick={saveUser} disabled={savingUser}
                            className={clsx('flex items-center gap-2 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors disabled:opacity-60',
                              savedUser === editingUser ? 'bg-emerald-500' : '')}
                            style={savedUser !== editingUser ? { background: '#0B5D3B' } : {}}>
                            <Save size={13} />{savingUser ? 'Saving...' : savedUser === editingUser ? '✓ Saved!' : 'Save Changes'}
                          </button>
                          <button onClick={() => setEditingUser(null)}
                            className="text-xs text-gray-500 border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">Page {userPage} of {userTotalPages || 1} · {userTotal} total</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setUserPage(p => Math.max(1, p-1))} disabled={userPage === 1}
                  className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 disabled:opacity-40">
                  <ChevronLeft size={13} /> Previous
                </button>
                <button onClick={() => setUserPage(p => Math.min(userTotalPages || 1, p+1))} disabled={userPage >= (userTotalPages || 1)}
                  className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 disabled:opacity-40">
                  Next <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── EDIT CHALLANS ─────────────────────────────────── */}
      {activeTab === 'challans' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2.5 focus-within:border-[#0B5D3B] bg-gray-50 focus-within:bg-white transition-colors">
              <Search size={15} className="text-gray-400 flex-shrink-0" />
              <input type="text" placeholder="Search by challan ID, student name..."
                value={challanSearch} onChange={e => { setChallanSearch(e.target.value); setChallanPage(1) }}
                className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none" />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-700">
                Select Challan to Edit &nbsp;
                <span className="text-gray-400 font-normal text-xs">
                  Showing {challans.length} of {challanTotal} (Page {challanPage} of {challanTotalPages || 1})
                </span>
              </h3>
            </div>

            {challanLoading ? (
              <div className="p-8 text-center text-gray-400 text-sm">Loading...</div>
            ) : challans.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">No challans found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" style={{ minWidth: 700 }}>
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50">
                      {['Challan ID','Student','Amount','Paid','Date','Action'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {challans.map(c => (
                      <>
                        <tr key={c._id}
                          className={clsx('cursor-pointer transition-colors', editingChallan === c._id ? 'bg-blue-50' : 'hover:bg-gray-50/40')}
                          onClick={() => editingChallan === c._id ? setEditingChallan(null) : startEditChallan(c)}>
                          <td className="px-5 py-3.5 text-xs font-mono font-semibold text-gray-700">{c.challanId}</td>
                          <td className="px-5 py-3.5">
                            <p className="text-sm font-semibold text-gray-800">{c.student?.fullName || '—'}</p>
                            <p className="text-xs text-gray-400 font-mono">{c.student?.rollNumber || ''}</p>
                          </td>
                          <td className="px-5 py-3.5 text-sm font-bold" style={{ color: '#0B5D3B' }}>PKR {Number(c.amount||0).toLocaleString()}</td>
                          <td className="px-5 py-3.5">
                            <span className={clsx('text-xs font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap',
                              c.paid ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-600')}>
                              {c.paid ? '✓ Paid' : '✗ Unpaid'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-gray-400">{c.createdAt?.split('T')[0]}</td>
                          <td className="px-5 py-3.5 text-xs font-semibold" style={{ color: '#0B5D3B' }}>
                            {editingChallan === c._id ? '▲ Close' : '✏️ Edit'}
                          </td>
                        </tr>
                        {editingChallan === c._id && (
                          <tr key={c._id + '_edit'}>
                            <td colSpan={6} className="px-5 pb-4 pt-2 bg-blue-50/50 border-b border-blue-100">
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">Amount (PKR)</label>
                                  <input type="number" value={editChallanForm.amount}
                                    onChange={e => setEditChallanForm(p => ({...p, amount: e.target.value}))}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0B5D3B]" />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">Txn ID</label>
                                  <input type="text" value={editChallanForm.txnId}
                                    onChange={e => setEditChallanForm(p => ({...p, txnId: e.target.value}))}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0B5D3B]" />
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">Payment Status</label>
                                  <select value={editChallanForm.paid ? 'paid' : 'unpaid'}
                                    onChange={e => setEditChallanForm(p => ({...p, paid: e.target.value === 'paid'}))}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#0B5D3B] cursor-pointer">
                                    <option value="unpaid">✗ Unpaid</option>
                                    <option value="paid">✓ Paid</option>
                                  </select>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={saveChallan} disabled={savingChallan}
                                  className={clsx('flex items-center gap-2 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors',
                                    challanSaved === c._id ? 'bg-emerald-500' : 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400')}>
                                  <Save size={13} />{savingChallan ? 'Saving...' : challanSaved === c._id ? '✓ Saved!' : 'Save Changes'}
                                </button>
                                <button onClick={() => setEditingChallan(null)}
                                  className="text-xs text-gray-500 border border-gray-200 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                                  Cancel
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
              <p className="text-sm text-gray-500">Page {challanPage} of {challanTotalPages || 1} · {challanTotal} total</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setChallanPage(p => Math.max(1, p-1))} disabled={challanPage === 1}
                  className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 disabled:opacity-40">
                  <ChevronLeft size={13} /> Previous
                </button>
                <button onClick={() => setChallanPage(p => Math.min(challanTotalPages || 1, p+1))} disabled={challanPage >= (challanTotalPages || 1)}
                  className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 disabled:opacity-40">
                  Next <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
