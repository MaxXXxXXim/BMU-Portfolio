import { mkdir, readdir, writeFile, copyFile, unlink, readFile } from 'node:fs/promises'
import { dirname } from 'node:path'

async function scan(root, prefix = '') {
  const files = []
  for (const entry of await readdir(root + '/' + prefix, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || /^readme\.md$/i.test(entry.name)) continue
    const path = prefix + entry.name
    if (entry.isDirectory()) files.push(...await scan(root, path + '/'))
    if (entry.isFile()) files.push(path)
  }
  return files.sort()
}

for (const dir of ['photos', 'practice-docs', '.local', 'public/photos', 'src'])
  await mkdir(dir, {recursive:true})

const docs = await scan('practice-docs')
const photos = (await scan('photos')).filter(p => /\.(jpe?g|png|webp|gif|avif)$/i.test(p))
const save = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n')
await save('.local/documents.json', docs)

// Видаляємо лише попередні копії, які більше не мають джерела.
const previous = JSON.parse(await readFile('src/photos.json','utf8').catch(() => '[]'))
for (const path of await scan('public/photos')) {
  if (previous.includes(path) && !photos.includes(path)) await unlink('public/photos/' + path)
}
for (const path of photos) {
  const dest = 'public/photos/' + path
  await mkdir(dirname(dest), {recursive:true})
  await copyFile('photos/' + path, dest)
}
await save('src/photos.json', photos)
console.log('Фото:', photos.length, 'Документи:', docs.length)
