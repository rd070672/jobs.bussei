export const roles = {
  faculty: ['大学教員','Faculty'],
  researcher: ['研究員・ポスドク','Researcher or postdoc'],
  engineer: ['技術職・研究支援職','Technical or research support'],
  industry: ['企業の研究開発職','Industrial R&D'],
  other: ['その他の研究関連職','Other research position']
}

export function japanDate(now=new Date()){
  return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(now)
}
export function validURL(value){
  if(typeof value!=='string'||!/^https?:\/\/[^/\\?#]/i.test(value)||value.includes('\\'))return false
  try{
    const url=new URL(value)
    return /^https?:$/.test(url.protocol) && !url.username && !url.password &&
      !/\s/.test(value) && value.length<=500
  }catch{return false}
}

// Only these fields may be copied into a public, reviewed listing.
export const publicFields=['title','organization','role','field','location','deadline','url']
export function validateListings(rows){
  if(!Array.isArray(rows))throw Error('Listings must be an array')
  const ids=new Set()
  for(const row of rows){
    if(!row||typeof row.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(row.id)||ids.has(row.id))throw Error('Invalid or duplicate id')
    ids.add(row.id)
    if(Object.keys(row).some(k=>!['id',...publicFields].includes(k)))throw Error('Unexpected field in '+row.id)
    if(!['title','organization','location','field'].every(k=>typeof row[k]==='string'&&row[k].trim())
      || typeof row.role!=='string'||!Object.hasOwn(roles,row.role)||!validURL(row.url))throw Error('Invalid listing '+row.id)
    if(row.deadline!==null && (typeof row.deadline!=='string'||!/^\d{4}-\d\d-\d\d$/.test(row.deadline)||
      new Date(row.deadline).toISOString().slice(0,10)!==row.deadline))throw Error('Invalid deadline '+row.id)
  }
  return rows
}

export function postingURL(text){
  for(const url of text.match(/https?:\/\/[^\s<>"「」『』。、，（）]+/gi)||[]){
    const candidate=url.replace(/[.,;]+$/,'')
    if(validURL(candidate))return candidate
  }
  return ''
}

export function requestMessage(data){
  return ['【Bussei Jobs 掲載依頼】','機関・部署　'+data.organization,'',data.details].join('\n')
}
