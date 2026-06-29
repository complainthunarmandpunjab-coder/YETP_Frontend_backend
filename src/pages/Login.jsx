import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLoginAPI } from '../services/api'
import { Lock, User, Eye, EyeOff, ShieldCheck } from 'lucide-react'

export default function Login() {
  const [form, setForm]       = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [show, setShow]       = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      const res = await adminLoginAPI(form)
      localStorage.setItem('adminToken', res.data.data.token)
      localStorage.setItem('adminUser', JSON.stringify(res.data.data.user))
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#f3f4f6' }}>

      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #052b1c 0%, #073d27 40%, #0B5D3B 100%)' }}>

        {/* Decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-10" style={{ background: '#C9A227' }} />
        <div className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full opacity-10" style={{ background: '#C9A227' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-5" style={{ background: 'white' }} />

        {/* Logo top */}
        <div className="relative z-10">
          <img src="/logo-yetp.png" alt="YETP Logo" className="h-14 w-auto object-contain" />
        </div>

        {/* Center text */}
        <div className="relative z-10 space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-semibold uppercase tracking-widest" style={{ background: 'rgba(201,162,39,0.15)', color: '#C9A227', border: '1px solid rgba(201,162,39,0.3)' }}>
              <ShieldCheck size={12} /> Admin Portal
            </div>
            <h1 className="text-4xl font-extrabold text-white leading-tight">
              Youth Empowerment<br />
              <span style={{ color: '#C9A227' }}>Training Program</span>
            </h1>
            <p className="text-base mt-4 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Manage students, challans, and payments — all in one place.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            {[['Students', 'Enrolled'], ['Challans', 'Generated'], ['Courses', 'Available']].map(([label, sub]) => (
              <div key={label} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <p className="text-xs font-semibold text-white">{label}</p>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
          © {new Date().getFullYear()} YETP — Hunarmand Punjab Initiative
        </p>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10">

        {/* Mobile logo */}
        <div className="lg:hidden mb-8 text-center">
          <img src="/logo-yetp.png" alt="YETP Logo" className="h-12 w-auto object-contain mx-auto mb-3" />
          <p className="text-sm font-semibold text-gray-500">Admin Management System</p>
        </div>

        <div className="w-full max-w-md">
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-2xl font-extrabold text-gray-900">Welcome back</h2>
            <p className="text-sm text-gray-400 mt-1">Sign in to your admin account to continue</p>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/60 p-8 border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Username */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Username</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#f0fdf4' }}>
                    <User size={14} style={{ color: '#0B5D3B' }} />
                  </div>
                  <input
                    type="text" required
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    placeholder="Enter username"
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl text-sm text-gray-800 outline-none transition-all placeholder:text-gray-300"
                    onFocus={e => { e.target.style.borderColor = '#0B5D3B'; e.target.style.background = 'white' }}
                    onBlur={e => { e.target.style.borderColor = '#f3f4f6'; e.target.style.background = '#f9fafb' }}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: '#f0fdf4' }}>
                    <Lock size={14} style={{ color: '#0B5D3B' }} />
                  </div>
                  <input
                    type={show ? 'text' : 'password'} required
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Enter password"
                    className="w-full pl-12 pr-12 py-3 bg-gray-50 border-2 border-gray-100 rounded-2xl text-sm text-gray-800 outline-none transition-all placeholder:text-gray-300"
                    onFocus={e => { e.target.style.borderColor = '#0B5D3B'; e.target.style.background = 'white' }}
                    onBlur={e => { e.target.style.borderColor = '#f3f4f6'; e.target.style.background = '#f9fafb' }}
                  />
                  <button type="button" onClick={() => setShow(s => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600">
                    {show ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-4 py-3 rounded-2xl">
                  <span className="mt-0.5">⚠</span> {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit" disabled={loading}
                className="w-full py-3.5 text-white font-bold rounded-2xl transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-1 relative overflow-hidden group"
                style={{ background: 'linear-gradient(135deg, #0B5D3B, #073d27)' }}
              >
                <span className="relative z-10">
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      Signing in...
                    </span>
                  ) : 'Sign In to Admin Panel'}
                </span>
              </button>
            </form>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-center gap-2 mt-6">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#0B5D3B' }} />
            <p className="text-xs text-gray-400">
              Secure Admin Access · YETP Management System
            </p>
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#C9A227' }} />
          </div>
        </div>
      </div>
    </div>
  )
}
