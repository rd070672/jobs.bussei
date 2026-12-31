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

export const inquiries = {
  job: {
    label:['求人・公募の掲載','Job posting'],
    summary:['教員、研究員、技術職、企業の研究開発職など','Faculty, research, technical and R&D positions'],
    hint:['職種や研究分野、勤務地、応募締切などをお知らせください。公募URLがあればご記入ください。','Tell us the role, field, location and closing date, if known. Include a link to the opening if available.'],
    example:['例　物性物理の助教を1名募集する予定です。公募開始前に掲載方法を相談したいです。','We plan to recruit an assistant professor in condensed matter physics. How can we arrange a listing?']
  },
  sponsor: {
    label:['企業協賛','Sponsorship'],
    summary:['Bussei.jpの運営や企画へのご支援','Support for Bussei.jp or a specific project'],
    hint:['協賛の目的や関心のある企画、ご希望の時期などをお知らせください。','Tell us about your goals, any projects of interest and your preferred timing.'],
    example:['例　材料科学の教育活動への協賛を検討しています。どのような支援方法がありますか。','We would like to support materials science education. What sponsorship options are available?']
  },
  banner: {
    label:['バナー掲載','Banner advertising'],
    summary:['研究機器、材料、解析ソフトなどのご紹介','Instruments, materials and research software'],
    hint:['紹介したい製品・サービス、ご希望の掲載先や期間などをお知らせください。リンク先は未定でも構いません。','Describe the product or service, preferred placement and dates, if known. A destination URL is optional.'],
    example:['例　新しい分析装置を紹介したいです。掲載場所、バナーのサイズ、料金を教えてください。','We would like to promote an analytical instrument. What placements, banner sizes and rates are available?']
  },
  event: {
    label:['イベントの告知','Event announcements'],
    summary:['学会、研究会、セミナーの開催案内など','Conferences, workshops and seminars'],
    hint:['お知らせの概要、対象となる方、ご希望の時期などをお書きください。','Describe your announcement, intended audience and preferred timing.'],
    example:['例　材料科学の研究会を開催します。参加者募集のお知らせを掲載できますか。','Could you share a call for participants for our materials science workshop?']
  },
  collaboration: {
    label:['共同企画・連携','Collaboration'],
    summary:['特集や教材の共同制作、産学連携のご提案','Joint features, teaching materials and academic partnerships'],
    hint:['企画のテーマや目的、Bussei.jpと一緒に取り組みたい内容をお知らせください。','Describe your project, its goals and how you would like to work with Bussei.jp.'],
    example:['例　大学と企業で、材料解析の実習教材を共同制作できないか相談したいです。','Could we develop teaching materials for a practical course on materials analysis together?']
  },
  other: {
    label:['その他のご相談','Other inquiries'],
    summary:['掲載内容の変更・終了、新しいご提案など','Updates, removals and other proposals'],
    hint:['ご希望やご質問を自由にお書きください。掲載内容の変更・終了の場合は、対象のページ名やURLをお知らせください。','Tell us what you have in mind. For updates or removals, include the page title or URL.'],
    example:['例　掲載中の公募の締切が変更になりました。','The deadline for our current job posting has changed.']
  }
}

export function requestMessage({kinds,organization,details}){
  if(!Array.isArray(kinds)||!kinds.length||kinds.some(k=>typeof k!=='string'||!Object.hasOwn(inquiries,k)))throw Error('Invalid inquiry type')
  return ['【Bussei Jobs お問い合わせ】','ご用件　'+kinds.map(k=>inquiries[k].label[0]).join('、'),'会社・機関名またはお名前　'+organization,'',details].join('\n')
}
