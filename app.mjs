import {roles, japanDate, requestMessage, validateListings, postingURL} from './jobs.mjs'

const $=s=>document.querySelector(s)
const en=document.documentElement.lang==='en'
const t=(ja,english)=>en?english:ja
const form=$('#submission'), editor=$('#editor'), preview=$('#preview')
const {details,email}=form.elements
const setTheme=dark=>{
  document.documentElement.classList.toggle('dark',dark)
  $('#theme').setAttribute('aria-checked',String(dark))
}
try{setTheme(localStorage.getItem('theme')==='dark')}catch{}
$('#theme').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark')
  setTheme(dark)
  try{localStorage.setItem('theme',dark?'dark':'light')}catch{}
}
$('#locale').onclick=e=>{e.currentTarget.hash=location.hash}
$('#up').onclick=()=>window.scrollTo(0,0)
$('#down').onclick=()=>window.scrollTo(0,document.documentElement.scrollHeight)
const controls=$('.page-scroll')
function avoidOverlap(){
  const area=controls.getBoundingClientRect()
  const overlap=[...document.querySelectorAll('#submit,#guide,#openings,#upcoming,.site-links a')].some(element=>{
    const section=element.getBoundingClientRect()
    return section.right>area.left && section.top<area.bottom && section.bottom>area.top
  })
  controls.classList.toggle('over-form',overlap)
}
new ResizeObserver(avoidOverlap).observe(document.body)
window.addEventListener('scroll',avoidOverlap,{passive:true})
window.addEventListener('resize',avoidOverlap)

editor.addEventListener('input',e=>e.target.setCustomValidity(''))
function focusSection(node){
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start'})
}
function edit(){
  preview.hidden=true
  editor.disabled=false
  editor.hidden=false
  avoidOverlap()
}
$('#edit').onclick=()=>{edit();focusSection($('#form-title'))}
window.addEventListener('pageshow',edit)
let sending=false
window.addEventListener('pageshow',()=>{sending=false})
form.addEventListener('submit',event=>{
  if(sending){event.preventDefault();return}
  if(!preview.hidden){
    sending=true
    return
  }
  event.preventDefault()
  for(const el of editor.querySelectorAll('input:not([type=checkbox]),textarea')){
    el.value=el.value.trim()
  }
  const page=postingURL(details.value)
  if(!page)details.setCustomValidity(t('掲載依頼に公式の公募URL（https://…）を1行で記載してください。','Include the official posting URL (https://…) on its own line.'))
  if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.value))email.setCustomValidity(t('返信可能なメールアドレスを入力してください。','Enter a valid email address.'))
  if(!form.reportValidity())return
  const data=Object.fromEntries(new FormData(form))
  const message=requestMessage(data)
  if(message.replaceAll('\n','\r\n').length>3000){
    details.setCustomValidity(t('改行を減らすか、掲載依頼を短くしてください。','Please shorten your message or reduce the number of line breaks.'))
    details.reportValidity()
    return
  }
  const list=preview.querySelector('dl')
  list.replaceChildren()
  for(const name of ['organization','email','details']){
    const label=document.createElement('dt'), value=document.createElement('dd')
    label.textContent=form.elements[name].labels[0].firstChild.textContent
    value.textContent=data[name]
    list.append(label,value)
  }
  // The public form has no recipient field. Only the existing contact API receives data.
  for(const [key,value] of Object.entries({message,page,reply:data.email})){
    const input=form.elements[key]||document.createElement('input')
    input.type='hidden'
    input.name=key
    input.value=value
    form.append(input)
  }
  editor.disabled=true
  editor.hidden=true
  preview.hidden=false
  focusSection(preview.querySelector('h3'))
})
edit()

async function showListings(){
  const response=await fetch('/listings.json',{cache:'no-cache'})
  if(!response.ok)throw Error('Listings unavailable')
  const rows=validateListings(await response.json())
  const today=japanDate()
  const active=rows.filter(r=>!r.deadline||r.deadline>=today)
    .sort((a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999'))
  for(const row of active){
    const entry=document.createElement('article')
    entry.id='job-'+row.id
    const link=document.createElement('a')
    link.href=row.url
    link.textContent=row.title+' ↗'
    const heading=document.createElement('h3'),details=document.createElement('p')
    heading.append(link)
    details.textContent=[row.organization,t(...roles[row.role]),row.field,row.location,
      row.deadline?t('締切 ','Closes ')+row.deadline:t('随時募集','Open until filled')].join('　·　')
    entry.append(heading,details)
    $('#positions').append(entry)
  }
  if(!active.length){
    const note=document.createElement('p')
    note.textContent=t('現在、掲載中の求人はありません。','There are no open positions listed at present.')
    const request=document.createElement('a')
    request.href='#submit'
    request.textContent=t('採用担当の方は掲載を依頼できます。','Employers can submit an opening.')
    note.append(' ',request)
    $('#positions').append(note)
  }
  $('#openings').hidden=false
  if(location.hash.startsWith('#job-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
showListings().catch(()=>{
  $('#openings').hidden=false
  $('#positions').textContent=t('公募一覧を取得できませんでした。時間をおいて再読み込みしてください。','The listings could not be loaded. Please reload the page later.')
})
