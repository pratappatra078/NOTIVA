const mongoose = require("mongoose")

const noteSchema = new mongoose.Schema(
    {
        userId: {
            type:mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title:{
            type:String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        content:{
            type: String,
            default: "",
        },
        tags:{
            type: [String],
            default: [],
        },
        isFavourite: {
            type: Boolean,
            default: false,
        },
        isArchived:{
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true}
    
);

module.exports = mongoose.model("Note",noteSchema);