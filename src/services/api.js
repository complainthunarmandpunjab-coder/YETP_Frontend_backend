import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 30000,
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken')
  if (token) config.headers['X-API-Key'] = token
  return config
})

// Auth
export const adminLoginAPI        = (data)       => API.post('/admin/login', data)

// Dashboard
export const getDashboardStatsAPI = ()           => API.get('/admin/dashboard-stats')
export const getMonthlyStatsAPI   = ()           => API.get('/admin/monthly-stats')

// Students
export const getStudentsAPI       = (params)     => API.get('/admin/students', { params })
export const getStudentByIdAPI    = (id)         => API.get(`/admin/students/${id}`)
export const updateStudentAPI     = (id, data)   => API.put(`/admin/students/${id}`, data)
export const deleteStudentAPI     = (id)         => API.delete(`/admin/students/${id}`)
export const updateTestScoreAPI   = (id, data)   => API.patch(`/admin/students/${id}/test`, data)

// Challans
export const getChallansAPI       = (params)     => API.get('/admin/challans', { params })
export const markChallanPaidAPI   = (data)       => API.post('/admin/challans/mark-paid', data)
export const updateChallanAPI     = (id, data)   => API.put(`/admin/challans/${id}`, data)

export default API
