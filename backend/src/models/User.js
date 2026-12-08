const mongoose = require("mongoose")

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            require: [true,"Name is required"],
            trim: true,
            minlength: 2,
            maxlength: 50
        },

        email:{
            type: String,
            required: [true,"Email is required"],
            unique: true,
            lowercase : true,
            trim: true,
        },

        password:{
            type: String,
            required: [true,"Password is required"],
            minlength: 8,
            // maxlength: 50,
            select: false
        },

        avtar:{
            type: String,
            default: null
        },

        dateOfBirth:{
            type: Date,
            default: null
        },

        theme:{
            type: String,
            enum: ["light","dark","system"],
            default: "system"
        },
    },
    {
        timestamps: true
    }
);

// create model
const User = mongoose.model("User",userSchema);

module.exports = User;