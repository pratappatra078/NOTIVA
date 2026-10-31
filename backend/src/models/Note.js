const mongoose = require("mongoose")

const noteSchema = new mongoose.Schema(
    {
        userId:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        title:{
            type: String,
            required: true,
            trim : true,
            maxlength: 200
        },
        content:{
            type: String,
            default : ""
        },
        color:{
            type: String,
            default: "#FFFFFF"
        },
        tags:{
            type: [String],
            default: []
        },
        isPinned:{
            type: Boolean,
            default: false
        },
        isDeleted:{
            type: Boolean,
            default: false
        },
        deletedAt:{
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
)

const Note = mongoose.model("Note",noteSchema);
module.exports = Note;