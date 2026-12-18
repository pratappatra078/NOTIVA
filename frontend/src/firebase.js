import { initializeApp } from "firebase/app";
import {
    getAuth,
    GoogleAuthProvider,
    isSignInWithEmailLink,
    sendSignInLinkToEmail,
    signInWithEmailLink,
    signInWithPopup,
} from "firebase/auth";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const EMAIL_FOR_LINK_KEY = "notiva_firebase_email";

export const isFirebaseConfigured = Boolean(
    firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

const auth = isFirebaseConfigured ? getAuth(initializeApp(firebaseConfig)) : null;

export function getSavedVerificationEmail() {
    try {
        return localStorage.getItem(EMAIL_FOR_LINK_KEY) || "";
    } catch {
        return "";
    }
}

export async function sendFirebaseVerificationEmail(email) {
    if (!auth) {
        throw new Error("Firebase is not configured.");
    }

    const actionCodeSettings = {
        url: `${window.location.origin}/login`,
        handleCodeInApp: true,
    };

    await sendSignInLinkToEmail(auth, email, actionCodeSettings);

    try {
        localStorage.setItem(EMAIL_FOR_LINK_KEY, email);
    } catch {
        /* ignore storage errors */
    }
}

export function isFirebaseVerificationCallback(url = window.location.href) {
    return Boolean(auth && isSignInWithEmailLink(auth, url));
}

export async function verifyFirebaseEmailLink(email, url = window.location.href) {
    if (!auth) {
        throw new Error("Firebase is not configured.");
    }

    const result = await signInWithEmailLink(auth, email, url);

    try {
        localStorage.removeItem(EMAIL_FOR_LINK_KEY);
    } catch {
        /* ignore */
    }

    return result.user.getIdToken();
}

export async function signInWithGoogleFirebase() {
    if (!auth) {
        throw new Error("Firebase is not configured.");
    }

    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    return result.user.getIdToken();
}
