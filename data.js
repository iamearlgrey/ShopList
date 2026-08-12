// Everything Firestore-specific lives here. The rest of the app just
// calls these functions and listens for onListChange — it never touches
// Firebase directly. That separation is what makes offline mode "free":
// Firestore's own offline persistence (enableIndexedDbPersistence) handles
// caching reads and queuing writes automatically. We don't hand-roll any
// of that ourselves.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore, doc, setDoc, onSnapshot,
  enableIndexedDbPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { FIREBASE_CONFIG, LIST_DOC_PATH } from "./config.js";
import { DEFAULT_CATEGORIES } from "./default-items.js";
import { makeMealPlan } from "./dates.js";

const app = initializeApp(FIREBASE_CONFIG);
const db = getFirestore(app);
const listRef = doc(db, LIST_DOC_PATH);

// Lets the app keep working (reads AND writes) with zero signal.
// Queued writes flush automatically once the connection comes back.
enableIndexedDbPersistence(db).catch((err) => {
  console.warn("Offline persistence not enabled:", err.code);
});

function emptyDoc() {
  const categories = {};
  for (const cat of DEFAULT_CATEGORIES) {
    categories[cat.name] = cat.items.map((name) => ({
      id: crypto.randomUUID(),
      name,
    }));
  }
  return {
    categories,
    thisWeek: { selected: {}, checked: {} },
    mealPlan: makeMealPlan(),
  };
}

let listeners = [];

export function onListChange(fn) {
  listeners.push(fn);
}

export function startSync() {
  onSnapshot(
    listRef,
    { includeMetadataChanges: true },
    async (snap) => {
      if (!snap.exists()) {
        const initial = emptyDoc();
        await setDoc(listRef, initial);
        return; // onSnapshot will fire again with the new data
      }
      const data = snap.data();
      const fromCache = snap.metadata.fromCache;
      for (const fn of listeners) fn(data, { fromCache });
    },
    (err) => {
      console.error("Sync error:", err);
    }
  );
}

export async function saveList(data) {
  // Firestore queues this write locally if offline and sends it once
  // back online — this call resolves immediately either way.
  await setDoc(listRef, data);
}
