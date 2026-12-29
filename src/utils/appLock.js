import { Capacitor } from '@capacitor/core';
import { BiometricAuth } from '@aparajita/capacitor-biometric-auth';

const PIN_HASH_KEY = 'muxx_admin_pin_hash';
const BIOMETRIC_CRED_KEY = 'muxx_admin_bio_cred_id';
const LOCK_SETUP_DISMISSED_KEY = 'muxx_admin_lock_setup_dismissed';

function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const base64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function hashPin(pin) {
  const data = new TextEncoder().encode(`muxx_lock_${String(pin).trim()}`);
  if (window.crypto?.subtle) {
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return toBase64Url(digest);
  }
  return btoa(String(pin));
}

export function hasPinLock() {
  try {
    return Boolean(localStorage.getItem(PIN_HASH_KEY));
  } catch {
    return false;
  }
}

export function hasBiometricLock() {
  try {
    return Boolean(localStorage.getItem(BIOMETRIC_CRED_KEY));
  } catch {
    return false;
  }
}

export function isAppLockEnabled() {
  return hasPinLock() || hasBiometricLock();
}

export function isSetupDismissed() {
  try {
    return localStorage.getItem(LOCK_SETUP_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function dismissLockSetup() {
  try {
    localStorage.setItem(LOCK_SETUP_DISMISSED_KEY, 'true');
  } catch {
    // ignore
  }
}

export async function savePinLock(pin) {
  const hashed = await hashPin(pin);
  localStorage.setItem(PIN_HASH_KEY, hashed);
  localStorage.removeItem(LOCK_SETUP_DISMISSED_KEY);
}

export async function verifyPinLock(pin) {
  const stored = localStorage.getItem(PIN_HASH_KEY);
  if (!stored) return false;
  const hashed = await hashPin(pin);
  return hashed === stored;
}

export function clearAllAppLocks() {
  localStorage.removeItem(PIN_HASH_KEY);
  localStorage.removeItem(BIOMETRIC_CRED_KEY);
}

export function removeBiometricLock() {
  localStorage.removeItem(BIOMETRIC_CRED_KEY);
}

export async function isBiometricSupported() {
  try {
    if (Capacitor.isNativePlatform()) {
      const info = await BiometricAuth.checkBiometry();
      return Boolean(info?.isAvailable || info?.deviceIsSecure);
    }
    if (!window.PublicKeyCredential || !navigator.credentials?.create) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerBiometricLock(userLabel = 'Muxx Admin') {
  const supported = await isBiometricSupported();
  if (!supported) {
    throw new Error('Fingerprint / biometric unlock is not available on this device or browser.');
  }

  if (Capacitor.isNativePlatform()) {
    await BiometricAuth.authenticate({
      reason: 'Verify your fingerprint to enable App Lock',
      cancelTitle: 'Cancel',
      allowDeviceCredential: true,
      androidTitle: 'Register Fingerprint',
      androidSubtitle: 'Touch the fingerprint sensor to enable quick unlock',
    });
    localStorage.setItem(BIOMETRIC_CRED_KEY, 'native-biometric');
    localStorage.removeItem(LOCK_SETUP_DISMISSED_KEY);
    return true;
  }

  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);
  const userId = new TextEncoder().encode('muxx-admin-device-lock');

  const credential = await navigator.credentials.create({
    publicKey: {
      challenge,
      rp: {
        name: 'Muxx Digital Admin',
        id: window.location.hostname,
      },
      user: {
        id: userId,
        name: userLabel,
        displayName: userLabel,
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 },
        { type: 'public-key', alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
    },
  });

  if (!credential?.rawId) {
    throw new Error('Could not register fingerprint.');
  }

  localStorage.setItem(BIOMETRIC_CRED_KEY, toBase64Url(credential.rawId));
  localStorage.removeItem(LOCK_SETUP_DISMISSED_KEY);
  return true;
}

export async function verifyBiometricLock() {
  const credId = localStorage.getItem(BIOMETRIC_CRED_KEY);
  if (!credId) throw new Error('Fingerprint is not registered.');

  if (Capacitor.isNativePlatform() || credId === 'native-biometric') {
    await BiometricAuth.authenticate({
      reason: 'Unlock Muxx Digital Admin',
      cancelTitle: 'Use PIN',
      allowDeviceCredential: false,
      androidTitle: 'Muxx Digital Admin',
      androidSubtitle: 'Verify your fingerprint to unlock',
    });
    return true;
  }

  const challenge = new Uint8Array(32);
  window.crypto.getRandomValues(challenge);

  const assertion = await navigator.credentials.get({
    publicKey: {
      challenge,
      allowCredentials: [
        {
          id: fromBase64Url(credId),
          type: 'public-key',
          transports: ['internal'],
        },
      ],
      userVerification: 'required',
      timeout: 60000,
    },
  });

  return Boolean(assertion);
}
