import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'

// ============================================
// 🔧 REPLACE WITH YOUR SUPABASE CREDENTIALS
// ============================================
const SUPABASE_URL = 'https://kwyowiftpvbrhzyktczv.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt3eW93aWZ0cHZicmh6eWt0Y3p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1NjYwOTEsImV4cCI6MjA5NDE0MjA5MX0.MCxW0TuIHhpWryPh9dvx6V3ouPNE-kGaAV7VruoKwbE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ========== AUTH FUNCTIONS ==========
export async function adminLogin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { success: false, error: error.message }
  const { data: userData } = await supabase.from('users').select('role').eq('id', data.user.id).single()
  if (userData?.role !== 'admin') {
    await supabase.auth.signOut()
    return { success: false, error: 'Unauthorized: Admin access only' }
  }
  return { success: true, user: data.user }
}

export async function adminLogout() {
  const { error } = await supabase.auth.signOut()
  return { success: !error, error: error?.message }
}

export async function isAdminLoggedIn() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return false
  const { data: userData } = await supabase.from('users').select('role').eq('id', session.user.id).single()
  return userData?.role === 'admin'
}

export async function getCurrentAdmin() {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return null
  const { data } = await supabase.from('users').select('*').eq('id', session.user.id).single()
  return data
}

// ========== PUBLIC FUNCTIONS (No login) ==========
export async function getDoctors() {
  const { data, error } = await supabase.from('doctors').select('*').eq('status', 'verified').order('name')
  if (error) return []
  return data
}

export async function getDoctorById(id) {
  const { data, error } = await supabase.from('doctors').select('*').eq('id', id).eq('status', 'verified').single()
  if (error) return null
  return data
}

export async function getSpecialties() {
  const { data, error } = await supabase.from('doctors').select('specialist').eq('status', 'verified')
  if (error) return []
  return [...new Set(data.map(d => d.specialist).filter(Boolean))].sort()
}

export async function getDoctorsBySpecialty(specialist) {
  const { data, error } = await supabase.from('doctors').select('*').eq('specialist', specialist).eq('status', 'verified')
  return error ? [] : data
}

export async function getDoctorsByCity(city) {
  const { data, error } = await supabase.from('doctors').select('*').ilike('city', `%${city}%`).eq('status', 'verified')
  return error ? [] : data
}

export async function getDoctorCount() {
  const { count, error } = await supabase.from('doctors').select('*', { count: 'exact', head: true }).eq('status', 'verified')
  return error ? 0 : count
}

export async function submitClinic(clinicData) {
  const { data, error } = await supabase.from('doctors').insert([{ ...clinicData, status: 'pending', created_at: new Date(), avatar_icon: 'fas fa-user-md' }]).select()
  return error ? { success: false, error: error.message } : { success: true, data }
}

// ========== ADMIN FUNCTIONS ==========
export async function getAllDoctorsForAdmin() {
  const { data, error } = await supabase.from('doctors').select('*').order('created_at', { ascending: false })
  return error ? [] : data
}

export async function getPendingDoctors() {
  const { data, error } = await supabase.from('doctors').select('*').eq('status', 'pending').order('created_at', { ascending: false })
  return error ? [] : data
}

export async function addDoctor(doctorData) {
  const { data, error } = await supabase.from('doctors').insert([{ ...doctorData, status: 'verified', created_at: new Date() }]).select()
  return error ? { success: false, error: error.message } : { success: true, data }
}

export async function updateDoctorStatus(id, status) {
  const { error } = await supabase.from('doctors').update({ status }).eq('id', id)
  return error ? { success: false, error: error.message } : { success: true }
}

export async function deleteDoctor(id) {
  const { error } = await supabase.from('doctors').delete().eq('id', id)
  return error ? { success: false, error: error.message } : { success: true }
}

export async function updateDoctor(id, updates) {
  const { error } = await supabase.from('doctors').update(updates).eq('id', id)
  return error ? { success: false, error: error.message } : { success: true }
}

export async function getAdminStats() {
  const all = await getAllDoctorsForAdmin()
  const verified = all.filter(d => d.status === 'verified')
  const pending = all.filter(d => d.status === 'pending')
  const cities = [...new Set(all.map(d => d.city).filter(Boolean))]
  const specialtyMap = {}
  all.forEach(d => { if (d.specialist) specialtyMap[d.specialist] = (specialtyMap[d.specialist] || 0) + 1 })
  return { total: all.length, verified: verified.length, pending: pending.length, cities: cities.length, specialtyDistribution: specialtyMap }
}