const mongoose = require("mongoose")

// here ?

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

// Fetch active notes for a user, newest first
noteSchema.index({
    userId: 1,
    isDeleted: 1,
    updatedAt: -1
});

// Fetch pinned notes
noteSchema.index({
    userId: 1,
    isPinned: 1,
    isDeleted: 1
});

// Search notes by tags
noteSchema.index({
    userId: 1,
    tags: 1
});

// create model 
const Note = mongoose.model("Note",noteSchema);
module.exports = Note;