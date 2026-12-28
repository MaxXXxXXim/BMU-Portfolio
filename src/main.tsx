import {useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Upload,Download,Search,MapPin,CalendarDays,ArrowUpRight,X,Pencil,ChevronLeft,ChevronRight,Plus,Layers3} from 'lucide-react'
import {Art} from './Art'
import {initial,storageKey,gallery,filterProjects,download,parse,statuses,type Project} from './data'
import manifest from './photos.json'

const imagesFor = (id:string)=>gallery(id,manifest,import.meta.env.BASE_URL)
import './style.css'

const labels = {title:'Назва',location:'Розташування',year:'Рік',description:'Опис робіт'}
function App(){
  const [items,setItems] = useState(initial)
  const [query,search] = useState('')
  const [status,filter] = useState('')
  const [current,select] = useState(items[0])
  const [draft,edit] = useState<Project|null>(null)
  const [slide,show] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const photos = imagesFor(current.id)
  const active = photos[slide] ?? photos[0]
  const visible = filterProjects(items,query,status)
  function save(data:Project[]){
    try {localStorage.setItem(storageKey,JSON.stringify(data))}
    catch {alert('Не вдалося зберегти дані у браузері.');return}
    setItems(data)
    search('')
    filter('')
    dialog.current?.close()
  }
  async function upload(file:File){
    try {
      const data = parse(await file.text())
      if(confirm('Замінити місцевий каталог? Кількість об’єктів у файлі — '+data.length)) save(data)
    } catch { alert('Некоректний JSON. Перевірте поля, статуси та унікальність ID за зразком експорту.') }
  }
  function open(p:Project,adding=false){
    select(p)
    show(0)
    edit(adding?p:null)
    dialog.current?.showModal()
  }
  return <>
    <header><div className="wrap bar">
      <strong><Layers3 size={27}/>БМУ-1</strong><span className="brand">Портфоліо проєктів</span>
      <input hidden ref={input} type="file" accept=".json" onChange={e=>{
        const f=e.target.files?.[0]
        if(f) void upload(f)
        e.target.value=''
      }}/>
      <button onClick={()=>input.current?.click()}><Upload/>Імпорт</button>
      <button onClick={()=>download(items)}><Download/>Експорт JSON</button>
    </div></header>
    <main className="wrap">
      <div className="intro"><div><small>ДЕМОКАТАЛОГ</small>
      <h1>Будівельні проєкти</h1></div>
      <button className="primary" onClick={()=>open({id:String(Date.now()),title:'',location:'',year:'',description:'',status:statuses[0]},true)}><Plus/>Додати проєкт</button></div>
      <section><label className="search"><Search/><input type="search" placeholder="Пошук за назвою, областю або ID" aria-label="Пошук" value={query} onChange={e=>search(e.target.value)}/></label>
      <select aria-label="Статус" value={status} onChange={e=>filter(e.target.value)}>
        <option value="">Усі статуси</option>{statuses.map(s=><option key={s}>{s}</option>)}
      </select><span aria-live="polite">Знайдено {visible.length} з {items.length}</span></section>
      <div className="grid">
        {visible.map(p=>{
          const photo=imagesFor(p.id)[0]
          return <button className="card" key={p.id} onClick={()=>open(p)}>
            <div className="cover" data-is-placeholder={photo.isPlaceholder}>
            {photo.isPlaceholder?<><Art index={items.indexOf(p)}/><span className="illustration">Умовна ілюстрація</span></>:<img src={photo.src} alt=""/>}
            <b className={'badge s'+statuses.indexOf(p.status)}>{p.status}</b></div>
            <div className="body"><h2>{p.title}<ArrowUpRight/></h2>
            <div className="meta"><MapPin/>{p.location}<CalendarDays/>{p.year}</div></div>
          </button>
        })}
      </div>
      {!visible.length && <p>Нічого не знайдено. <button onClick={()=>{search('');filter('')}}>Скинути фільтри</button></p>}
      <footer>Початкові дані та ілюстрації умовні. Зміни зберігаються у цьому браузері.</footer>
    </main>
    <dialog ref={dialog}>
      <div className="bar"><small>ID {current.id}</small><button aria-label="Закрити" onClick={()=>dialog.current?.close()}><X/></button></div>
      {draft ? <form onSubmit={e=>{
        e.preventDefault()
        try {parse(JSON.stringify([draft]))} catch {alert('Заповніть усі поля та вкажіть чотири цифри року.');return}
        save(items.some(p=>p.id===draft.id)?items.map(p=>p.id===draft.id?draft:p):[draft,...items])
      }}>
        {(Object.keys(labels) as (keyof typeof labels)[]).map(k=>{
          const props={required:true,value:draft[k],onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>edit({...draft,[k]:e.target.value})}
          return <label key={k}>{labels[k]}{k==='description'?<textarea {...props}/>:<input {...props}/>}</label>
        })}
        <label>Статус<select value={draft.status} onChange={e=>edit({...draft,status:e.target.value})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
        <button className="primary">Зберегти</button>
      </form>:<>
        <div className="cover" data-is-placeholder={active.isPlaceholder}>{active.isPlaceholder?<Art index={items.indexOf(current)}/>:<img style={{objectFit:'contain'}} src={active.src} alt={current.title}/>}</div>
        {photos.length>1 && <div className="pager"><button aria-label="Попереднє фото" onClick={()=>show((slide+photos.length-1)%photos.length)}><ChevronLeft/></button>{slide+1} / {photos.length}<button aria-label="Наступне фото" onClick={()=>show((slide+1)%photos.length)}><ChevronRight/></button></div>}
        {active.isPlaceholder && <p>Умовна ілюстрація. З міркувань безпеки реальні фото в демокаталозі не використовуються.</p>}
        <h2>{current.title}</h2><p>{current.location} · {current.year} · {current.status}</p>
        <p>{current.description}</p><button className="primary" onClick={()=>edit(current)}><Pencil/>Редагувати</button>
      </>}
    </dialog>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>)
