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

module.exports = { createNote }