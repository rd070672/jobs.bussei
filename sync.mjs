// Refresh the checked-in theme from the sibling sites. The standalone build needs no siblings.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const read = f=>readFileSync(new URL('../'+f,import.meta.url),'utf8').replaceAll('\r\n','\n')
const dir = new URL('./shared/',import.meta.url)
mkdirSync(dir,{recursive:true})
const save=(file,text)=>writeFileSync(new URL(file,dir),text)
const portal='bussei/portal/'
save('brand.css',read(portal+'.vitepress/theme/brand.css'))
save('bussei.svg',read(portal+'src/public/bussei.svg').replace('#1E3A5F','#397524'))
const endpoint=read(portal+'.vitepress/ContactForm.vue').match(/const defaultEndpoint = '([^']+)'/)[1]
save('contact.txt',endpoint+'\n')
for(const lang of ['ja','en']){
  const html=read('llm-bussei/site/'+(lang==='en'?'en/':'')+'index.html')
  const header=html.match(/<nav class="bussei-strip".*?<\/nav>/s)[0]
    .replace(' aria-current="page"','')
    .replace('>Jobs</a>',' aria-current="page">Jobs</a>')
    .replaceAll('https://github.com/rd070672/llm.bussei','https://github.com/rd070672').replaceAll('GitHub (Bussei LLM)','GitHub (rd070672)')
  assert(header.includes('bussei.jp/'+(lang==='en'?'en/':'')+'features/') && header.includes('statics.bussei.jp'))
  assert(header.includes('id="locale"') && header.includes('id="theme"'))
  save(lang+'.html',header+'\n')
}
