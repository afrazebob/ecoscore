import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  serverTimestamp,
} from 'firebase/database';
import { db } from './firebase';
import { SAMPLE_ECOPOINTS } from '../data/ecopoints';

const ecopointsRef = ref(db, 'ecopoints');

// READ (real time): every ecopoint stored in the database.
export function listenToEcopoints(onData, onError) {
  return onValue(
    ecopointsRef,
    (snap) => {
      const list = [];
      if (snap.exists()) {
        snap.forEach((child) => {
          list.push({ id: child.key, ...child.val() });
        });
      }
      onData(list);
    },
    onError
  );
}

// CREATE
export function createEcopoint(payload, user) {
  const newEcopointRef = push(ecopointsRef);
  return set(newEcopointRef, {
    ...payload,
    origin: 'user',
    createdBy: user.uid,
    createdByName: user.displayName || '',
    createdAt: serverTimestamp(),
  });
}

// UPDATE
export function updateEcopoint(id, payload) {
  return update(ref(db, `ecopoints/${id}`), {
    ...payload,
    updatedAt: serverTimestamp(),
  });
}

// DELETE
export function deleteEcopoint(id) {
  return remove(ref(db, `ecopoints/${id}`));
}

// Seeds the database with the sample ecopoints (used when the collection is empty).
export async function loadSampleEcopoints(user) {
  const updates = {};
  SAMPLE_ECOPOINTS.forEach((e) => {
    const newRef = push(ecopointsRef);
    updates[`ecopoints/${newRef.key}`] = {
      ...e,
      origin: 'sample',
      createdBy: user.uid,
      createdByName: 'EcoScore',
      createdAt: serverTimestamp(),
    };
  });
  await update(ref(db), updates);
}