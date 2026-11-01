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
        // get paginaion parameter
        let { page = 1,limit = 10 } = req.query;

        page = Number(page);
        limit = Number(limit);

        // validate pagination 
        if(
            !Number.isInteger(page) || page < 1 || 
            !Number.isInteger(limit) || limit < 1 || limit > 100
        ){
            return res.status(400).json({
                success: false,
                message: `Invalid pagination parameters`
            })
        }

        // calculate skip 
        const skip = (page - 1) * limit;

        // fetch note & count in parallel
        const [ notes,totalNotes] = await Promise.all([
            Note.find({
                userId: req.user.userId,
                isDeleted: false,
            })
            .sort({ updatedAt: -1})
            .skip(skip)
            .limit(limit),
            Note.countDocuments({
                userId: req.user.userId,
                isDeleted: false
            })
        ]);
        const totalPages = Math.ceil(totalNotes/limit)

        return res.status(200).json({
            success: true,
            pagination:{
                currentPage: page,
                limit,
                totalNotes,
                totalPages,
                hasNextPage: page< totalPages,
                hasPrevPage: page>1
            },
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

// Update note
const updateNote = async(req,res)=>{
    try{
        const { id } =  req.params;
        const { title, content , color , tags } = req.body;

        // validate title if provided
        if(title !== undefined && (typeof title !== "string" || title.trim() === "")){
            return res.status(400).json({
                success: false,
                message: "Title cannot be empty"
            })
        }

        // 2. create update object 
        const updates = {}

        // ensure not to update if the user doesn't give the data 
        if(title !== undefined) updates.title = title.trim();
        if(content !== undefined) updates.content = content;
        if(color !== undefined ) updates.color = color;
        if( tags !== undefined ) updates.tags = tags;

        // find & update note 
        const note = await Note.findOneAndUpdate(
            {
                _id: id,
                userId: req.user.userId,
                isDeleted: false
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if(!note){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Note updated successfully",
            note
        })
    }
    catch(error){
        console.error(`Update note error `,error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update note"
        })
    }
}

//soft delete note
const deleteNote = async (req,res)=>{
    try{
        const {id} = req.params;

        const note = await Note.findOneAndUpdate(
            {
                _id: id,
                userId: req.user.userId,
                isDeleted: false
            },{
                $set: { 
                    isDeleted:true,
                    deletedAt: new Date()
                } 
            },
            {
                returnDocument: "after",
                runValidators: true,
            }

        )
        // if note is not exist
        if(!note){
            return res.status(404).json({
                success: false,
                message: `Note not found`
            })
        }

        return res.status(200).json({
            success: true,
            message: `Note has been moved to trashed.`
        })
    }
    catch(error){
        console.error(`Delete note error:`,error.message);

        return res.status(500).json({
            success: false,
            message: `Unable to delete note`
        })
    }
}

// get all trashed notes
const getTrshNotes = async(req,res)=>{
    try{
        const notes = await Note.find({
            userId: req.user.userId,
            isDeleted: true,
        }).sort({deletedAt: -1});

        return res.status(200).json({
            success: true,
            message: "Trash notes fetch successfully",
            totalNotes: notes.length,
            notes,
        })
    }
    catch(error){
        console.error(`Get trash error`,error.message);

        return res.status(500).json({
            success: false,
            message: `Unable to fetch trash notes .`
        })
    }
}

// Restore note 
const restoreNote = async (req,res)=>{
    try{
        const { id } = req.params;

        // find note
        const note =await Note.findOneAndUpdate(
            {
                _id:id,
                userId: req.user.userId,
                isDeleted: true
            },
            {
                $set:{
                    isDeleted: false,
                    deletedAt: null
                }
            },{
                returnDocument: "after",
                runValidators: true
            }
        )

        // validate note
        if(!note){
            return res.status(404).json({
                success: false,
                message: `Trashed note not found`
            })
        }

        return res.status(200).json({
            success: true,
            messsage: `Note restored successfully`,
            note,
        })
    }
    catch(error){
        console.error(`Restore note error`,error.message);

        return res.status(500).json({
            success: false,
            message: `Unable to restore`
        })
    }
}

// Permanet Delete note 
const permanentDeleteNote = async (req,res) =>{
    try{
        const { id } = req.params;

        const note = await Note.findOneAndDelete(
            {
                _id: id,
                userId: req.user.userId,
                isDeleted: true
            });

            // check whether note exists or not
            if(!note){
                return res.status(404).json({
                    success: false,
                    message: `Trash note not found`
                })
            }

            return res.status(200).json({
                success: true,
                message: `Note permanently deleted`
            })
    }
    catch(error){
        console.error(`Permanent delete error `,error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to permanently delete note"
        })
    }
}

// Search Notes
const searchNotes = async (req,res)=>{
    try{
        const {q } = req.query;

        // validate search query
        if(!q || !q.trim()){
            return res.status(404).json({
                success: false,
                message: "Search query is required"
            })
        }
        
        const searchTerm = q.trim();

        // search notes
        const notes = await Note.find({
            userId: req.user.userId,
            isDeleted: false,
            $or:[
                {
                    title:{
                        $regex: searchTerm,
                        $options: "i"
                    }
                },{
                    content:{
                        $regex: searchTerm,
                        $options: "i"
                    }
                }
            ]
        }).sort({updateAt: -1});

        return res.status(200).json({
            success: true,
            message: `Notes search successfully`,
            totalNotes : notes.length,
            notes
        })
    }
    catch(error){
        console.error(`Search note error`,error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to search notes"
        })
    }
}

module.exports = { 
    createNote,
    getAllNotes,
    getNoteById,
    updateNote,
    deleteNote,
    getTrshNotes ,
    restoreNote,
    permanentDeleteNote,
    searchNotes
}