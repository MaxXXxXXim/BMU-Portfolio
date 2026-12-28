import sample from './projects.json' with {type:'json'}

export type Project = typeof sample[number]
export const statuses = ['Завершено','У роботі','Призупинено']
const keys = Object.keys(sample[0]) as (keyof Project)[]
export function parse(value:string):Project[] {
  const data = JSON.parse(value)
  if (!Array.isArray(data) || !data.length || data.some(p =>
    !p || keys.some(k=>typeof p[k] !== 'string' || !p[k].trim()) ||
    !statuses.includes(p.status) || !/^[\w-]+$/.test(p.id) || !/^\d{4}$/.test(p.year)
  ) || new Set(data.map(p=>p.id)).size !== data.length) throw Error()
  return data.map(p=>Object.fromEntries(keys.map(k=>[k,p[k]])) as Project)
}
export const storageKey = 'bmu-v1'
export function initial(){
  try { return parse(localStorage.getItem(storageKey) || '') }
  catch { return sample }
}
export function filterProjects(items:Project[],query:string,status:string){
  const term = query.trim().toLowerCase()
  return items.filter(p=>(!status || status===p.status) &&
    [p.title,p.location,p.id,p.year,p.description].join(' ').toLowerCase().includes(term))
}
type GalleryItem = {isPlaceholder:true} | {isPlaceholder:false,src:string}
export function gallery(id:string,manifest:string[],base:string):GalleryItem[]{
  const paths = manifest.filter(p=>!p.includes('/') || p.startsWith(id+'/'))
  if (!paths.length) return [{isPlaceholder: true}]
  return paths.map(p=>({isPlaceholder:false,src:base+'photos/'+p.split('/').map(encodeURIComponent).join('/')}))
}
export function serialize(data:Project[]){
  return JSON.stringify(data,null,2)
}
export function download(data:Project[]){
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([serialize(data)],{type:'application/json'}))
  link.download = 'bmu-portfolio.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
