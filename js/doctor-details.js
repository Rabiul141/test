import { getDoctorById, getDoctors } from './supabase.js'

async function loadDetails(){
  const id=new URLSearchParams(location.search).get('id')
  if(!id){location.href='doctors.html';return}
  const doc=await getDoctorById(id)
  if(!doc){document.getElementById('doctorDetail').innerHTML='<div class="loading-spinner">Doctor not found</div>';return}
  document.title=`${doc.name} | DocFinder`
  renderDetails(doc)
  loadSimilar(doc)
}
function renderRatingStars(r){let s='';for(let i=0;i<Math.floor(r);i++)s+='<i class="fas fa-star"></i>';if(r%1>=0.5)s+='<i class="fas fa-star-half-alt"></i>';while(s.split('fa-star').length-1<5)s+='<i class="far fa-star"></i>';return s}
function renderDetails(d){
  document.getElementById('doctorDetail').innerHTML=`
    <div class="profile-card"><div class="doc-header"><div class="doc-avatar-large"><i class="${d.avatar_icon||'fas fa-user-md'}"></i></div><div class="doc-title"><h2>${d.name}</h2><div class="doc-specialty-badge" style="background:#fef2e6;display:inline-block;padding:6px 18px;border-radius:40px;color:#d35400;margin:10px 0;"><i class="fas fa-stethoscope"></i> ${d.specialist}</div><div class="rating-large" style="color:#ffb300;font-size:18px;margin:8px 0;">${renderRatingStars(d.rating||4.5)} ${d.rating||4.5}</div><div class="experience"><span><i class="fas fa-calendar-alt"></i> ${d.experience||'N/A'}+ Years</span></div></div></div>
    <div class="info-row" style="display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid #edf2f7;"><div class="info-icon" style="width:42px;height:42px;background:#fef5ec;border-radius:30px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-map-marker-alt"></i></div><div><strong>Location</strong><br><span>${d.city||'Not specified'}</span></div></div>
    <div class="info-row" style="display:flex;align-items:center;gap:16px;padding:14px 0;"><div class="info-icon" style="width:42px;height:42px;background:#fef5ec;border-radius:30px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-rupee-sign"></i></div><div><strong>Fee</strong><br><span style="font-size:22px;font-weight:800;color:#1f8aad;">${d.fee||'Contact'}</span></div></div>
    <button class="btn-appointment" style="width:100%;background:linear-gradient(105deg,#e67e22,#d35400);border:none;padding:16px;border-radius:60px;color:white;font-weight:800;margin-top:20px;cursor:pointer;" onclick="alert('Appointment request sent to ${d.name}')"><i class="fas fa-calendar-check"></i> Book Appointment</button></div>
    <div class="right-panel"><div class="about-card" style="background:white;border-radius:32px;padding:28px;margin-bottom:24px;"><h3><i class="fas fa-user-md"></i> About</h3><p>${d.about||'Experienced healthcare professional dedicated to quality care.'}</p></div>
    <div class="schedule-card" style="background:white;border-radius:32px;padding:28px;"><h3><i class="far fa-clock"></i> Timings</h3><p><i class="far fa-clock"></i> ${d.clinic_timing||'Monday - Saturday: 9AM - 5PM'}</p></div></div>`
}
async function loadSimilar(current){
  const all=await getDoctors()
  const similar=all.filter(d=>d.id!==current.id&&d.specialist===current.specialist).slice(0,4)
  const container=document.getElementById('similarDoctors')
  if(!similar.length){container.innerHTML='<div class="loading-spinner">No similar doctors</div>';return}
  container.innerHTML=similar.map(d=>`<div class="specialty-card" style="cursor:pointer;padding:20px;text-align:center;" onclick="location.href='doctor-details.html?id=${d.id}'"><div class="icon-circle" style="margin:0 auto 16px;"><i class="${d.avatar_icon||'fas fa-user-md'}"></i></div><h4>${d.name}</h4><div class="doctor-spec">${d.specialist}</div><div class="rating" style="color:#ffb300;">${renderRatingStars(d.rating||4.5)}</div><button class="btn-book" style="margin-top:12px;" onclick="event.stopPropagation();location.href='doctor-details.html?id=${d.id}'">View</button></div>`).join('')
}
document.addEventListener('DOMContentLoaded',loadDetails)