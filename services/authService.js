import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import {
  ref,
  set,
  update,
  get,
  remove,
  query,
  orderByChild,
  equalTo,
  serverTimestamp,
} from 'firebase/database';
import { auth, db } from './firebase';

export function authErrorMessage(error) {
  const messages = {
    'auth/invalid-email': 'E-mail inválido.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/user-not-found': 'E-mail ou senha incorretos.',
    'auth/wrong-password': 'E-mail ou senha incorretos.',
    'auth/email-already-in-use': 'Já existe uma conta com esse e-mail.',
    'auth/weak-password': 'A senha deve ter no mínimo 8 caracteres.',
    'auth/network-request-failed': 'Sem conexão com a internet.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
    'auth/requires-recent-login': 'Por segurança, entre novamente e repita a operação.',
    'PERMISSION_DENIED': 'Sem permissão para essa operação (confira as regras do Realtime Database).',
  };
  return messages[error?.code] || error?.message || 'Ocorreu um erro inesperado.';
}

export async function registerUser({ name, email, password, neighborhood, profile }) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });
  await set(ref(db, `users/${cred.user.uid}`), {
    name: name.trim(),
    email: email.trim(),
    neighborhood: neighborhood.trim(),
    profile,
    points: 0,
    redeemedPoints: 0,
    createdAt: serverTimestamp(),
  });
  return cred.user;
}

export function signIn(email, password) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export function logout() {
  return signOut(auth);
}

export function sendPasswordReset(email) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function updateUserProfile(uid, { name, neighborhood, profile }) {
  await update(ref(db, `users/${uid}`), {
    name: name.trim(),
    neighborhood: neighborhood.trim(),
    profile,
  });
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { displayName: name.trim() });
  }
}

async function deleteAllNodes(nodePath, field, value) {
  const q = query(ref(db, nodePath), orderByChild(field), equalTo(value));
  const snap = await get(q);
  if (!snap.exists()) return;

  const updates = {};
  snap.forEach((child) => {
    updates[`${nodePath}/${child.key}`] = null;
  });
  await update(ref(db), updates);
}

// Deletes the account and the user's data (RF20 / LGPD). Requires the current password.
export async function deleteAccount(password) {
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, password);
  await reauthenticateWithCredential(user, credential);
  const uid = user.uid;

  await deleteAllNodes('disposals', 'uid', uid);
  await deleteAllNodes('redemptions', 'uid', uid);
  await deleteAllNodes('ecopoints', 'createdBy', uid);
  await remove(ref(db, `users/${uid}`));
  await deleteUser(user);
}