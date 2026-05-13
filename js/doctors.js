import { getDoctors, getSpecialties, getDoctorsByCity, getDoctorsBySpecialty } from './supabase.js'

let allDoctors = [], currentPage = 1, itemsPerPage = 9

async function loadDoctors(){allDoctors=await getDoctors();await populateFilters();applyFilters()}
async function populateFilters(){
  const specs=await getSpecialties()
  const filter=document.getElementById('filterSpecialty')
  if(filter){filter.innerHTML='<option value="all">All Specialties</option>';specs.forEach(s=>filter.innerHTML+=`<option value="${s}">${s}</option>`)}
}
function renderRatingStars(r){let s='';for(let i=0;i<Math.floor(r);i++)s+='<i class="fas fa-star"></i>';if(r%1>=0.5)s+='<i class="fas fa-star-half-alt"></i>';while(s.split('fa-star').length-1<5)s+='<i class="far fa-star"></i>';return s}
function renderDoctorCard(d){return `<div class="doctor-card" onclick="location.href='doctor-details.html?id=${d.id}'"><div class="doc-avatar"><i class="${d.avatar_icon||'fas fa-user-md'}"></i></div><h4>${d.name}</h4><div class="doctor-spec">${d.specialist}</div><div class="rating">${renderRatingStars(d.rating||4.5)} ${d.rating||4.5}</div><div class="clinic-info"><i class="fas fa-map-marker-alt"></i> ${d.city||'Location'}</div><div class="clinic-info"><i class="far fa-clock"></i> ${d.clinic_timing||'Call'}</div><div class="clinic-info"><i class="fas fa-tag"></i> ${d.fee||'Contact'}</div><button class="btn-book" onclick="event.stopPropagation();alert('Appointment request sent to ${d.name}')"><i class="fas fa-calendar-check"></i> Book</button></div>`}
window.applyFilters=function(){
  let f=[...allDoctors]
  const loc=document.getElementById('filterLocation')?.value.toLowerCase()||''
  const spec=document.getElementById('filterSpecialty')?.value
  const rate=parseInt(document.getElementById('filterRating')?.value)||0
  const sort=document.getElementById('sortBy')?.value
  if(loc)f=f.filter(d=>d.city?.toLowerCase().includes(loc))
  if(spec&&spec!='all')f=f.filter(d=>d.specialist===spec)
  if(rate>0)f=f.filter(d=>(d.rating||0)>=rate)
  if(sort==='rating')f.sort((a,b)=>(b.rating||0)-(a.rating||0))
  else f.sort((a,b)=>a.name.localeCompare(b.name))
  displayWithPagination(f)
}
function displayWithPagination(doctors){
  const totalPages=Math.ceil(doctors.length/itemsPerPage)
  const start=(currentPage-1)*itemsPerPage
  const paginated=doctors.slice(start,start+itemsPerPage)
  const container=document.getElementById('doctorsList')
  const resultSpan=document.getElementById('resultCount')
  if(resultSpan)resultSpan.innerText=`${doctors.length} doctor${doctors.length!==1?'s':''} found`
  container.innerHTML=paginated.length?paginated.map(renderDoctorCard).join(''):'<div class="loading-spinner">No doctors found</div>'
  renderPagination(doctors.length,totalPages)
}
function renderPagination(total,totalPages){
  const div=document.getElementById('pagination')
  if(totalPages<=1){div.innerHTML='';return}
  let btns=''
  for(let i=1;i<=totalPages;i++)btns+=`<button onclick="goToPage(${i})" ${i===currentPage?'style="background:#e67e22;color:white;"':''}>${i}</button>`
  div.innerHTML=btns
}
window.goToPage=function(p){currentPage=p;applyFilters()}
window.resetFilters=function(){
  document.getElementById('filterLocation').value=''
  document.getElementById('filterSpecialty').value='all'
  document.getElementById('filterRating').value='0'
  document.getElementById('sortBy').value='name'
  currentPage=1;applyFilters()
}
function getUrlParams(){
  const url=new URLSearchParams(location.search)
  const loc=url.get('location'),spec=url.get('specialty')
  if(loc)document.getElementById('filterLocation').value=loc
  if(spec&&spec!=='all')setTimeout(()=>{const sel=document.getElementById('filterSpecialty');for(let i=0;i<sel.options.length;i++)if(sel.options[i].value===spec){sel.selectedIndex=i;break}applyFilters()},500)
}
document.addEventListener('DOMContentLoaded',()=>{loadDoctors();setTimeout(getUrlParams,300)})