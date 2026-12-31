import {analyticsScript} from './analytics.mjs'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {inquiries,validateListings} from './jobs.mjs'
import {spectrum} from './spectrum.mjs'
import {writeSitemap} from './sitemap.mjs'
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
const pages=[]
for(const lang of ['ja','en']){
  const en=lang==='en',prefix=en?'en/':''
  pages.push(prefix+'index.html')
  const t=(ja,eng)=>en?eng:ja
  const header=read('shared/'+lang+'.html')
  const links=['Bussei.jp','Features','Review','Notes','Tools','Data &amp; AI','LLM','Jobs','Statics'].map(name=>{
    const sub=name==='Data &amp; AI'?'ai.':name==='Bussei.jp'?'':name.toLowerCase()+'.'
    return `<a href="https://${sub}bussei.jp/${prefix}"${name==='Jobs'?' aria-current="page"':''}>${name}</a>`
  }).join('')
  const field=(name,label,max,extra='')=>`<label>${label}<input name="${name}" maxlength="${max}" required ${extra}></label>`
  write(prefix+'index.html',`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t('求人・公募、企業協賛、バナー掲載のご案内','Jobs, sponsorship and banner advertising')} | Bussei Jobs</title>
<meta name="description" content="${t('物性物理・材料科学の求人・公募、企業協賛、バナー掲載、学会・研究会の告知、共同企画についてご相談いただけます。','Contact Bussei.jp about jobs in condensed matter physics and materials science, sponsorship, banner advertising, events and joint projects.')}">
<meta name="referrer" content="no-referrer">
<link rel="canonical" href="https://jobs.bussei.jp/${prefix}">
<link rel="alternate" hreflang="ja" href="https://jobs.bussei.jp/"><link rel="alternate" hreflang="en" href="https://jobs.bussei.jp/en/">
<link rel="icon" href="/bussei.svg"><link rel="stylesheet" href="/brand.css"><link rel="stylesheet" href="/style.css">
<script type="module" src="/app.mjs"></script><script>${analyticsScript('https://jobs.bussei.jp')}</script></head>
<body class="series-entrance">${header}
<nav class="local-nav" aria-label="Bussei Jobs"><div class="wrap">
<a href="/${prefix}">Jobs</a><a href="#openings">${t('募集中の求人','Open positions')}</a><a href="#submit">${t('お問い合わせ','Contact')}</a>
</div></nav>
<main class="VPHome">
<section class="hero VPHero VPHomeHero"><div class="container">
<h1 class="heading"><span class="text">Bussei Jobs</span></h1>
<p>${t('物性物理・材料科学の求人・公募、<br>企業協賛・バナー掲載のご案内','Jobs in physics and materials science,<br>sponsorship and banner advertising')}</p>
<div class="actions"><a href="#submit">${t('お問い合わせはこちら','Get in touch')}</a><a href="#guide">${t('ご相談の流れ','How it works')}</a></div>
</div></section>
<div class="wrap layout">
<aside id="guide">
<h2>${t('ご相談の流れ','How it works')}</h2>
<p>${t('大学・研究機関・企業・学協会の皆さまから、物性物理・材料科学に関するお知らせやご提案を受け付けています。','We welcome announcements and proposals from universities, research institutes, companies and scientific societies.')}</p>
<ol>
<li><b>${t('ご希望をお知らせください','Tell us what you need')}</b><p>${t('ご用件を選び、概要をご記入ください。時期や予算、掲載原稿が未定でもご相談いただけます。','Select one or more topics and describe your plans. Dates, budget and final copy can come later.')}</p></li>
<li><b>${t('運営者からご連絡します','We’ll get in touch')}</b><p>${t('内容を確認し、対応の可否や必要な情報についてメールでご連絡します。','We’ll review your inquiry and email you about feasibility and any information we need.')}</p></li>
<li><b>${t('条件を確認します','Agree on the details')}</b><p>${t('協賛の方法やバナーの掲載場所・期間・費用などは、個別にご相談のうえ決定します。','We’ll discuss sponsorship arrangements or banner placement, duration and costs with you before proceeding.')}</p></li>
</ol>
<p class="help">${t('求人への応募は、公募元の案内に従ってください。履歴書や未公開の研究データは送らないでください。','Apply directly to the recruiting organization. Please do not send CVs or unpublished research data.')}</p>
</aside>
<section id="submit">
<h2 tabindex="-1" id="form-title">${t('お問い合わせ','Get in touch')}</h2>
<p class="lead">${t('まずはご希望の内容をお知らせください。詳細が決まっていない段階でもご相談いただけます。','Tell us what you have in mind, even if you are still working out the details.')}</p>
<noscript>${t('このフォームには JavaScript が必要です。','This form requires JavaScript.')} <a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','Contact us')}</a></noscript>
<form id="submission" method="post" action="${endpoint}" autocomplete="on">
<input type="hidden" name="lang" value="${lang}"><input type="hidden" name="topic" value="other">
<input type="hidden" name="message"><input name="website" hidden tabindex="-1" autocomplete="off">
<fieldset id="editor" disabled>
<fieldset class="topics">
<legend>${t('ご用件','Topics')} <span>${t('1つ以上選択・複数可','Select one or more')}</span></legend>
<div class="choices">${Object.entries(inquiries).map(([key,info])=>`<label><input type="checkbox" name="kind" value="${key}"><span>${t(...info.label)}<small>${t(...info.summary)}</small></span></label>`).join('')}</div>
</fieldset>
<div class="pair">
${field('organization',t('会社・機関名またはお名前','Organization or name'),140,'autocomplete="organization"')}
${field('email',t('返信用メールアドレス（非公開）','Contact email (private)'),254,'type="email" autocomplete="email" dir="ltr"')}
</div>
<div>
<label for="details">${t('ご希望・ご質問','Your message')}</label>
<p class="notice" id="details-help" aria-live="polite"></p>
<textarea id="details" name="details" required maxlength="2500" rows="5" aria-describedby="details-help"></textarea>
</div>
<p class="notice">${t('送信内容がそのまま公開されることはありません。求人への応募書類は送らないでください。','Your message will not be posted automatically. Please do not submit job applications here.')}</p>
<button type="submit" class="primary">${t('入力内容を確認する','Review submission')}</button>
</fieldset>
<section id="preview" hidden>
<h3 tabindex="-1">${t('お問い合わせ内容の確認','Review your inquiry')}</h3><dl></dl>
<p class="notice">${t('送信すると、Google Apps Script を通じて運営者にメールが届きます。送信結果は次の画面に表示されます。','Your submission will be emailed to the editor via Google Apps Script. The next page shows the delivery status.')} <a target="_blank" rel="noopener" href="https://bussei.jp/${prefix}privacy">${t('プライバシーポリシー','Privacy policy')} ↗</a></p>
<div class="actions"><button type="button" id="edit">${t('修正する','Edit')}</button><button type="submit" class="primary">${t('問い合わせを送信する','Send inquiry')}</button></div>
</section>
</form></section>
<section id="upcoming" aria-labelledby="upcoming-title">
<h2 id="upcoming-title">${t('求人情報の今後の機能','Upcoming job features')} <span>${t('準備中','In development')}</span></h2>
<ul>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/></svg>${t('分野・勤務地・職種での絞り込み','Filters by field, location and position type')}</li>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>${t('求人の詳細ページと掲載管理','Job detail pages and listing management')}</li>
<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 10 8-4m-8 8 8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/></svg>${t('Review・LLMと連携した求人の推薦','Job recommendations through Review and LLM')}</li>
</ul>
</section></div>
<section class="wrap" id="openings"><h2>${t('募集中の求人','Open positions')}</h2><div id="positions"></div></section>
</main>
<footer class="site-links"><nav><a href="https://bussei.jp/${prefix}about">${t('このサイトについて','About')}</a><a href="https://bussei.jp/${prefix}glossary">${t('用語集','Glossary')}</a><a href="https://bussei.jp/${prefix}privacy">${t('プライバシー','Privacy')}</a><a href="https://bussei.jp/${prefix}contact">${t('お問い合わせ','Contact')}</a></nav><nav>${links}</nav><small>© 2026– Bussei.jp. All rights reserved.</small></footer>
<div class="page-scroll"><button type="button" id="up" aria-label="${t('ページの先頭へ','Top')}">↑</button><button type="button" id="down" aria-label="${t('ページの末尾へ','Bottom')}">↓</button>
</div>
</body></html>\n`)
}
writeSitemap(output,pages)
