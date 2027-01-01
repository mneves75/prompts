import { change, empty, validate, type Collection, type Change } from './library.ts'

let db: IDBDatabase | undefined
async function connect() {
  if (db) return db
  return new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open('prompts', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('library')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      db = open.result
      db.onversionchange = () => { open.result.close(); db = undefined }
      db.onclose = () => { db = undefined }
      resolve(db)
    }
  })
}

export async function transact(action?: Change): Promise<Collection> {
  const database = await connect()
  return new Promise((resolve, reject) => {
    const tx = database.transaction('library', action ? 'readwrite' : 'readonly')
    const store = tx.objectStore('library')
    const get = store.get('collection')
    let next: Collection
    let failure: unknown
    get.onsuccess = () => {
      try {
        next = get.result === undefined ? empty() : validate(get.result)
        if (action) {
          next = change(next, action)
          store.put(next, 'collection')
        }
      } catch (e) { failure = e; tx.abort() }
    }
    tx.onabort = () => reject(failure ?? tx.error)
    tx.oncomplete = () => resolve(next)
  })
}
