import {inquiries, roles, japanDate, requestMessage, validateListings, postingURL} from './jobs.mjs'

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

const topics=[...editor.querySelectorAll('input[name="kind"]')]
const selected=()=>topics.filter(input=>input.checked).map(input=>input.value)
function updateTopics(){
  const kinds=selected()
  topics[0].setCustomValidity(kinds.length?'':t('ご用件を1つ以上選択してください。','Please choose at least one topic.'))
  const info=kinds.length===1?inquiries[kinds[0]]:null
  $('#details-help').textContent=info?t(...info.hint):t('ご希望の内容や時期など、わかる範囲でお書きください。','Describe your plans and any preferred dates, if known.')
  details.placeholder=info?t(...info.example):t('ご相談の概要をご記入ください。','Give us a brief overview of your inquiry.')
  details.setCustomValidity('')
}
for(const input of topics)input.addEventListener('change',updateTopics)
editor.addEventListener('input',e=>e.target.setCustomValidity(''))
function focusSection(node){
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start'})
}
function edit(){
  preview.hidden=true
  editor.disabled=false
  editor.hidden=false
  updateTopics()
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
  if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.value))email.setCustomValidity(t('返信可能なメールアドレスを入力してください。','Enter a valid email address.'))
  if(!form.reportValidity())return
  const data={kinds:selected(),organization:form.elements.organization.value,email:email.value,details:details.value}
  const message=requestMessage(data)
  if(message.replaceAll('\n','\r\n').length>3000){
    details.setCustomValidity(t('改行を減らすか、お問い合わせ内容を短くしてください。','Please shorten your message or reduce the number of line breaks.'))
    details.reportValidity()
    return
  }
  const list=preview.querySelector('dl')
  list.replaceChildren()
  function addRow(title,text){
    const label=document.createElement('dt'), value=document.createElement('dd')
    label.textContent=title
    value.textContent=text
    list.append(label,value)
  }
  addRow(t('ご用件','Topics'),data.kinds.map(k=>t(...inquiries[k].label)).join(t('、',', ')))
  for(const name of ['organization','email','details'])addRow(form.elements[name].labels[0].firstChild.textContent,data[name])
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
    request.textContent=t('求人掲載のご相談はこちら','Ask about posting a job')
    request.onclick=()=>{
      edit()
      topics.find(input=>input.value==='job').checked=true
      updateTopics()
    }
    note.append(' ',request)
    $('#positions').append(note)
  }
  if(location.hash.startsWith('#job-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
showListings().catch(()=>{
  $('#positions').textContent=t('公募一覧を取得できませんでした。時間をおいて再読み込みしてください。','The listings could not be loaded. Please reload the page later.')
})
