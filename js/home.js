import { getDoctors, getSpecialties, getDoctorCount } from './supabase.js'

async function loadSpecialties() {
  const specialties = await getSpecialties()
  const grid = document.getElementById('specialtiesGrid')
  const icons = { 'General Physician':'fas fa-user-md','Cardiologist':'fas fa-heartbeat','Dermatologist':'fas fa-smile','Pediatrician':'fas fa-child','Orthopedic':'fas fa-bone','Gynaecologist':'fas fa-female','Ophthalmologist':'fas fa-eye','ENT Specialist':'fas fa-ear-deaf' }
  const colors = ['#e3f2fd','#ffebee','#fce4ec','#e8f5e9','#fff3e0','#f3e5f5','#e0f7fa','#fff8e1']
  if(!specialties.length){grid.innerHTML='<div class="loading-spinner">No specialties</div>';return}
  grid.innerHTML = specialties.map((s,i)=>`<div class="specialty-card" onclick="location.href='doctors.html?specialty=${encodeURIComponent(s)}'"><div class="icon-circle" style="background:${colors[i%colors.length]}"><i class="${icons[s]||'fas fa-stethoscope'}"></i></div><h4>${s}</h4><p>✨ Available</p></div>`).join('')
  const select = document.getElementById('homeSpecialtySelect')
  if(select){select.innerHTML='<option value="all">All Specialities</option>';specialties.forEach(s=>select.innerHTML+=`<option value="${s}">${s}</option>`)}
}

function renderRatingStars(r){let s='';for(let i=0;i<Math.floor(r);i++)s+='<i class="fas fa-star"></i>';if(r%1>=0.5)s+='<i class="fas fa-star-half-alt"></i>';while(s.split('fa-star').length-1<5)s+='<i class="far fa-star"></i>';return `${s} ${r}`}
function renderDoctorCard(d){return `<div class="doctor-card" onclick="location.href='doctor-details.html?id=${d.id}'"><div class="doc-avatar"><i class="${d.avatar_icon||'fas fa-user-md'}"></i></div><h4>${d.name}</h4><div class="doctor-spec">${d.specialist}</div><div class="rating">${renderRatingStars(d.rating||4.5)}</div><div class="clinic-info"><i class="fas fa-map-marker-alt"></i> ${d.city||'Location'}</div><div class="clinic-info"><i class="far fa-clock"></i> ${d.clinic_timing||'Call for hours'}</div><div class="clinic-info"><i class="fas fa-tag"></i> ${d.fee||'Contact'}</div><button class="btn-book" onclick="event.stopPropagation();alert('Appointment request sent to ${d.name}')"><i class="fas fa-calendar-check"></i> Book</button></div>`}

async function loadFeatured() {
  const doctors = await getDoctors()
  const featured = doctors.slice(0,6)
  const container = document.getElementById('featuredDoctors')
  const countSpan = document.getElementById('doctorCount')
  const count = await getDoctorCount()
  if(countSpan) countSpan.innerHTML = `🩺 ${count}+`
  container.innerHTML = featured.length ? featured.map(renderDoctorCard).join('') : '<div class="loading-spinner">No doctors found</div>'
}

document.getElementById('homeSearchBtn')?.addEventListener('click',()=>{
  const loc = document.getElementById('homeLocationInput')?.value||''
  const spec = document.getElementById('homeSpecialtySelect')?.value||'all'
  location.href=`doctors.html?location=${encodeURIComponent(loc)}&specialty=${encodeURIComponent(spec)}`
})

document.addEventListener('DOMContentLoaded',async()=>{await loadSpecialties();await loadFeatured()})