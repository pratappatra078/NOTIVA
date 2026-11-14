const ApiError = require("../utils/ApiError.js")

const validateUpdateNote = (req,res,next) =>{
    const {title,content , color , tags } = req.body;

    // Reject unknown fields
    const allowedFields = ["title", "content", "color", "tags"];

    const invalidFields = Object.keys(req.body).filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return next(new ApiError(400, "Invalid update fields."));
    }
    
    // . validate title
    if(
        title !== undefined && (
        typeof title !== "string" || 
        title.trim().length < 1 || 
        title.trim().length > 200)
    ){
        return next(new ApiError(400,"Title must be between 1 to 200 characters."));
    }

    // .validate content 
    if(content !== undefined && typeof content !== "string"){
        return next(new ApiError(400,"Content must be a string."));
    }

    // validate HEX code 
     if(
    color !== undefined && (typeof color !== "string" || 
        !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color))
    )
    {
        return next(new ApiError(400,"Invalid HEX color."));
    }

    // 4. Validate tags
    if (
        tags !== undefined &&
        (!Array.isArray(tags) ||
            !tags.every(tag => typeof tag === "string"))
    ) {
        return next(new ApiError(400, "Tags must be an array of strings."));
    }

    // reject empty update
    if (Object.keys(req.body).length === 0) {
        return next(new ApiError(400, "At least one field is required."));
    }
    next();
}

module.exports = validateUpdateNote;