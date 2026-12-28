import {
  ref,
  push,
  update,
  onValue,
  query,
  orderByChild,
  equalTo,
  increment,
} from 'firebase/database';
import { db } from './firebase';
import { XP_PER_CHECKIN } from '../utils/gamification';

// CREATE: saves the disposal and adds the XP to the profile atomically.
export async function createDisposal({ user, ecopoint, material, quantityKg, photoBase64 }) {
  const newDisposalRef = push(ref(db, 'disposals'));
  const payload = {
    uid: user.uid,
    ecopointId: ecopoint.id,
    ecopointName: ecopoint.name,
    ecopointAddress: ecopoint.address || '',
    material,
    quantityKg,
    photoBase64,
    xp: XP_PER_CHECKIN,
    date: new Date().toISOString(),
  };

  const updates = {};
  updates[`disposals/${newDisposalRef.key}`] = payload;
  updates[`users/${user.uid}/points`] = increment(XP_PER_CHECKIN);

  await update(ref(db), updates);
  return { id: newDisposalRef.key, ...payload };
}

// READ (real time): lists the user's disposals, newest first.
export function listenToDisposals(uid, onData, onError) {
  const q = query(ref(db, 'disposals'), orderByChild('uid'), equalTo(uid));
  return onValue(
    q,
    (snap) => {
      const list = [];
      if (snap.exists()) {
        snap.forEach((child) => {
          list.push({ id: child.key, ...child.val() });
        });
      }
      list.sort((a, b) => (a.date < b.date ? 1 : -1));
      onData(list);
    },
    onError
  );
}

// UPDATE: material and quantity.
export function updateDisposal(id, { material, quantityKg }) {
  return update(ref(db, `disposals/${id}`), { material, quantityKg });
}

// DELETE: removes the disposal and takes back the XP it had given.
export async function deleteDisposal(disposal) {
  const updates = {};
  updates[`disposals/${disposal.id}`] = null;
  updates[`users/${disposal.uid}/points`] = increment(-(disposal.xp || 0));

  await update(ref(db), updates);
}