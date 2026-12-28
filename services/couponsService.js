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

// Sample coupons. Replace them with the project's real partners.
export const COUPONS = [
  { id: 'cupom-10', title: '10% de desconto - Parceiro X', cost: 100 },
  { id: 'cupom-15', title: '15% de desconto - Parceiro Y', cost: 200 },
];

function generateCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return `ECO-${code}`;
}

export async function redeemCoupon(user, coupon) {
  const newRedemptionRef = push(ref(db, 'redemptions'));
  const payload = {
    uid: user.uid,
    couponId: coupon.id,
    title: coupon.title,
    cost: coupon.cost,
    code: generateCode(),
    date: new Date().toISOString(),
  };

  const updates = {};
  updates[`redemptions/${newRedemptionRef.key}`] = payload;
  updates[`users/${user.uid}/redeemedPoints`] = increment(coupon.cost);

  await update(ref(db), updates);
  return { id: newRedemptionRef.key, ...payload };
}

export function listenToRedemptions(uid, onData, onError) {
  const q = query(ref(db, 'redemptions'), orderByChild('uid'), equalTo(uid));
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