const Note = require("../models/Note.model.js")

// create a note
exports.createNote = async (req,res) =>{
    try{
        const { title,content , tags} = req.body;

        // if no title is given 
        if(!title || !title.trim()){
            return res.status(400).json({
                message: `Note title is required.`
            })
        }

        // store notes data
        const note = await Note.create({
            userId: req.user.userId,
            title: title.trim(),
            content: content || "",
            tags: tags || [],
        })

        return res.status(201).json({
            message: `Note Created successfully`,
            note,
        });
    }catch(error){
        console.error("Create note error: ",error.message);
        return res.status(500).json({
            message: `Failed to create note`,
        });
    }
}

// get all notes from the belonging to the logged-in user
exports.getNotes = async (req,res) =>{
    try{
        const notes = await Note.find({
            userId: req.user.userId,
        }).sort({updatedAt: -1});

        return res.status(200).json({
            count: notes.length,
            notes,
        });
    }catch(error){
        console.error("Get notes error: ",error.message);
        return res.status(500).json({
            message: "Failed to fetch notes.",
        });
    }
};

// Update a note
exports.updateNote = async(req,res) =>{
    try{
        const { title , content,tags, isFavourite , isArchived } = req.body;

        const updates = {};

        if(title != undefined){
            if(typeof title != "string" || !title.trim()){
                return res.status(400).json({
                    message: `Title cannot be empty.`,
                });
            }
            updates.title = title.trim();
        }
        if(content !== undefined ) updates.content = content;
        if(tags !== undefined ) updates.tags = tags;
        if(isFavourite !== undefined) updates.isFavourite = isFavourite;
        if(isArchived !== undefined) updates.isArchived = isArchived;

        const note = await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId,
            },
            { $set: updates },
            { new: true,runValidators: true }
        );
        
        // if not found the note in the db
        if(!note){
            return res.status(404).json({
                message: `Note not found`,
                note,
            });
        }
        // successful message 
        return res.status(200).json({
            message: "Note updated successfully",
            note
        });
    }catch(error){
        if(error.name === "CastError"){
            return res.status(400).json({
                message: "Invalid note ID",
            });
        }
        console.error("Updates note error: ",error.message);
        return res.status(500).json({
            message: "Failed to update note",
        })
    }
}
// Delete a note
exports.deleteNote = async (req,res) =>{
    try{
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId,
        })
        // if no note found on that id 
        if(!note){
            return res.status(404).json({
                message: "Note not found",
            })
        }
        // delete node
        return res.status(200).json({
            message: "Note deleted successfully.",
        });
    }catch(error){
        if(error.name == "CastError"){
            return res.status(400).json({
                message: "Invalid note ID",
            });
        }
        console.log("Delete node error",error.message);
        return res.status(500).json({
            message: "Failed to delete note"
        })
    }
}