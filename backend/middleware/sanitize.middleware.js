/**
 * Removes MongoDB operator keys (`$`-prefixed) and dotted paths from the
 * request body so a crafted payload cannot inject query operators.
 */
const sanitizeBody = (req, res, next) => {
    if (req.body && typeof req.body === "object") {
        for (const key of Object.keys(req.body)) {
            if (key.startsWith("$") || key.includes(".")) {
                delete req.body[key];
            }
        }
    }

    return next();
};

module.exports = { sanitizeBody };
