import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inquiries,postingURL,japanDate,validateListings,requestMessage,validURL} from '../jobs.mjs'

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8')
const sample={id:'test',organization:'University',title:'Researcher',role:'researcher',field:'Physics',location:'Tokyo',deadline:null,url:'https://example.org/jobs'}
test('reject implicit URL repairs and fields coerced from arrays',()=>{
  for(const bad of ['https:example.org','https:///example.org','http:/example.org','https://example.org\\jobs',['https://example.org']])assert.equal(validURL(bad),false)
  for(const extra of [{id:['test']},{role:['faculty']},{deadline:['2027-01-05']}])assert.throws(()=>validateListings([{...sample,...extra}]))
  assert.throws(()=>validateListings(''))
})
test('publication accepts only public data and unique job IDs',()=>{
  assert.deepEqual(validateListings([sample]),[sample])
  for(const extra of [{email:'private@example.org'},{note:'private'},{id:'../'},{deadline:'2027-02-29'},{role:'unknown'},{url:'javascript:alert(1)'}]){
    assert.throws(()=>validateListings([{...sample,...extra}]))
  }
  assert.throws(()=>validateListings([sample,sample]))
  validateListings(JSON.parse(read('listings.json')))
})
test('closing dates use the Japanese calendar date',()=>{
  assert.equal(japanDate(new Date('2026-12-31T14:59:59Z')),'2026-12-31')
  assert.equal(japanDate(new Date('2026-12-31T15:00:00Z')),'2027-01-01')
})
test('the contact envelope fits the Bussei.jp form and rejects bad URLs',()=>{
  for(const url of ['javascript:a','file:///data','https://username:password@example.org','https://example.org/\nfoo','https://example.org/'+'a'.repeat(500)])assert.equal(validURL(url),false)
  const details='助教 1名\n公募URL　https://example.org/jobs?id=11&lang=ja。\n随時募集'
  assert.equal(postingURL(details),'https://example.org/jobs?id=11&lang=ja')
  assert.equal(postingURL('https://user:password@example.org'),'')
  assert.equal(postingURL('URLなし'),'')
  const message=requestMessage({kinds:Object.keys(inquiries),organization:'あ'.repeat(140),details:details.padEnd(2500,'あ'),email:'private@example.org'})
  assert.ok(message.includes(details))
  assert.ok(message.startsWith('【Bussei Jobs お問い合わせ】')&&message.length<3000)
  assert.ok(!message.includes('private@example.org'))
})
test('inquiries support one or more topics without a posting URL',()=>{
  const data={organization:'Example',details:'まずは相談したいです。'}
  for(const kinds of [undefined,[],['job','invalid'],['constructor'],'sponsor'])assert.throws(()=>requestMessage({...data,kinds}))
  assert.match(requestMessage({...data,kinds:['sponsor','banner']}),/企業協賛、バナー掲載/)
  for(const [key,info] of Object.entries(inquiries)){
    assert.ok(requestMessage({...data,kinds:[key]}).includes(info.label[0]))
    for(const name of ['label','summary','hint','example']){
      assert.equal(info[name].length,2)
      assert.ok(info[name].every(s=>s.trim()))
    }
  }
})
for(const prefix of ['','en/'])test('public page '+prefix+' uses the common header and contact protocol',()=>{
  const html=read(prefix+'index.html')
  const header=html.match(/<nav class="bussei-strip".*?<\/nav>/s)[0]
  for(const href of ['https://features.bussei.jp/'+prefix,'https://jobs.bussei.jp/'+prefix,'https://statics.bussei.jp/'+prefix]){
    assert.ok(header.includes('href="'+href+'"'))
    assert.ok(html.match(/<footer.*?<\/footer>/s)[0].includes('href="'+href+'"'))
  }
  assert.match(header,/popovertarget="bussei-menu"/)
  assert.match(html,/method="post" action="https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec"/)
  assert.match(html,/name="topic" value="other"/)
  assert.match(html,/id="editor" disabled/)
  const upcoming=html.match(/<section id="upcoming".*?<\/section>/s)[0]
  assert.ok(upcoming.includes(prefix?'In development':'準備中'))
  assert.equal(upcoming.match(/<li>/g).length,3)
  assert.doesNotMatch(upcoming,/<(?:a|button|input|select)\b/)
  const editor=html.match(/<fieldset id="editor".*?<\/fieldset>\s*<section id="preview"/s)[0]
  assert.deepEqual([...editor.matchAll(/type="checkbox" name="kind" value="([^"]+)"/g)].map(m=>m[1]),Object.keys(inquiries))
  for(const info of Object.values(inquiries))assert.ok(editor.includes(info.label[prefix?1:0]))
  assert.deepEqual([...editor.matchAll(/name="(?!kind")([^"]+)"/g)].map(m=>m[1]),['organization','email','details'])
  assert.equal(editor.match(/<textarea/g).length,1)
})
