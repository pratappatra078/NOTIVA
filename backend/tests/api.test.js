const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");

const { startTestDatabase, clearDatabase } = require("./setup");

let app;
let database;

const USER = {
    name: "Test User",
    username: "testuser",
    email: "test@notiva.dev",
    password: "Password123",
};

async function registerAndLogin(overrides = {}) {
    const payload = { ...USER, ...overrides };

    const registration = await request(app)
        .post("/api/auth/register")
        .send(payload)
        .expect(201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({ email: payload.email, password: payload.password })
        .expect(200);

    return {
        user: registration.body.user,
        token: login.body.token,
    };
}

test.before(async () => {
    database = await startTestDatabase();
    app = require("../app")();
});

test.after(async () => {
    await database.stop();
});

test.beforeEach(async () => {
    await clearDatabase();
});

test("GET /api/health reports a healthy service", async () => {
    const response = await request(app).get("/api/health").expect(200);

    assert.equal(response.body.status, "OK");
    assert.equal(response.body.database, "connected");
});

test("GET / returns the welcome message", async () => {
    const response = await request(app).get("/").expect(200);

    assert.match(response.body.message, /NOTIVA/i);
});

test("unmatched routes return a JSON 404", async () => {
    const response = await request(app).get("/api/does-not-exist").expect(404);

    assert.equal(response.body.code, "NOT_FOUND");
});

test("registration stores the username instead of the email", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send(USER)
        .expect(201);

    assert.equal(response.body.user.username, USER.username);
    assert.equal(response.body.user.email, USER.email);
    assert.equal(response.body.user.password, undefined);
});

test("registration rejects invalid payloads", async () => {
    const response = await request(app)
        .post("/api/auth/register")
        .send({ name: "", username: "x", email: "not-an-email", password: "123" })
        .expect(400);

    assert.ok(response.body.errors.name);
    assert.ok(response.body.errors.email);
    assert.ok(response.body.errors.password);
});

test("duplicate email or username is rejected with 409", async () => {
    await request(app).post("/api/auth/register").send(USER).expect(201);

    const duplicateEmail = await request(app)
        .post("/api/auth/register")
        .send({ ...USER, username: "anotheruser" })
        .expect(409);

    const duplicateUsername = await request(app)
        .post("/api/auth/register")
        .send({ ...USER, email: "other@notiva.dev" })
        .expect(409);

    assert.equal(duplicateEmail.body.code, "DUPLICATE_KEY");
    assert.equal(duplicateUsername.body.code, "DUPLICATE_KEY");
});

test("login succeeds with valid credentials and returns a token", async () => {
    await request(app).post("/api/auth/register").send(USER).expect(201);

    const response = await request(app)
        .post("/api/auth/login")
        .send({ email: USER.email, password: USER.password })
        .expect(200);

    assert.ok(response.body.token);
    assert.equal(response.body.user.email, USER.email);
});

test("login with the wrong password returns 401 without a token", async () => {
    await request(app).post("/api/auth/register").send(USER).expect(201);

    const response = await request(app)
        .post("/api/auth/login")
        .send({ email: USER.email, password: "WrongPassword" })
        .expect(401);

    assert.equal(response.body.token, undefined);
    assert.equal(response.body.code, "INVALID_CREDENTIALS");
});

test("protected routes reject missing and malformed tokens", async () => {
    await request(app).get("/api/auth/me").expect(401);

    const malformed = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Token abc")
        .expect(401);

    assert.equal(malformed.body.code, "INVALID_TOKEN");
});

test("GET /api/auth/me returns the authenticated profile", async () => {
    const { user, token } = await registerAndLogin();

    const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

    assert.equal(response.body.user.id, user.id);
    assert.equal(response.body.user.email, USER.email);
    assert.equal(response.body.user.username, USER.username);
});

