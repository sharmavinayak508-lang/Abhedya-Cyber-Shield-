import { onCall, HttpsError } from "firebase-functions/v2/https";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse
} from "@simplewebauthn/server";

initializeApp();
const db = getFirestore();
const RP_ID = process.env.RP_ID || "localhost";
const ORIGIN = process.env.ORIGIN || "http://localhost:5173";

export const setUserRole = onCall(async (req) => {
  if (req.auth?.token?.role !== "super_admin") throw new HttpsError("permission-denied", "Super admin only");
  const { uid, role } = req.data;
  if (!["employee", "admin", "super_admin"].includes(role)) throw new HttpsError("invalid-argument", "Bad role");
  await getAuth().setCustomUserClaims(uid, { role });
  await db.doc(`users/${uid}`).update({ role });
  await db.collection("auditLogs").add({
    action: "role_changed", targetUid: uid, role,
    actor: req.auth.uid, at: FieldValue.serverTimestamp()
  });
  return { ok: true };
});

export const webauthnRegisterOptions = onCall(async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first");
  const uid = req.auth.uid;
  const snap = await db.collection("webauthnCredentials").where("uid", "==", uid).get();
  const options = await generateRegistrationOptions({
    rpName: "Cyber Shield", rpID: RP_ID,
    userID: Buffer.from(uid), userName: req.auth.token.email,
    attestationType: "none",
    excludeCredentials: snap.docs.map(d => ({ id: d.data().credentialID, transports: d.data().transports }))
  });
  await db.doc(`webauthnChallenges/${uid}`).set({
    challenge: options.challenge, type: "registration",
    expiresAt: Date.now() + 5 * 60 * 1000
  });
  return options;
});

export const webauthnRegisterVerify = onCall(async (req) => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first");
  const challengeRef = db.doc(`webauthnChallenges/${req.auth.uid}`);
  const challengeSnap = await challengeRef.get();
  if (!challengeSnap.exists || challengeSnap.data().expiresAt < Date.now()) {
    throw new HttpsError("deadline-exceeded", "Challenge expired. Try again.");
  }
  const expectedChallenge = challengeSnap.data().challenge;
  const verification = await verifyRegistrationResponse({
    response: req.data.response, expectedChallenge,
    expectedOrigin: ORIGIN, expectedRPID: RP_ID
  });
  if (!verification.verified) throw new HttpsError("invalid-argument", "Registration failed");
  const { credential } = verification.registrationInfo;
  await challengeRef.delete();
  await db.collection("webauthnCredentials").doc(credential.id).set({
    uid: req.auth.uid, credentialID: credential.id,
    publicKey: Buffer.from(credential.publicKey).toString("base64url"),
    counter: credential.counter, transports: req.data.response.transports || [],
    createdAt: FieldValue.serverTimestamp()
  });
  return { ok: true };
});

export const webauthnLoginOptions = onCall(async (req) => {
  const { email } = req.data;
  const user = await getAuth().getUserByEmail(email);
  const creds = await db.collection("webauthnCredentials").where("uid", "==", user.uid).get();
  if (creds.empty) throw new HttpsError("not-found", "No biometric credential registered");
  const options = await generateAuthenticationOptions({
    rpID: RP_ID,
    allowCredentials: creds.docs.map(d => ({ id: d.data().credentialID, transports: d.data().transports })),
    userVerification: "required"
  });
  await db.doc(`webauthnChallenges/${user.uid}`).set({
    challenge: options.challenge, type: "authentication",
    expiresAt: Date.now() + 5 * 60 * 1000
  });
  return options;
});

export const webauthnLoginVerify = onCall(async (req) => {
  const { email, response } = req.data;
  const user = await getAuth().getUserByEmail(email);
  const ref = db.collection("webauthnCredentials").doc(response.id);
  const snap = await ref.get();
  if (!snap.exists || snap.data().uid !== user.uid) throw new HttpsError("permission-denied", "Unknown credential");
  const c = snap.data();
  const challengeRef = db.doc(`webauthnChallenges/${user.uid}`);
  const challengeSnap = await challengeRef.get();
  if (!challengeSnap.exists || challengeSnap.data().expiresAt < Date.now()) {
    throw new HttpsError("deadline-exceeded", "Challenge expired. Try again.");
  }
  const verification = await verifyAuthenticationResponse({
    response, expectedChallenge: challengeSnap.data().challenge,
    expectedOrigin: ORIGIN, expectedRPID: RP_ID,
    credential: { id: c.credentialID, publicKey: Buffer.from(c.publicKey, "base64url"), counter: c.counter }
  });
  if (!verification.verified) throw new HttpsError("permission-denied", "Biometric verification failed");
  await challengeRef.delete();
  await ref.update({ counter: verification.authenticationInfo.newCounter });
  const token = await getAuth().createCustomToken(user.uid);
  return { customToken: token };
});
