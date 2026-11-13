const ApiError = require("../utils/ApiError.js");

const validateNote = (req,res,next) =>{
    const {title,content,color,tags} = req.body;

    // 1. validate title
    if(
        typeof title !== "string" || 
        title.trim().length < 1 || 
        title.trim().length > 200
    ){
        return next(new ApiError(400,"Titile must be between 1 to 200 characters."));
    }

    // 2.validate content 
    if(content !== undefined && typeof content !== "string"){
        return next(new ApiError(400,"Content must be a string."));
    }

    // 3.Validate HEX color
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

    next();
};

module.exports = validateNote;