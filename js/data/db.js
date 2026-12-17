let dbPromise = null;

/**
 * Öffnet die Datenbank (einmal pro Seitenaufruf) und legt beim ersten Start die Speicher an.
 * @returns {Promise<IDBDatabase>} Die Datenbank.
 */
export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB nicht verfügbar'));
      return;
    }
    const request = indexedDB.open('oche', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      const sessions = db.createObjectStore('sessions', { keyPath: 'id' });
      sessions.createIndex('byDay', 'day');
      sessions.createIndex('byKind', 'kind');
      const visits = db.createObjectStore('visits', { keyPath: 'id' });
      visits.createIndex('bySession', 'sessionId');
      visits.createIndex('byDay', 'day');
    };
    request.onsuccess = () => {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
  return dbPromise;
}

/**
 * Führt eine Anfrage in einer Transaktion aus.
 * @param {string} store Name des Speichers.
 * @param {'readonly'|'readwrite'} mode Modus.
 * @param {(store: IDBObjectStore) => IDBRequest} run Erzeugt die Anfrage.
 * @returns {Promise<*>} Ergebnis der Anfrage nach Abschluss der Transaktion.
 */
async function request(store, mode, run) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, mode);
    const result = run(transaction.objectStore(store));
    transaction.oncomplete = () => resolve(result.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

/**
 * Speichert eine Session (neu oder ersetzend).
 * @param {object} session Session.
 * @returns {Promise<void>}
 */
export async function putSession(session) {
  await request('sessions', 'readwrite', (store) => store.put(session));
}

/**
 * Liest eine Session.
 * @param {string} id Session-ID.
 * @returns {Promise<object|undefined>} Session oder undefined.
 */
export function getSession(id) {
  return request('sessions', 'readonly', (store) => store.get(id));
}

/**
 * Liest alle Sessions.
 * @returns {Promise<object[]>} Alle Sessions.
 */
export function getAllSessions() {
  return request('sessions', 'readonly', (store) => store.getAll());
}

/**
 * Speichert eine Aufnahme.
 * @param {object} visit Aufnahme.
 * @returns {Promise<void>}
 */
export async function putVisit(visit) {
  await request('visits', 'readwrite', (store) => store.put(visit));
}

/**
 * Löscht eine Aufnahme.
 * @param {string} id Aufnahme-ID.
 * @returns {Promise<void>}
 */
export async function deleteVisit(id) {
  await request('visits', 'readwrite', (store) => store.delete(id));
}

/**
 * Liest die Aufnahmen einer Session, sortiert nach `seq`.
 * @param {string} sessionId Session-ID.
 * @returns {Promise<object[]>} Aufnahmen.
 */
export async function getVisitsBySession(sessionId) {
  const visits = await request('visits', 'readonly', (store) => store.index('bySession').getAll(sessionId));
  return visits.sort((a, b) => a.seq - b.seq);
}

/**
 * Liest alle Aufnahmen.
 * @returns {Promise<object[]>} Alle Aufnahmen.
 */
export function getAllVisits() {
  return request('visits', 'readonly', (store) => store.getAll());
}

/**
 * Ersetzt den gesamten Datenbestand in einer Transaktion.
 * @param {{sessions: object[], visits: object[]}} data Neue Daten.
 * @returns {Promise<void>}
 */
export async function replaceAll({ sessions, visits }) {
  const db = await openDb();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(['sessions', 'visits'], 'readwrite');
    const sessionStore = transaction.objectStore('sessions');
    const visitStore = transaction.objectStore('visits');
    sessionStore.clear();
    visitStore.clear();
    for (const session of sessions) sessionStore.put(session);
    for (const visit of visits) visitStore.put(visit);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}
