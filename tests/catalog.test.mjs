import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, unlinkSync, rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import {filterProjects, gallery, parse, serialize} from '../src/data.ts'
import portfolio from '../src/portfolio.json' with {type:'json'}

test('Публічний каталог містить лише текст і посилання на умовні ілюстрації',()=>{
  assert.equal(portfolio.length,6)
  for (const entry of portfolio) {
    assert.deepEqual(Object.keys(entry).sort(),['art','description','isPlaceholder','kind','summary','title'])
    assert.equal(entry.isPlaceholder,true)
    assert.ok([0,1,2].includes(entry.art))
    for (const text of [entry.title,entry.kind,entry.summary,entry.description]) {
      assert.doesNotMatch(text, /[\d@<>№]|https?:|вул\.|тел\.|адреса|договір|координат/iu)
    }
  }
})

test('Індексація порожніх папок, вкладених файлів і видалених копій', t=>{
  const cwd = mkdtempSync(join(tmpdir(),'bmu-test-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  const script = fileURLToPath(new URL('../scripts/index.mjs',import.meta.url))
  const run = ()=>execFileSync(process.execPath,[script],{cwd})
  const read = name=>JSON.parse(readFileSync(join(cwd,name),'utf8'))
  run()
  assert.deepEqual(read('src/photos.json'),[])
  assert.deepEqual(read('.local/documents.json'),[])
  mkdirSync(join(cwd,'photos/001'))
  mkdirSync(join(cwd,'practice-docs/sources'))
  for(const name of ['photos/001/тест.JPG','photos/a.txt','practice-docs/.gitkeep',
    'practice-docs/README.md','practice-docs/sources/bmf.txt'])
    writeFileSync(join(cwd,name),'test')
  run()
  assert.deepEqual(read('src/photos.json'),['001/тест.JPG'])
  assert.deepEqual(read('.local/documents.json'),['sources/bmf.txt'])
  const copy = join(cwd,'public/photos/001/тест.JPG')
  assert.equal(readFileSync(copy,'utf8'),'test')
  assert.equal(existsSync(join(cwd,'public/sources/bmf.txt')),false)
  unlinkSync(join(cwd,'photos/001/тест.JPG'))
  run()
  assert.equal(existsSync(copy),false)
  assert.deepEqual(read('src/photos.json'),[])
})

const a = {id:'001',title:'Корпус',location:'Полтава',year:'2025',status:'Завершено',description:'Монтаж'}
const b = {...a,id:'002',title:'Склад',status:'У роботі'}
const items = [a,b]

test('Пошук без урахування регістру, фільтр і порожня видача',()=>{
  assert.deepEqual(filterProjects(items,'',''),items)
  assert.deepEqual(filterProjects(items,' КОРПУС ',''),[a])
  assert.deepEqual(filterProjects(items,'полтав','У роботі'),[b])
  assert.deepEqual(filterProjects(items,'002','Завершено'),[])
  assert.deepEqual(filterProjects(items,'','Завершено'),[a])
})

test('Експорт та повторний імпорт зберігають записи',()=>{
  assert.deepEqual(parse(serialize(items)),items)
})
test('Імпорт відхиляє пошкоджені дані, дублікати та невідомі статуси',()=>{
  assert.throws(()=>parse('{'))
  for(const value of [[],{},[a,a],[{...a,title:''}],[{...a,year:'25'}],[{...b,status:'?'}]])
    assert.throws(()=>parse(JSON.stringify(value)))
})
test('Галерея відрізняє заглушку від спільних і власних файлів',()=>{
  assert.deepEqual(gallery('001',['002/x.jpg'],'./'),[{isPlaceholder:true}])
  assert.deepEqual(gallery('001',['001/a b.jpg','c.png'],'./'),[
    {isPlaceholder:false,src:'./photos/001/a%20b.jpg'},
    {isPlaceholder:false,src:'./photos/c.png'}
  ])
})
