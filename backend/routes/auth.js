const crypto = require("node:crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const db = require("../db");
const { requireAuth, signAuthToken } = require("../middleware/auth");

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

function toPublicUser(row) {
    return {
        id: row.id,
        name: row.name,
        username: row.username,
        email: row.email,
        avatarUrl: row.avatar_url || null,
        authProvider: row.auth_provider,
        createdAt: row.created_at,
    };
}

function hashCode(code) {
    return crypto.createHash("sha256").update(String(code)).digest("hex");
}

function isSmtpConfigured() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function sendCodeEmail(to, code) {
    if (!isSmtpConfigured()) {
        console.log(`\n[NOTIVA Email Code] ${to} -> ${code} (expires in 10 minutes)\n`);
        return false;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject: "Your NOTIVA sign-in code",
        text: `Your NOTIVA verification code is: ${code}\n\nIt expires in 10 minutes.`,
        html: `<p>Your NOTIVA verification code is:</p><h2 style="letter-spacing:4px;">${code}</h2><p>This code expires in 10 minutes.</p>`,
    });

    return true;
}

async function verifyGoogleToken(credential) {
    const response = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    );

    if (!response.ok) {
        throw new Error("Invalid Google token.");
    }

    const payload = await response.json();
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId || payload.aud !== clientId) {
        throw new Error("Google client ID mismatch.");
    }

    if (payload.email_verified !== "true" && payload.email_verified !== true) {
        throw new Error("Google account email is not verified.");
    }

    if (payload.exp && Number(payload.exp) * 1000 < Date.now()) {
        throw new Error("Google token has expired.");
    }

    return {
        googleId: payload.sub,
        email: String(payload.email).trim().toLowerCase(),
        name: payload.name || String(payload.email).split("@")[0],
        avatarUrl: payload.picture || null,
    };
}

let cachedFirebaseCerts = { certs: null, expiresAt: 0 };

async function getFirebaseCerts() {
    if (cachedFirebaseCerts.certs && Date.now() < cachedFirebaseCerts.expiresAt) {
        return cachedFirebaseCerts.certs;
    }

    const response = await fetch(
        "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com"
    );
    if (!response.ok) {
        throw new Error("Could not fetch Firebase verification keys.");
    }

    const certs = await response.json();
    cachedFirebaseCerts = {
        certs,
        expiresAt: Date.now() + 60 * 60 * 1000,
    };
    return certs;
}

async function verifyFirebaseIdToken(idToken) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!projectId) {
        throw new Error("FIREBASE_PROJECT_ID is not configured on the backend.");
    }

    const decodedHeader = jwt.decode(idToken, { complete: true });
    const kid = decodedHeader?.header?.kid;
    if (!kid) {
        throw new Error("Invalid Firebase token.");
    }

    const certs = await getFirebaseCerts();
    const cert = certs[kid];
    if (!cert) {
        throw new Error("Unknown Firebase signing key.");
    }

    const payload = jwt.verify(idToken, cert, {
        algorithms: ["RS256"],
        audience: projectId,
        issuer: `https://securetoken.google.com/${projectId}`,
    });

    if (!payload.email || !payload.email_verified) {
        throw new Error("Email is not verified in Firebase.");
    }

    return {
        firebaseUid: payload.sub,
        email: String(payload.email).trim().toLowerCase(),
        name: payload.name || String(payload.email).split("@")[0],
        avatarUrl: payload.picture || null,
        authProvider:
            payload.firebase?.sign_in_provider === "google.com" ? "google" : "firebase_email",
    };
}

async function generateUniqueUsername(base) {
    const clean =
        String(base || "user")
            .toLowerCase()
            .replace(/[^a-z0-9._-]/g, "")
            .slice(0, 22) || "user";

    let candidate = clean.length >= 3 ? clean : `${clean}user`;
    let suffix = 1;

    while (await db.getOne("SELECT id FROM users WHERE username = ?", [candidate])) {
        candidate = `${clean.slice(0, 20)}${suffix}`;
        suffix += 1;
    }

    return candidate;
}

// Public auth configuration
router.get("/config", (req, res) => {
    const googleClientId = process.env.GOOGLE_CLIENT_ID || null;
    const isProd = process.env.NODE_ENV === "production";

    res.json({
        googleClientId,
        googleDemoEnabled: !googleClientId && !isProd,
        firebaseEnabled: Boolean(process.env.FIREBASE_PROJECT_ID),
        smtpConfigured: isSmtpConfigured(),
    });
});