test("notes CRUD lifecycle", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    const created = await request(app)
        .post("/api/notes")
        .set("Authorization", auth)
        .send({ title: "Groceries", content: "Milk, eggs", tags: ["Home", "errands"] })
        .expect(201);

    const noteId = created.body.note._id;
    assert.equal(created.body.note.title, "Groceries");
    assert.deepEqual(created.body.note.tags, ["home", "errands"]);

    const list = await request(app).get("/api/notes").set("Authorization", auth).expect(200);
    assert.equal(list.body.count, 1);
    assert.equal(list.body.total, 1);

    const single = await request(app)
        .get(`/api/notes/${noteId}`)
        .set("Authorization", auth)
        .expect(200);
    assert.equal(single.body.note._id, noteId);

    const updated = await request(app)
        .patch(`/api/notes/${noteId}`)
        .set("Authorization", auth)
        .send({ title: "Shopping list", isFavourite: true })
        .expect(200);
    assert.equal(updated.body.note.title, "Shopping list");
    assert.equal(updated.body.note.isFavourite, true);

    await request(app).delete(`/api/notes/${noteId}`).set("Authorization", auth).expect(200);

    await request(app).get(`/api/notes/${noteId}`).set("Authorization", auth).expect(404);
});

test("note creation requires a title and validates field types", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    await request(app).post("/api/notes").set("Authorization", auth).send({}).expect(400);

    await request(app)
        .post("/api/notes")
        .set("Authorization", auth)
        .send({ title: "ok", content: { nope: true } })
        .expect(400);
});

test("notes can be searched, filtered by tag, favourite and archived", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    await request(app)
        .post("/api/notes")
        .set("Authorization", auth)
        .send({ title: "Project roadmap", content: "Ship the beta", tags: ["work"] })
        .expect(201);

    const second = await request(app)
        .post("/api/notes")
        .set("Authorization", auth)
        .send({ title: "Weekend plans", content: "Relax", tags: ["personal"] })
        .expect(201);

    await request(app)
        .patch(`/api/notes/${second.body.note._id}`)
        .set("Authorization", auth)
        .send({ isFavourite: true })
        .expect(200);

    const search = await request(app)
        .get("/api/notes?search=roadmap")
        .set("Authorization", auth)
        .expect(200);
    assert.equal(search.body.count, 1);

    const tag = await request(app).get("/api/notes?tag=personal").set("Authorization", auth).expect(200);
    assert.equal(tag.body.count, 1);
    assert.equal(tag.body.notes[0].title, "Weekend plans");

    const favourites = await request(app)
        .get("/api/notes?favourite=true")
        .set("Authorization", auth)
        .expect(200);
    assert.equal(favourites.body.count, 1);

    const archived = await request(app)
        .get("/api/notes?archived=true")
        .set("Authorization", auth)
        .expect(200);
    assert.equal(archived.body.count, 0);
});

