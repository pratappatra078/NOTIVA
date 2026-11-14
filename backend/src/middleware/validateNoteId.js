
const mongoose = require("mongoose");
const ApiError = require("../utils/ApiError.js");

const validateNoteId = (req, res, next) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return next(new ApiError(400, "Invalid note ID."));
    }

    next();
};

module.exports = validateNoteId;