// 1. Register with ID (username), email & password
router.post("/register", async (req, res) => {
    try {
        const name = String(req.body?.name || "").trim();
        const username = String(req.body?.username || "").trim().toLowerCase();
        const email = String(req.body?.email || "").trim().toLowerCase();
        const password = String(req.body?.password || "");

        const errors = {};
        if (name.length < 2) errors.name = "Name must be at least 2 characters.";
        if (!USERNAME_REGEX.test(username)) {
            errors.username = "ID must be 3-30 characters (letters, numbers, ., _, -).";
        }
        if (!EMAIL_REGEX.test(email)) errors.email = "Enter a valid email address.";
        if (password.length < 6) errors.password = "Password must be at least 6 characters.";

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({ message: "Please fix the highlighted fields.", errors });
        }

        const existing = await db.getOne(
            "SELECT id, email, username FROM users WHERE email = ? OR username = ?",
            [email, username]
        );

        if (existing) {
            const field = existing.email === email ? "email" : "username";
            return res.status(409).json({
                message: `That ${field === "username" ? "ID" : "email"} is already taken.`,
                errors: { [field]: "Already in use." },
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const result = await db.runSql(
            `INSERT INTO users (name, username, email, password_hash, auth_provider)
             VALUES (?, ?, ?, ?, 'password')`,
            [name, username, email, passwordHash]
        );

        const user = await db.getOne("SELECT * FROM users WHERE id = ?", [result.insertId]);
        const token = signAuthToken(user);

        return res.status(201).json({
            message: "Account created.",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Register error:", error);
        return res.status(500).json({ message: "Could not create account." });
    }
});

// 2. Login with ID (username OR email) & password
router.post("/login", async (req, res) => {
    try {
        const identifier = String(req.body?.identifier || req.body?.email || "").trim().toLowerCase();
        const password = String(req.body?.password || "");

        if (!identifier || !password) {
            return res.status(400).json({ message: "ID/email and password are required." });
        }

        const user = await db.getOne(
            "SELECT * FROM users WHERE email = ? OR username = ?",
            [identifier, identifier]
        );

        if (!user) {
            return res.status(401).json({ message: "Invalid ID/email or password." });
        }

        if (!user.password_hash) {
            return res.status(401).json({
                message: "This account uses Google or Email verification. Use one of those options.",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid ID/email or password." });
        }

        const token = signAuthToken(user);
        return res.json({
            message: "Signed in.",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Could not sign in." });
    }
});

// 3. Google Auto Login / Sign-In
router.post("/google", async (req, res) => {
    try {
        const { credential, demo, email: demoEmail, name: demoName } = req.body || {};

        let googleProfile;

        if (credential) {
            googleProfile = await verifyGoogleToken(credential);
        } else if (demo && !process.env.GOOGLE_CLIENT_ID && process.env.NODE_ENV !== "production") {
            const cleanEmail = String(demoEmail || "demo.google@notiva.local").trim().toLowerCase();
            if (!EMAIL_REGEX.test(cleanEmail)) {
                return res.status(400).json({ message: "Valid email is required for demo login." });
            }
            googleProfile = {
                googleId: `demo-${cleanEmail}`,
                email: cleanEmail,
                name: String(demoName || cleanEmail.split("@")[0]).trim() || "Google User",
                avatarUrl: null,
            };
        } else {
            return res.status(400).json({ message: "Google credential is required." });
        }

        let user = await db.getOne(
            "SELECT * FROM users WHERE google_id = ? OR email = ?",
            [googleProfile.googleId, googleProfile.email]
        );

        if (user) {
            await db.runSql(
                `UPDATE users
                 SET google_id = COALESCE(google_id, ?),
                     avatar_url = COALESCE(?, avatar_url)
                 WHERE id = ?`,
                [googleProfile.googleId, googleProfile.avatarUrl, user.id]
            );

            user = await db.getOne("SELECT * FROM users WHERE id = ?", [user.id]);
        } else {
            const username = await generateUniqueUsername(googleProfile.email.split("@")[0]);
            const result = await db.runSql(
                `INSERT INTO users (name, username, email, google_id, avatar_url, auth_provider)
                 VALUES (?, ?, ?, ?, ?, 'google')`,
                [
                    googleProfile.name,
                    username,
                    googleProfile.email,
                    googleProfile.googleId,
                    googleProfile.avatarUrl,
                ]
            );

            user = await db.getOne("SELECT * FROM users WHERE id = ?", [result.insertId]);
        }

        const token = signAuthToken(user);
        return res.json({
            message: "Signed in with Google.",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Google login error:", error.message);
        return res.status(401).json({ message: error.message || "Google sign-in failed." });
    }
});

// 3b. Firebase Sign-In (Email Verification & Google Sign-In)
router.post("/firebase", async (req, res) => {
    try {
        const idToken = String(req.body?.idToken || "").trim();

        if (!idToken) {
            return res.status(400).json({ message: "Firebase ID token is required." });
        }

        const profile = await verifyFirebaseIdToken(idToken);

        let user = await db.getOne(
            "SELECT * FROM users WHERE firebase_uid = ? OR email = ?",
            [profile.firebaseUid, profile.email]
        );

        if (user) {
            await db.runSql(
                `UPDATE users
                 SET firebase_uid = COALESCE(firebase_uid, ?),
                     avatar_url = COALESCE(?, avatar_url)
                 WHERE id = ?`,
                [profile.firebaseUid, profile.avatarUrl, user.id]
            );
            user = await db.getOne("SELECT * FROM users WHERE id = ?", [user.id]);
        } else {
            const username = await generateUniqueUsername(profile.email.split("@")[0]);
            const result = await db.runSql(
                `INSERT INTO users (name, username, email, firebase_uid, avatar_url, auth_provider)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    profile.name,
                    username,
                    profile.email,
                    profile.firebaseUid,
                    profile.avatarUrl,
                    profile.authProvider,
                ]
            );

            user = await db.getOne("SELECT * FROM users WHERE id = ?", [result.insertId]);
        }

        const token = signAuthToken(user);
        return res.json({
            message: "Signed in with Firebase.",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Firebase login error:", error.message);
        return res.status(401).json({ message: error.message || "Firebase verification failed." });
    }
});

// 4a. Email Code Login (Dev fallback) — Send 6-digit code
router.post("/email-code/send", async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({ message: "Enter a valid email address." });
        }

        const code = String(crypto.randomInt(100000, 1000000));
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

        await db.runSql("UPDATE email_codes SET used = 1 WHERE email = ? AND used = 0", [email]);
        await db.runSql(
            "INSERT INTO email_codes (email, code_hash, expires_at) VALUES (?, ?, ?)",
            [email, hashCode(code), expiresAt]
        );

        const emailed = await sendCodeEmail(email, code);

        return res.json({
            message: emailed
                ? "Verification code sent to your email."
                : "Verification code generated (dev mode).",
            ...(process.env.NODE_ENV !== "production" && !emailed ? { devCode: code } : {}),
        });
    } catch (error) {
        console.error("Email code send error:", error);
        return res.status(500).json({ message: "Could not send verification code." });
    }
});

// 4b. Email Code Login (Dev fallback) — Verify 6-digit code
router.post("/email-code/verify", async (req, res) => {
    try {
        const email = String(req.body?.email || "").trim().toLowerCase();
        const code = String(req.body?.code || "").trim();

        if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(code)) {
            return res.status(400).json({ message: "Enter a valid email and 6-digit code." });
        }

        const nowIso = new Date().toISOString();
        const record = await db.getOne(
            `SELECT * FROM email_codes
             WHERE email = ? AND used = 0 AND expires_at > ?
             ORDER BY id DESC LIMIT 1`,
            [email, nowIso]
        );

        if (!record) {
            return res.status(401).json({ message: "Code is invalid or has expired." });
        }

        const expectedBuf = Buffer.from(record.code_hash, "hex");
        const providedBuf = Buffer.from(hashCode(code), "hex");

        if (
            expectedBuf.length !== providedBuf.length ||
            !crypto.timingSafeEqual(expectedBuf, providedBuf)
        ) {
            return res.status(401).json({ message: "Incorrect verification code." });
        }

        await db.runSql("UPDATE email_codes SET used = 1 WHERE id = ?", [record.id]);

        let user = await db.getOne("SELECT * FROM users WHERE email = ?", [email]);
        if (!user) {
            const name = String(req.body?.name || email.split("@")[0]).trim() || "NOTIVA User";
            const username = await generateUniqueUsername(email.split("@")[0]);
            const result = await db.runSql(
                `INSERT INTO users (name, username, email, auth_provider)
                 VALUES (?, ?, ?, 'email_code')`,
                [name, username, email]
            );

            user = await db.getOne("SELECT * FROM users WHERE id = ?", [result.insertId]);
        }

        const token = signAuthToken(user);
        return res.json({
            message: "Signed in with email code.",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Email code verify error:", error);
        return res.status(500).json({ message: "Could not verify code." });
    }
});

// 5. Current authenticated user
router.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await db.getOne("SELECT * FROM users WHERE id = ?", [req.user.id]);

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        return res.json({ user: toPublicUser(user) });
    } catch (error) {
        console.error("Get me error:", error);
        return res.status(500).json({ message: "Could not load user profile." });
    }
});

module.exports = router;
