import { submitClinic } from './supabase.js'

document.getElementById('clinicForm')?.addEventListener('submit', async (e) => {
  e.preventDefault()
  const data = {
    name: document.getElementById('docName')?.value,
    specialist: document.getElementById('docSpecialty')?.value,
    city: document.getElementById('clinicCity')?.value,
    email: document.getElementById('docEmail')?.value,
    phone: document.getElementById('docPhone')?.value,
    location: document.getElementById('clinicAddress')?.value,
    clinic_timing: document.getElementById('clinicTimings')?.value,
    fee: document.getElementById('consultationFee')?.value,
    experience: parseInt(document.getElementById('experience')?.value) || 0,
    languages: document.getElementById('languages')?.value,
    about: document.getElementById('doctorBio')?.value,
    rating: 4.5
  }
  const btn = e.target.querySelector('.btn-submit')
  const original = btn.innerHTML
  btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Submitting...'
  btn.disabled = true
  const result = await submitClinic(data)
  if(result.success){ alert('✅ Submitted! Admin will verify within 48 hours.'); e.target.reset() }
  else alert('❌ Error: ' + result.error)
  btn.innerHTML = original
  btn.disabled = false
})