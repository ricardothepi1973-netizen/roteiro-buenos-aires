/* Persistência local do roteiro: IndexedDB, sem dependências externas. */
(() => {
  'use strict';
  const DB_NAME = 'buenos-aires-roteiro';
  const STORE = 'documents';
  let dbPromise;

  function open() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(resolve => {
      if (!('indexedDB' in window)) return resolve(null);
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => db.close();
          resolve(db);
        };
        req.onerror = () => { console.warn('IndexedDB indisponível:', req.error); resolve(null); };
        req.onblocked = () => { console.warn('IndexedDB bloqueado por outra aba.'); resolve(null); };
      } catch (err) { console.warn('IndexedDB não pôde iniciar:', err); resolve(null); }
    });
    return dbPromise;
  }

  async function load() {
    const db = await open();
    if (!db) return null;
    return new Promise(resolve => {
      const result = {};
      try {
        const tx = db.transaction(STORE, 'readonly');
        const store = tx.objectStore(STORE);
        const a = store.get('state');
        const b = store.get('baseline');
        a.onsuccess = () => result.state = a.result || null;
        b.onsuccess = () => result.baseline = b.result || null;
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => resolve(null);
        tx.onabort = () => resolve(null);
      } catch (err) { console.warn('Erro ao consultar IndexedDB:', err); resolve(null); }
    });
  }

  async function save(state, baseline) {
    const db = await open();
    if (!db) return false;
    return new Promise(resolve => {
      try {
        const tx = db.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        store.put(state, 'state');
        if (baseline) store.put(baseline, 'baseline');
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => { console.warn('Falha ao gravar IndexedDB:', tx.error); resolve(false); };
        tx.onabort = () => resolve(false);
      } catch (err) { console.warn('Falha ao gravar IndexedDB:', err); resolve(false); }
    });
  }

  window.BAStorage = {load, save};
})();
