const Note = require("../models/Note.js")
const mongoose = require("mongoose");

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
    // extrack  query parameter
    try{
        // get paginaion parameter
        let { 
            page = 1,
            limit = 10,
            sort = "updated",
            pinned,
            color,
            tag,
        } = req.query;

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
        // validate sorting
        const allowedSorts = ["latest","oldest","updated"]

        if (!allowedSorts.includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sort option"
            });
        }
        // build dynamic filter
        const filter = {
            userId: req.user.userId,
            isDeleted: false
        }

        if (pinned !== undefined) {
            if (pinned !== "true" && pinned !== "false") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid pinned value"
                });
            }

            filter.isPinned = pinned === "true";
        }
        if (color) {
            filter.color = color;
        }

        if (tag) {
            filter.tags = tag;
        }

        // 5. Configure sorting
        let sortOption = { updatedAt: -1 };

        if (sort === "latest") {
            sortOption = { createdAt: -1 };
        } else if (sort === "oldest") {
            sortOption = { createdAt: 1 };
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
            filters:{
                sort,
                pinned: pinned?? null,
                color: color ?? null,
                tag: tag ?? null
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

// Toggle pin note
const togglePinNote = async (req,res) =>{
    try{
        const { id } = req.params;

        // Find user's active note
        const existingNote = await Note.findOne({
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        });

        if (!existingNote) {
            return res.status(404).json({
                success: false,
                message: "Note not found"
            });
        }

        const note = await Note.findOneAndUpdate(
            {
                _id:id,
                userId: req.user.userId,
                isDeleted: false,
            },
            {
                $set:{
                    isPinned: !existingNote.isPinned
                }
            },{
                returnDocument: "after",
                runValidators: true
            }
        )
        return res.status(200).json({
                success: true,
                message: note.isPinned
                ?"Note pinned successfully"
                :"Note unpinned successfully",
                note
            })
    }
    catch(error){
        console.error(`Toggle pin error `,error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to pin status"
        })
    }
}
 
// get pinned notes
const getPinnedNotes = async(req,res) =>{
    try{
        const notes = await Note.find({
            userId : req.user.userId,
            isDeleted: false,
            isPinned: true,
        }).sort({updatedAt: -1});

        return res.status(200).json({
            success: true,
            message: `pinned notes Fetch successfully.`,
            totalNotes: notes.length,
            notes,
        })
    }
    catch(error){
        console.error(`Get pinned notes error: error.message`);

        return res.status(500).json({
            success: false,
            message: `Unable to fetch pinned notes`
        })
    }
}

// update tags 
const updateNoteTags = async(req,res) =>{
    try{
        const { id } = req.params;
        const { tags } = req.body;

        console.log("Note ID:", id);
        console.log("User ID:", req.user.userId);

        if(!Array.isArray(tags)){
            return res.status(400).json({
                success: false,
                message: "Tags must be a array"
            })
        }
        
        const note = await Note.findOneAndUpdate(
            {
                _id: id,
                userId: req.user.userId,
                isDeleted: false,
            },
            {
                $set: {tags}
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
        if(!note){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            })
        }
        return res.status(200).json({
            success: true,
            message: "Tags update successfully ",
            note
        })
    }
    catch(error){
        console.error(`Tag update error:${error.message}`);

        return res.status(500).json({
            success: false,
             message: "Unable to update tags"
        })
    }
}

// get notes by tag
const getNotesByTag = async(req,res) =>{
    try{
        const { tag } = req.params;

        if(!tag || !tag.trim()){
            return res.status(400).json({
                success: false,
                message: "Tag is required."
            })
        }
        const notes = await Note.find({
            userId : req.user.userId,
            tags: tag.trim(),
            isDeleted: false,
        }).sort({updateAt: -1})

        return res.status(200).json({
            success: true,
            message: "Notes fetch successfully ",
            notes
        })
    }
    catch(error){
        console.error(`Get notes by tag error:`,error.message);

        return res.status(500).json({
            success: false,
            message: ("unable to fetch notes by tag"),
        })
    }
}

// delete multiple notes at once 
const bulkDeleteNotes = async(req,res) =>{
    try{
        const { noteIds } = req.body;

        if(!Array.isArray(noteIds) || noteIds.length === 0){
            return res.status(400).json({
                success: false,
                message: "Note ids must be a non-empty array."
            });
        }

        const result = await Note.updateMany(
            {
                // filter notes by ids,userid & is delete
                _id: {$in:noteIds},
                userId: req.user.userId,
                isDeleted: false,
            },
            {
                // set isDetelte,deleteAt
                $set:{
                    isDeleted: true,
                    deletedAt: new Date()
                }
            }
        )
        return res.status(200).json({
            success: true,
            message: "Multiple notes deleted successfully",
            deletedCount: result.modifiedCount
        })

    }
    catch(error){
        console.error("Bulk delete error",error.message);

        return res.status(500).json({
            success: false,
            message: `Unable to delte notes`
        })
    }
}

// restore multiple notes at once
const bulkRestoreNotes = async(req,res) =>{
    try{
        const { noteIds } = req.body;

        if(!Array.isArray(noteIds) || noteIds.length === 0){
            return res.status(400).json({
                success: false,
                message: `Notes id must be a non-empty array`
            })
        }
        const result = await Note.updateMany(
            {
                _id: {$in:noteIds},
                userId: req.user.userId,
                isDeleted: true
            },
            {
                $set:{
                    isDeleted: false,
                    deletedAt: null
                }
            }
        )
        return res.status(200).json({
            success: true,
            message: "MUltiple notes restore successfully",
            restoreCount : result.modifiedCount
        })
    }
    catch(error){
        console.error(`Bulk restore error: ${error}`)

        return res.status(500).json({
            success: false,
            message: "Unable to restore notes"
        })
    }
}

// stats
const getNotesStats = async (req,res)=>{
    try{
        const userId = req.user.userId;

        const totalNotes = await Note.countDocuments({
            userId,
            isDeleted: false,
        })

        const totalPinned = await Note.countDocuments({
            userId,
            isDeleted: false,
            isPinned: true
        })

        const totalTrashed = await Note.countDocuments({
            user,
            isDeleted: true
        })
        
        // count unique tags accross active notes
        const result = await Note.aggregate([
            {
                $match:{
                    userId: new mongoose.Types.ObjectId(userId),
                    isDeleted: false
                }
            },
            { $unwind: "$tags" },
            { $group: {_id: "$tags" } },
            { $count: "totalTags"}
        ]);
        const totalTags = result[0]?.totalTags || 0 

        return res.status(200).json({
            success: true,
            message: "Stats fetch successfully",
            stat: {
                totalNotes,
                totalPinned,
                totalTrashed,
                totalTags
            }
        });
    }
    catch(error){
        console.error(`Notes Stats error: ${error.message}`)

        return res.status(500).json({
            success: true,
            message: "Unable to fetch notes statistics"
        })
    }
}

// check duplicates 
const duplicateNote = async(req,res) =>{
    try{
        const { id } = req.params;

        const originalNote = await Note.findOne({
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        });

        if(!originalNote){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            })
        }
        const note = await Note.create({
            userId: req.user.userId,
            title :`${originalNote.title} (copy)`,
            content: originalNote.content,
            color: originalNote.color,
            tags: originalNote.tags,
            isPinned: originalNote.isPinned,
            isDeleted: false,
            deletedAt: null
        })
        return res.status(200).json({
            success: true,
            message: "Note duplicate successfully",
            note
        })
    }
    catch(error){
        console.error(`Duplicate note error ${error.message}`);

        return res.status(500).json({
            success: false,
            message: "Unable to duplicate note"
        })
    }
}

// export note as a text file
const exportNote = async(req,res) =>{
    try{
        const { id } = req.params;

        const note = await Note.findOne({
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        });

        if(!note){
            return res.status(404).json({
                success: false,
                message: "Note not found"
            })
        }

        const noteContent = `
        Title: ${note.title}
        
        Content: ${note.content}
        
        Tags: ${note.tags.join(", ")}

        Created At: ${note.createdAt}

        `;

        // sanitize filename
        const filename = note.title
        .replace(/[<>:"/\\|?*]/g, "_")
        .trim() || "note";

        res.setHeader("Content-Type","text/plain; charset=utf-8");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}.txt"`
        );
        return res.status(200).send(noteContent);
    }
    catch(error){
        console.error(`Export note error`,error.message)

        return res.status(500).json({
            success: false,
            message: "Unable to export note"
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
    searchNotes,
    togglePinNote,
    getPinnedNotes,
    updateNoteTags,
    getNotesByTag,
    bulkDeleteNotes,
    bulkRestoreNotes,
    getNotesStats,
    duplicateNote,
    exportNote
}