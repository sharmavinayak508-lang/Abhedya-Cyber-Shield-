import { httpsCallable } from "firebase/functions";
import { functions } from "../firebase";

function b64urlToBuf(value) {
  const pad = value.replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(pad + "=".repeat((4 - pad.length % 4) % 4));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
}
function bufToB64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function registerBiometric() {
  const optionsFn = httpsCallable(functions, "webauthnRegisterOptions");
  const verifyFn = httpsCallable(functions, "webauthnRegisterVerify");
  const { data } = await optionsFn();
  const publicKey = {
    ...data,
    challenge: b64urlToBuf(data.challenge),
    user: { ...data.user, id: b64urlToBuf(data.user.id) },
    excludeCredentials: (data.excludeCredentials || []).map(c => ({ ...c, id: b64urlToBuf(c.id) }))
  };
  const cred = await navigator.credentials.create({ publicKey });
  const response = {
    id: cred.id,
    rawId: bufToB64url(cred.rawId),
    type: cred.type,
    response: {
      clientDataJSON: bufToB64url(cred.response.clientDataJSON),
      attestationObject: bufToB64url(cred.response.attestationObject)
    }
  };
  await verifyFn({ response });
}

export async function loginWithBiometric(email) {
  const optionsFn = httpsCallable(functions, "webauthnLoginOptions");
  const verifyFn = httpsCallable(functions, "webauthnLoginVerify");
  const { data } = await optionsFn({ email });
  const publicKey = {
    ...data,
    challenge: b64urlToBuf(data.challenge),
    allowCredentials: (data.allowCredentials || []).map(c => ({ ...c, id: b64urlToBuf(c.id) }))
  };
  const cred = await navigator.credentials.get({ publicKey });
  const response = {
    id: cred.id,
    rawId: bufToB64url(cred.rawId),
    type: cred.type,
    response: {
      clientDataJSON: bufToB64url(cred.response.clientDataJSON),
      authenticatorData: bufToB64url(cred.response.authenticatorData),
      signature: bufToB64url(cred.response.signature),
      userHandle: cred.response.userHandle ? bufToB64url(cred.response.userHandle) : null
    }
  };
  return (await verifyFn({ email, response })).data;
}