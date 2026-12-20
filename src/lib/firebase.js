import { initializeApp, getApps, getApp } from 'firebase/app'
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
)

let app = null
let db = null

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  db = getFirestore(app)
}

export { app, db }

function toMillis(timestamp) {
  if (!timestamp) return Date.now()
  if (typeof timestamp.toMillis === 'function') return timestamp.toMillis()
  if (typeof timestamp.seconds === 'number') return timestamp.seconds * 1000
  if (timestamp instanceof Date) return timestamp.getTime()
  return Number(timestamp) || 0
}

export function subscribeAllComments(onData, onError) {
  if (!db) {
    onData([])
    return () => {}
  }

  const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAtMs: toMillis(doc.data().createdAt),
      }))
      onData(items)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export function subscribeCommentsByMedia(mediaId, onData, onError) {
  if (!db || !mediaId) {
    onData([])
    return () => {}
  }

  // Filter without composite index requirement, then sort client-side.
  const q = query(collection(db, 'comments'), where('mediaId', '==', mediaId))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAtMs: toMillis(doc.data().createdAt),
        }))
        .sort((a, b) => a.createdAtMs - b.createdAtMs)
      onData(items)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function addComment({ mediaId, mediaTitle, mediaType, author, text }) {
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi pada file .env')
  }

  return addDoc(collection(db, 'comments'), {
    mediaId,
    mediaTitle: mediaTitle || '',
    mediaType: mediaType || 'image',
    author: author?.trim() || 'Zaraa',
    text: text.trim(),
    createdAt: serverTimestamp(),
  })
}

export function subscribeWishes(onData, onError) {
  if (!db) {
    onData([])
    return () => {}
  }

  const q = query(collection(db, 'wishes'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAtMs: toMillis(doc.data().createdAt),
      }))
      onData(items)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function addWish({ author, wish, mood }) {
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi pada file .env')
  }

  return addDoc(collection(db, 'wishes'), {
    author: author?.trim() || 'Zaraa',
    wish: wish.trim(),
    mood: mood || 'Berharap',
    createdAt: serverTimestamp(),
  })
}

export function subscribeQuizAnswers(onData, onError) {
  if (!db) {
    onData([])
    return () => {}
  }

  const q = query(collection(db, 'quiz_answers'), orderBy('createdAt', 'desc'))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAtMs: toMillis(doc.data().createdAt),
      }))
      onData(items)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function addQuizAnswers({ author, answers }) {
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi pada file .env')
  }

  return addDoc(collection(db, 'quiz_answers'), {
    author: author?.trim() || 'Raa',
    answers: Array.isArray(answers) ? answers : [],
    createdAt: serverTimestamp(),
  })
}

export async function hasExistingUserData() {
  if (!db) return false

  const collections = ['quiz_answers', 'wishes', 'comments']
  try {
    const snaps = await Promise.all(
      collections.map((colName) => getDocs(query(collection(db, colName), limit(1)))),
    )
    return snaps.some((snap) => !snap.empty)
  } catch {
    return false
  }
}

export async function resetAllTestData() {
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi pada file .env')
  }

  const collections = ['quiz_answers', 'comments', 'wishes']
  let deletedCount = 0

  for (const colName of collections) {
    const snap = await getDocs(collection(db, colName))
    await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)))
    deletedCount += snap.size
  }

  return deletedCount
}

export function formatTimestamp(ms) {
  if (!ms) return 'Baru saja'
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms))
  } catch {
    return 'Baru saja'
  }
}
