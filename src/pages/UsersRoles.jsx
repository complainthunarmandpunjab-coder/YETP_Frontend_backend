import { useState } from 'react'
import { Shield, CheckCircle } from 'lucide-react'
import clsx from 'clsx'

const rolePermissions = [
  { role: 'super_admin',     label: 'Super Admin',     badge: 'bg-red-100 text-red-700',
    modules: ['Dashboard','Students','Challans','Payments','Reports','Edit Records','Users & Roles','Audit Logs','Settings'] },
  { role: 'admin',           label: 'Admin',           badge: 'bg-blue-100 text-blue-700',
    modules: ['Dashboard','Students','Challans','Reports'] },
  { role: 'finance_manager', label: 'Finance Manager', badge: 'bg-emerald-100 text-emerald-700',
    modules: ['Dashboard','Payments','Challans','Reports'] },
  { role: 'data_entry',      label: 'Data Entry',      badge: 'bg-purple-100 text-purple-700',
    modules: ['Students','Challans'] },
  { role: 'reporting_user',  label: 'Reporting User',  badge: 'bg-gray-100 text-gray-700',
    modules: ['Dashboard','Reports'] },
]

const allModules = ['Dashboard','Students','Challans','Payments','Reports','Edit Records','Users & Roles','Audit Logs','Settings']

export default function UsersRoles() {
  const [activeTab, setActiveTab] = useState('users')

  const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{"name":"YETP Admin","email":"admin@yetp.pk"}')

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800">Users & Roles</h2>
        <p className="text-sm text-gray-400 mt-0.5">System access management</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {['users', 'roles'].map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={clsx('px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all',
              activeTab === t ? 'bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
            )}
            style={activeTab === t ? { color: '#0B5D3B' } : {}}
          >
            {t === 'users' ? 'System Users' : 'Role Permissions'}
          </button>
        ))}
      </div>

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {['User','Role','Status','Actions'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: '#f0fdf4' }}>
                        <span className="text-sm font-bold" style={{ color: '#0B5D3B' }}>
                          {adminUser.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{adminUser.name}</p>
                        <p className="text-xs text-gray-400">{adminUser.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-red-100 text-red-700">Super Admin</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg w-fit">
                      <CheckCircle size={11} /> Active
                    </span>
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-400">—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="px-5 py-4 border-t border-gray-100 bg-amber-50/50">
            <p className="text-xs text-amber-600 font-medium">
              ℹ️ YETP currently supports a single admin account. Multi-user support can be added via backend configuration.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="space-y-4">
          {rolePermissions.map(role => (
            <div key={role.role} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="p-2 rounded-xl" style={{ background: '#f0fdf4' }}>
                  <Shield size={16} style={{ color: '#0B5D3B' }} />
                </div>
                <span className={clsx('text-sm font-bold px-2.5 py-1 rounded-lg', role.badge)}>{role.label}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {allModules.map(module => {
                  const has = role.modules.includes(module)
                  return (
                    <span key={module} className={clsx('text-xs font-medium px-2.5 py-1 rounded-lg border',
                      has ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-50 text-gray-300 border-gray-100'
                    )}>
                      {has ? '✓ ' : '✗ '}{module}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