test("users cannot read, update or delete notes owned by somebody else", async () => {
    const owner = await registerAndLogin();
    const intruder = await registerAndLogin({
        name: "Other User",
        username: "otheruser",
        email: "other@notiva.dev",
    });

    const created = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${owner.token}`)
        .send({ title: "Private" })
        .expect(201);

    const noteId = created.body.note._id;
    const intruderAuth = `Bearer ${intruder.token}`;

    const intruderList = await request(app).get("/api/notes").set("Authorization", intruderAuth).expect(200);
    assert.equal(intruderList.body.count, 0);

    await request(app).get(`/api/notes/${noteId}`).set("Authorization", intruderAuth).expect(404);
    await request(app)
        .patch(`/api/notes/${noteId}`)
        .set("Authorization", intruderAuth)
        .send({ title: "Hijacked" })
        .expect(404);
    await request(app).delete(`/api/notes/${noteId}`).set("Authorization", intruderAuth).expect(404);
});

test("an invalid note id returns 400 rather than 500", async () => {
    const { token } = await registerAndLogin();

    await request(app)
        .get("/api/notes/not-a-valid-id")
        .set("Authorization", `Bearer ${token}`)
        .expect(400);
});

test("notes are paginated", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    for (let i = 0; i < 5; i += 1) {
        await request(app)
            .post("/api/notes")
            .set("Authorization", auth)
            .send({ title: `Note ${i}` })
            .expect(201);
    }

    const page = await request(app)
        .get("/api/notes?page=2&limit=2")
        .set("Authorization", auth)
        .expect(200);

    assert.equal(page.body.count, 2);
    assert.equal(page.body.total, 5);
    assert.equal(page.body.totalPages, 3);
    assert.equal(page.body.page, 2);
});

test("note statistics summarise the collection", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    const created = await request(app)
        .post("/api/notes")
        .set("Authorization", auth)
        .send({ title: "Starred", tags: ["work"] })
        .expect(201);

    await request(app)
        .patch(`/api/notes/${created.body.note._id}`)
        .set("Authorization", auth)
        .send({ isFavourite: true })
        .expect(200);

    const stats = await request(app).get("/api/notes/stats").set("Authorization", auth).expect(200);

    assert.equal(stats.body.total, 1);
    assert.equal(stats.body.favourites, 1);
    assert.equal(stats.body.active, 1);
    assert.deepEqual(stats.body.tags, ["work"]);
});

test("the profile can be updated", async () => {
    const { token } = await registerAndLogin();

    const response = await request(app)
        .patch("/api/auth/me")
        .set("Authorization", `Bearer ${token}`)
        .send({ name: "Renamed User" })
        .expect(200);

    assert.equal(response.body.user.name, "Renamed User");
});

test("every error response uses the documented envelope", async () => {
    const { token } = await registerAndLogin();
    const auth = `Bearer ${token}`;

    const responses = await Promise.all([
        request(app).post("/api/auth/register").send({ name: "x" }).expect(400),
        request(app).post("/api/auth/login").send({}).expect(400),
        request(app).post("/api/notes").set("Authorization", auth).send({}).expect(400),
        request(app).patch("/api/notes/000000000000000000000000").set("Authorization", auth).send({}).expect(400),
        request(app).get("/api/does-not-exist").expect(404),
        request(app).get("/api/auth/me").expect(401),
    ]);

    for (const response of responses) {
        assert.equal(typeof response.body.message, "string");
        assert.ok(response.body.message.length > 0, "message must not be empty");
        assert.equal(typeof response.body.code, "string", `missing code on ${response.status}`);
        assert.ok(response.body.code.length > 0, "code must not be empty");
    }
});

test("validation errors expose per field details", async () => {
    const { token } = await registerAndLogin();

    const response = await request(app)
        .post("/api/notes")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "" })
        .expect(400);

    assert.equal(response.body.code, "VALIDATION_ERROR");
    assert.equal(typeof response.body.errors.title, "string");
});

test("the CORS allow-list matches exact origins and wildcard sub-domains", () => {
    const { isOriginAllowed } = require("../config/cors");

    const allowed = [
        "http://localhost:5173",
        "https://notiva.vercel.app",
        "https://*.vercel.app",
    ];

    assert.equal(isOriginAllowed("http://localhost:5173", allowed), true);
    assert.equal(isOriginAllowed("https://notiva.vercel.app", allowed), true);
    assert.equal(isOriginAllowed("https://notiva-abc123.vercel.app", allowed), true);
    assert.equal(isOriginAllowed("https://notiva-git-main-xyz789.vercel.app", allowed), true);

    assert.equal(isOriginAllowed("https://evil.example.com", allowed), false);
    assert.equal(isOriginAllowed("https://notiva.vercel.app.evil.com", allowed), false);
    assert.equal(isOriginAllowed("https://vercel.app.evil.com", allowed), false);
    assert.equal(isOriginAllowed("http://localhost:5174", allowed), false);
});

test("a wildcard allow-list entry permits every origin", () => {
    const { isOriginAllowed } = require("../config/cors");

    assert.equal(isOriginAllowed("https://anything.example.com", ["*"]), true);
    assert.equal(isOriginAllowed("https://anything.example.com", ["https://only.this"]), false);
});

test("requests without an Origin header are allowed", () => {
    const { isOriginAllowed } = require("../config/cors");

    assert.equal(isOriginAllowed(undefined, ["https://only.this"]), true);
});

