import { adminLogin } from './supabase.js'

document.getElementById('adminLoginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault()
  const email = document.getElementById('adminEmail').value
  const password = document.getElementById('adminPassword').value
  const errorDiv = document.getElementById('errorMessage')
  errorDiv.style.display = 'none'
  const result = await adminLogin(email, password)
  if(result.success) location.href = 'admin-dashboard.html'
  else { errorDiv.textContent = result.error || 'Login failed'; errorDiv.style.display = 'block' }
})