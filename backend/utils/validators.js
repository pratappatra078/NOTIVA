const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

// bcrypt silently truncates anything past 72 bytes, so we reject longer input.
const MAX_PASSWORD_LENGTH = 72;

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const normalizeUsername = (username) => String(username).trim().toLowerCase();

const isValidEmail = (email) =>
    typeof email === "string" && email.length <= 254 && EMAIL_PATTERN.test(email.trim());

const isValidUsername = (username) =>
    typeof username === "string" &&
    username.length >= 3 &&
    username.length <= 30 &&
    USERNAME_PATTERN.test(username.trim());

/**
 * Validates the registration payload.
 * @returns {{ valid: boolean, errors: Object<string,string>, value?: Object }}
 */
function validateRegisterPayload(body = {}) {
    const errors = {};
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const username = normalizeUsername(body.username ?? "");
    const email = normalizeEmail(body.email ?? "");
    const password = typeof body.password === "string" ? body.password : "";

    if (!name) {
        errors.name = "Name is required.";
    } else if (name.length < 2 || name.length > 80) {
        errors.name = "Name must be between 2 and 80 characters.";
    }

    if (!username) {
        errors.username = "Username is required.";
    } else if (!isValidUsername(username)) {
        errors.username =
            "Username must be 3-30 characters and may only contain letters, numbers, dots, dashes or underscores.";
    }

    if (!email) {
        errors.email = "Email is required.";
    } else if (!isValidEmail(email)) {
        errors.email = "Please provide a valid email address.";
    }

    if (!password) {
        errors.password = "Password is required.";
    } else if (password.length < 8) {
        errors.password = "Password must be at least 8 characters.";
    } else if (password.length > MAX_PASSWORD_LENGTH) {
        errors.password = `Password must be at most ${MAX_PASSWORD_LENGTH} characters.`;
    }

    const valid = Object.keys(errors).length === 0;

    return {
        valid,
        errors,
        value: valid ? { name, username, email, password } : undefined,
    };
}

function validateLoginPayload(body = {}) {
    const errors = {};
    const email = normalizeEmail(body.email ?? "");
    const password = typeof body.password === "string" ? body.password : "";

    if (!email) {
        errors.email = "Email is required.";
    } else if (!isValidEmail(email)) {
        errors.email = "Please provide a valid email address.";
    }

    if (!password) {
        errors.password = "Password is required.";
    }

    const valid = Object.keys(errors).length === 0;

    return {
        valid,
        errors,
        value: valid ? { email, password } : undefined,
    };
}

/**
 * Sends a 400 response using the standard error envelope so every validation
 * failure carries the same shape: { message, code, errors }.
 */
function sendValidationError(res, message, errors) {
    return res.status(400).json({
        message,
        code: "VALIDATION_ERROR",
        errors,
    });
}

/**
 * Normalises a tag list into a de-duplicated array of trimmed, lower-cased,
 * non-empty strings. Accepts an array or a comma-separated string.
 */
function normalizeTags(tags) {
    if (tags === undefined || tags === null) {
        return [];
    }

    const list = Array.isArray(tags) ? tags : String(tags).split(",");

    return [...new Set(
        list
            .filter((tag) => typeof tag === "string")
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean)
            .slice(0, 20)
    )];
}

/** Escapes a user supplied string so it can be embedded in a RegExp safely. */
function escapeRegex(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Parses a query-string boolean. Returns undefined when not a recognised value. */
function parseBoolean(value) {
    if (value === undefined || value === null || value === "") {
        return undefined;
    }

    const normalized = String(value).trim().toLowerCase();

    if (["true", "1", "yes"].includes(normalized)) return true;
    if (["false", "0", "no"].includes(normalized)) return false;

    return undefined;
}

/** Parses a positive integer, falling back when the value is not usable. */
function parsePositiveInt(value, fallback, max) {
    const parsed = Number.parseInt(value, 10);

    if (!Number.isInteger(parsed) || parsed < 1) {
        return fallback;
    }

    return Math.min(parsed, max);
}

module.exports = {
    EMAIL_PATTERN,
    USERNAME_PATTERN,
    MAX_PASSWORD_LENGTH,
    isNonEmptyString,
    isValidEmail,
    isValidUsername,
    normalizeEmail,
    normalizeUsername,
    validateRegisterPayload,
    validateLoginPayload,
    normalizeTags,
    escapeRegex,
    parseBoolean,
    parsePositiveInt,
    sendValidationError,
};
