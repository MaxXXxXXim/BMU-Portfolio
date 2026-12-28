import {mkdir, writeFile, rename} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../practice-docs/', import.meta.url))
const pages = {
  home: '',
  company: 'pro-kompaniyu/',
  profile: 'pro-kompaniyu/profil-kompaniyi/',
  services: 'biznesy/servisni-poslugy/',
  bmf: 'biznesy/servisni-poslugy/budivelno-montazhna-firma-ukrgazprombud/',
  contacts: 'kontakty/',
  communication: 'kontakty/kontakty-dlya-zvyazku/',
  news: 'novyny/'
}

function extract(html) {
  const body = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html
  const start = body.search(/<h1\b/i)
  return body.slice(Math.max(0,start)).replace(/<!--[\s\S]*?-->/g,'')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
    .replace(/<(script|style|svg|header|footer|nav|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
    .replace(/<\/?(?:h\d|p|div|li|br|tr|section)\b[^>]*>/gi,'\n')
    .replace(/<[^>]+>/g,' ')
    .replace(/&#(x[\da-f]+|\d+);/gi,(_,n)=>String.fromCodePoint(Number('0'+n)))
    .replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"')
    .split('\n').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean).join('\n')
}

const dir = 'sources/' + new Date().toISOString().replace(/[:.]/g,'-')
await mkdir(root+dir,{recursive:true})
const entries = []
for (const [id,path] of Object.entries(pages)) {
  const url = 'https://www.utg.ua/'+path
  try {
    const res = await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'})
    if (!res.ok) throw Error('HTTP '+res.status)
    const html = await res.text()
    const title = extract(html.match(/<title[^>]*>(.*?)<\/title>/i)?.[1] ?? '')
    const text = extract(html)
    if (!title || !/Укртрансгаз|Укргазпромбуд/i.test(html) || text.length < 30) throw Error('Невідома сторінка')
    const file = dir+'/'+id+'.txt'
    const fetchedAt = new Date().toISOString()
    await writeFile(root+file,[title,url,fetchedAt,'',text,''].join('\n'))
    entries.push({id,title,url,fetchedAt,file})
    console.log(id,title,text.length)
  } catch (e) {
    console.error(id,e.cause?.message ?? e.message)
    process.exitCode = 1
  }
}
// Неповне оновлення не замінює попередній реєстр.
if (entries.length === Object.keys(pages).length) {
  await writeFile(root+dir+'/index.tmp',JSON.stringify(entries,null,2)+'\n')
  await rename(root+dir+'/index.tmp',root+'sources.json')
}

