import {useRef, useState} from 'react'
import {ArrowUpRight, Layers3, Search, X} from 'lucide-react'
import {Art} from './Art'
import entries from './portfolio.json'

type Entry = typeof entries[number]
const kinds = [...new Set(entries.map(entry=>entry.kind))]

export function Cover({entry}:{entry:Pick<Entry,'art'|'isPlaceholder'>}){
  return <div className="cover" data-is-placeholder={entry.isPlaceholder}>
    <Art index={entry.art}/>
    <span className="illustration">Умовна ілюстрація</span>
  </div>
}

export function Portfolio({onDemo}:{onDemo:()=>void}){
  const [query,search] = useState('')
  const [kind,filter] = useState('')
  const [active,select] = useState(entries[0])
  const dialog = useRef<HTMLDialogElement>(null)
  const visible = entries.filter(e=>(!kind || kind===e.kind) &&
    [e.title,e.summary,e.description].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
  return <>
    <header><div className="wrap bar">
      <strong><Layers3 size={27}/>БМУ-1</strong><span className="brand">Навчальне портфоліо</span>
      <button onClick={onDemo}>Демокаталог</button>
    </div></header>
    <main className="wrap">
      <div className="intro"><div><small>АТ «УКРТРАНСГАЗ» · ПОРТФОЛІО ФІЛІЇ</small>
        <h1>БМФ «Укргазпромбуд»</h1>
        <p className="context">Будівельно-монтажну фірму створено у 1975 році. Вона будує, реконструює та ремонтує об’єкти газової галузі, житлової й соціальної інфраструктури.</p>
        <p>Відкриті джерела описують роботу філії загалом. Участь БМУ-1 в окремих проєктах не підтверджено.</p>
      </div></div>
      <section>
        <label className="search"><Search/><input type="search" aria-label="Пошук" placeholder="Пошук за об’єктом або видом робіт" value={query} onChange={e=>search(e.target.value)}/></label>
        <select aria-label="Тип запису" value={kind} onChange={e=>filter(e.target.value)}>
          <option value="">Усі записи</option>{kinds.map(k=><option key={k}>{k}</option>)}
        </select>
        <span aria-live="polite">Знайдено {visible.length} з {entries.length}</span>
      </section>
      <div className="grid">{visible.map(e=>
        <button key={e.title} className="card" onClick={()=>{select(e);dialog.current?.showModal()}}>
          <Cover entry={e}/>
          <div className="body"><small>{e.kind}</small><h2>{e.title}<ArrowUpRight/></h2>
          <div className="meta">{e.summary}</div></div>
        </button>)}</div>
      {!visible.length && <p>Нічого не знайдено. <button onClick={()=>{search('');filter('')}}>Скинути фільтри</button></p>}
      <footer>Джерела — відкриті сторінки АТ «Укртрансгаз» «Будівельно-монтажна фірма “Укргазпромбуд”» та «Сервісні послуги». Ілюстрації умовні.</footer>
    </main>
    <dialog ref={dialog}>
      <div className="bar"><small>{active.kind}</small><button aria-label="Закрити" onClick={()=>dialog.current?.close()}><X/></button></div>
      <Cover entry={active}/>
      <h2>{active.title}</h2><p>{active.description}</p>
      <p>Джерело — профіль БМФ «Укргазпромбуд» на сайті АТ «Укртрансгаз». Окремих даних про участь БМУ-1 немає.</p>
    </dialog>
  </>
}
