process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-for-notiva-sql-api";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const request = require("supertest");

const { initDb, closeDb } = require("../db");
const createApp = require("../app");

let app;

test.before(async () => {
    await initDb(":memory:");
    app = createApp();
});

test.after(async () => {
    await closeDb();
});

test("GET /api/health confirms SQLite database is connected", async () => {
    const res = await request(app).get("/api/health").expect(200);
    assert.equal(res.body.status, "OK");
    assert.equal(res.body.database, "sqlite");
});

test("ID & Password: register, login with username OR email, and fetch /me", async () => {
    const reg = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Ada Lovelace",
            username: "ada_id",
            email: "ada@example.com",
            password: "secret123",
        })
        .expect(201);

    assert.ok(reg.body.token);
    assert.equal(reg.body.user.username, "ada_id");

    // Login using username (ID)
    const loginById = await request(app)
        .post("/api/auth/login")
        .send({ identifier: "ada_id", password: "secret123" })
        .expect(200);
    assert.ok(loginById.body.token);

    // Login using email
    const loginByEmail = await request(app)
        .post("/api/auth/login")
        .send({ identifier: "ada@example.com", password: "secret123" })
        .expect(200);
    assert.ok(loginByEmail.body.token);

    // Wrong password rejected
    await request(app)
        .post("/api/auth/login")
        .send({ identifier: "ada_id", password: "wrong" })
        .expect(401);

    // /me works with Bearer token
    const me = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${loginById.body.token}`)
        .expect(200);
    assert.equal(me.body.user.email, "ada@example.com");
});

test("Email Code login: send 6-digit code, verify, and reject reuse", async () => {
    const sendRes = await request(app)
        .post("/api/auth/email-code/send")
        .send({ email: "otpuser@example.com" })
        .expect(200);

    assert.match(sendRes.body.devCode, /^\d{6}$/);

    // Wrong code fails
    await request(app)
        .post("/api/auth/email-code/verify")
        .send({ email: "otpuser@example.com", code: "000000" })
        .expect(401);

    // Valid code logs user in (and creates account in SQL)
    const verifyRes = await request(app)
        .post("/api/auth/email-code/verify")
        .send({ email: "otpuser@example.com", code: sendRes.body.devCode })
        .expect(200);

    assert.ok(verifyRes.body.token);
    assert.equal(verifyRes.body.user.email, "otpuser@example.com");
    assert.equal(verifyRes.body.user.authProvider, "email_code");

    // Reusing the same code fails
    await request(app)
        .post("/api/auth/email-code/verify")
        .send({ email: "otpuser@example.com", code: sendRes.body.devCode })
        .expect(401);
});

test("Google Demo login creates and returns user in SQL", async () => {
    const res = await request(app)
        .post("/api/auth/google")
        .send({ demo: true, email: "google.user@example.com", name: "Google User" })
        .expect(200);

    assert.ok(res.body.token);
    assert.equal(res.body.user.email, "google.user@example.com");
    assert.equal(res.body.user.authProvider, "google");
});

test("Firebase Email Verification: verifies RS256 ID token and stores user in SQL", async () => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicKeyEncoding: { type: "spki", format: "pem" },
        privateKeyEncoding: { type: "pkcs8", format: "pem" },
    });

    process.env.FIREBASE_PROJECT_ID = "notiva-test-project";
    const originalFetch = global.fetch;

    // Mock Google's Firebase x509 certificate endpoint using the test RSA public key
    global.fetch = async (url) => {
        if (String(url).includes("securetoken@system.gserviceaccount.com")) {
            return {
                ok: true,
                json: async () => ({ "test-kid": publicKey }),
            };
        }
        return originalFetch(url);
    };

    try {
        const idToken = jwt.sign(
            {
                sub: "fb-uid-123",
                email: "firebase.verified@example.com",
                email_verified: true,
                name: "Firebase Verified",
            },
            privateKey,
            {
                algorithm: "RS256",
                keyid: "test-kid",
                audience: "notiva-test-project",
                issuer: "https://securetoken.google.com/notiva-test-project",
                expiresIn: "5m",
            }
        );

        const res = await request(app)
            .post("/api/auth/firebase")
            .send({ idToken })
            .expect(200);

        assert.ok(res.body.token);
        assert.equal(res.body.user.email, "firebase.verified@example.com");
        assert.equal(res.body.user.authProvider, "firebase_email");
    } finally {
        global.fetch = originalFetch;
        delete process.env.FIREBASE_PROJECT_ID;
    }
});

test("Notes CRUD in SQL: create, search, favourite, archive, delete, and isolate by user", async () => {
    const userA = await request(app)
        .post("/api/auth/google")
        .send({ demo: true, email: "owner@example.com", name: "Owner" })
        .expect(200);

    const userB = await request(app)
        .post("/api/auth/google")
        .send({ demo: true, email: "other@example.com", name: "Other" })
        .expect(200);

    const tokenA = userA.body.token;
    const tokenB = userB.body.token;

    // Create note for user A
    const created = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "SQL Note", content: "Stored safely in SQLite", tags: ["sql", "work"] })
        .expect(201);

    const noteId = created.body.note.id;
    assert.equal(created.body.note.title, "SQL Note");
    assert.deepEqual(created.body.note.tags, ["sql", "work"]);

    // User B cannot see or edit User A's note
    const listB = await request(app)
        .get("/api/notes")
        .set("Authorization", `Bearer ${tokenB}`)
        .expect(200);
    assert.equal(listB.body.notes.length, 0);

    await request(app)
        .put(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${tokenB}`)
        .send({ title: "Hacked" })
        .expect(404);

    // Search works
    const searchRes = await request(app)
        .get("/api/notes?search=SQLite")
        .set("Authorization", `Bearer ${tokenA}`)
        .expect(200);
    assert.equal(searchRes.body.notes.length, 1);

    // Update favourite + archive
    const updated = await request(app)
        .put(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ isFavourite: true, isArchived: true })
        .expect(200);
    assert.equal(updated.body.note.isFavourite, true);
    assert.equal(updated.body.note.isArchived, true);

    // Stats reflect archived note
    const stats = await request(app)
        .get("/api/notes/stats")
        .set("Authorization", `Bearer ${tokenA}`)
        .expect(200);
    assert.equal(stats.body.archived, 1);
    assert.equal(stats.body.active, 0);

    // Delete note
    await request(app)
        .delete(`/api/notes/${noteId}`)
        .set("Authorization", `Bearer ${tokenA}`)
        .expect(200);
});
