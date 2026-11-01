const Note = require("../models/Note.js")

// create note 
const createNote = async (req,res)=>{
    try{
        const { title,content , color,tags } = req.body;
        const userId = req.user.userId;

        // check title validation
        if(!title){
            return res.status(400).json({
                success: false,
                message: `title required`
            })
        }

        // create note
        const note = await Note.create({
            userId,
            title: title.trim(),
            content,
            color,
            tags
        });

        return res.status(201).json({
            success: true,
            message: `Note created successfully`
        });
    }
    catch(error){
        console.error(`Create note error: `,error.message);

        return res.status(401).json({
            success: false,
            message: error.message
        })
    }
}

// get all notes
const getAllNotes = async (req,res)=>{
    try{
        const notes = await Note.find({
            userId : req.user.userId,
            isDeleted: false,
        }).sort({updatedAt : -1});

        return res.status(200).json({
            success: true,
            message: `Notes succesfully fetch from the database.`,
            totalNotes: notes.length,
            notes
        });
    }
    catch(error){
        console.error(`Cannot get all notes :`,error.message);

        return res.status(500).json({
            success: false,
            message: `unable to fetch notes`
        })
    }
}

// get single note
const getNoteById = async(req,res) =>{
    try{
        const { id } = req.params;

        const note = await Note.findOne({
            _id: id,
            userId: req.user.userId,
            isDeleted: false,
        })

        if(!note){
            return res.status(404).json({
                success: false,
                message: `Note not found`
            })
        }

        return res.status(200).json({
            success: true,
            message: `Note fetch successfully `,
            note,
        })
    }
    catch(error){
        console.error(`Get notes error`,error.message);

        return res.status(500).json({
            success: false,
            message: `Unable to fetch note`
        })
    }
}

module.exports = { createNote,getAllNotes,getNoteById }