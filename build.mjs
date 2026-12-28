import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {validateListings,roles} from './jobs.mjs'
import {spectrum} from './spectrum.mjs'
const dir=new URL('./',import.meta.url)
const read=f=>readFileSync(new URL(f,dir),'utf8')
const output=new URL('dist/',dir)
mkdirSync(new URL('en/',output),{recursive:true})
const write=(file,text)=>writeFileSync(new URL(file,output),text)
const rows=validateListings(JSON.parse(read('listings.json')))
const endpoint=process.env.BUSSEI_CONTACT_URL?.trim()||read('shared/contact.txt').trim()
if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint))throw Error('Invalid contact endpoint')
write('spectrum.svg',spectrum())
for(const file of ['shared/brand.css','shared/bussei.svg','jobs.mjs','app.mjs','style.css']){
  copyFileSync(new URL(file,dir),new URL(file.split('/').at(-1),output))
}
write('CNAME','jobs.bussei.jp\n')
write('listings.json',JSON.stringify(rows))
write('robots.txt','User-agent: *\nAllow: /\n')
for(const lang of ['ja','en']){
  const en=lang==='en',prefix=en?'en/':''
  const t=(ja,eng)=>en?eng:ja
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
  const options=Object.entries(roles).map(([key,pair])=>`<option value="${key}">${escape(t(...pair))}</option>`).join('')
  const header=read('shared/'+lang+'.html')
  const links=['','review.','notes.','tools.','ai.','llm.','jobs.','statics.'].map((s,i)=>
    `<a href="https://${s}bussei.jp/${prefix}"${i===6?' aria-current="page"':''}>${['Bussei.jp','Review','Notes','Tools','Data &amp; AI','LLM','Jobs','Statics'][i]}</a>`).join('')
  const field=(name,label,max,extra='')=>`<label>${label}<input name="${name}" maxlength="${max}" required ${extra}></label>`
  write(prefix+'index.html',`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t('物性物理・材料科学の求人・公募情報','Physics and materials science jobs')} | Bussei Jobs</title>
<meta name="description" content="${t('大学・研究機関・企業から、物性物理と材料科学に関わる教員、研究員、技術職、研究開発職の公募情報を募集しています。','Submit a faculty, research, technical or industrial R&D opening in condensed matter physics or materials science.')}">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="https://jobs.bussei.jp/${prefix}">
<link rel="alternate" hreflang="ja" href="https://jobs.bussei.jp/"><link rel="alternate" hreflang="en" href="https://jobs.bussei.jp/en/">
<link rel="icon" href="/bussei.svg"><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/style.css">
<script type="module" src="/app.mjs"></script></head>
<body class="series-entrance">${header}
<nav class="local-nav" aria-label="${t('求人情報','Jobs')}"><div class="wrap">
<a href="/${prefix}">Jobs</a><a href="#guide">${t('掲載の流れ','How it works')}</a><a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','Contact')}</a>
</div></nav>
<main class="VPHome">
<section class="hero VPHero VPHomeHero"><div class="container">
<h1 class="heading"><span class="text">Bussei Jobs</span></h1>
<p>${t('物性物理・材料科学の<br>求人・公募情報を募集しています','Share an opening in condensed matter<br>physics or materials science')}</p>
<div class="actions"><a href="#submit">${t('掲載を依頼する','Submit a job')}</a><a href="#guide">${t('掲載の流れ','How it works')}</a></div>
</div></section>
<section class="wrap" id="openings" hidden><h2>${t('募集中の求人','Open positions')}</h2><div id="positions"></div></section>
<div class="wrap layout">
<aside id="guide">
<h2>${t('掲載の流れ','How it works')}</h2>
<p>${t('大学・研究機関・企業から、公開中の求人・公募情報を受け付けています。','We welcome public openings from universities, research institutes, laboratories and companies.')}</p>
<ol>
<li><b>${t('公募情報を送る','Send the announcement')}</b><p>${t('機関の採用ページや JREC-IN Portal など、募集要項を確認できるURLをご用意ください。','Provide a link to the official announcement on your institution’s website or JREC-IN Portal.')}</p></li>
<li><b>${t('運営者が内容を確認','Editorial review')}</b><p>${t('募集内容と応募先を確認します。送信した内容がそのまま公開されることはありません。','We check the details and application link before publication. Submissions are not published automatically.')}</p></li>
<li><b>${t('公募元のページへ案内','Direct readers to the official posting')}</b><p>${t('掲載後は、応募者が公募元のページで条件を確認し、直接応募します。','Readers follow the official link to check the terms and apply directly to the recruiting organization.')}</p></li>
</ol>
<p class="help">${t('掲載後の訂正・募集終了のご連絡は、公募URLを添えて','For corrections or early closures, include the posting URL and ')}<a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','contact us')}</a>${t('ください。','.')}</p>
</aside>
<section id="submit">
<h2 tabindex="-1" id="form-title">${t('求人・公募の掲載依頼','Submit a job')}</h2>
<p class="lead">${t('掲載を希望する公募を1件ずつご入力ください。','Please submit one opening at a time.')}</p>
<noscript>${t('掲載依頼には JavaScript が必要です。','This form requires JavaScript.')} <a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','Contact us')}</a></noscript>
<form id="submission" method="post" action="${endpoint}" autocomplete="on">
<input type="hidden" name="lang" value="${lang}"><input type="hidden" name="topic" value="other">
<input type="hidden" name="message"><input name="website" hidden tabindex="-1" autocomplete="off">
<fieldset id="editor" disabled>
${field('title',t('公募の件名','Position title'),150,'placeholder="'+t('例　物性物理学分野 助教（任期なし）','e.g. Assistant Professor in Condensed Matter Physics')+'"')}
${field('organization',t('機関名・部署名','Organization and department'),140,'autocomplete="organization"')}
<div class="pair"><label>${t('職種','Position type')}<select name="role" required><option value="">${t('選択してください','Select a type')}</option>${options}</select></label>
${field('field',t('研究分野','Research field'),100,'placeholder="'+t('例　磁性、薄膜材料','e.g. Magnetism, thin films')+'"')}</div>
<div class="pair">${field('location',t('勤務地','Location'),120,'placeholder="'+t('例　神奈川県横浜市','e.g. Yokohama, Japan')+'"')}
<label>${t('応募締切','Closing date')}<input type="date" name="deadline" required></label></div>
<label class="check"><input type="checkbox" name="rolling">${t('随時募集・採用が決まり次第終了','Open until filled')}</label>
${field('url',t('公式の公募URL','Official posting URL'),500,'type="url" placeholder="https://" dir="ltr"')}
${field('email',t('連絡用メールアドレス（非公開）','Contact email (private)'),254,'type="email" autocomplete="email" dir="ltr"')}
<label>${t('運営者への連絡事項（任意・非公開）','Note to the editor (optional, private)')}<textarea name="note" maxlength="1000" rows="3"></textarea></label>
<p class="notice">${t('求職者の応募は受け付けていません。履歴書や個人の研究データは送らないでください。','This form is for employers. Please do not submit applications, CVs or private research data.')}</p>
<button type="submit" class="primary">${t('入力内容を確認する','Review submission')}</button>
</fieldset>
<section id="preview" hidden>
<h3 tabindex="-1">${t('掲載内容の確認','Review your submission')}</h3><dl></dl>
<p class="notice">${t('送信すると、Google Apps Script を通じて運営者にメールが届きます。送信結果は次の画面に表示されます。','Your submission will be emailed to the editor via Google Apps Script. The next page shows the delivery status.')} <a target="_blank" rel="noopener" href="https://bussei.jp/${prefix}privacy">${t('プライバシーポリシー','Privacy policy')} ↗</a></p>
<div class="actions"><button type="button" id="edit">${t('修正する','Edit')}</button><button type="submit" class="primary">${t('掲載を依頼する','Send request')}</button></div>
</section>
</form></section>
<section id="upcoming" aria-labelledby="upcoming-title">
<h2 id="upcoming-title">${t('今後の機能','Upcoming features')} <span>${t('準備中','In development')}</span></h2>
<ul>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/></svg>${t('分野・勤務地・職種での絞り込み','Filters by field, location and position type')}</li>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>${t('求人の詳細ページと掲載管理','Job detail pages and listing management')}</li>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 8-4m-8 8 8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/></svg>${t('Review・LLMと連携した求人の推薦','Job recommendations through Review and LLM')}</li>
</ul>
</section></div>
</main>
<footer class="site-links"><nav><a href="https://bussei.jp/${prefix}glossary">${t('用語集','Glossary')}</a><a href="https://bussei.jp/${prefix}about">${t('運営者情報','About')}</a><a href="https://bussei.jp/${prefix}privacy">${t('プライバシー','Privacy')}</a><a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','Contact')}</a></nav><nav>${links}</nav><small>© 2026– Bussei.jp. All rights reserved.</small></footer>
<div class="page-scroll"><button type="button" id="up" aria-label="${t('ページの先頭へ','Top')}">↑</button><button type="button" id="down" aria-label="${t('ページの末尾へ','Bottom')}">↓</button>
<a class="ask-site" href="https://llm.bussei.jp/${prefix}#ask"><i aria-hidden="true"></i>${t('質問する','Ask Bussei.jp')}</a></div>
</body></html>\n`)
}
