const User = require("../models/User.js")
const bcrypt = require("bcryptjs");

// Register User
const registerUser = async (req,res) =>{
    try{
        // 1.Extract user information
        const { name,email , password } = req.body;

        // 2.validate the required fildes
        if(!name || !email || !password){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // 3.Validate name
        if(name.trim().length < 2){
            return res.status(400).json({
                success: false,
                message:"Name must be contain at least 2 characters"
            })
        }

        // 4. Validate password
        if(password.length < 8){
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            })
        }

        // 5.Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // 6. check existing user
        const existingUser = await User.findOne({
            email:normalizedEmail
        })

        if(existingUser){
            return res.status(400).json({
                success: false,
                message: "Email already exist"
            })
        }

        // 7. hash password
        const hashedPassword = await bcrypt.hash(password,12);

        // 8. Create User
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        })

        // 9.send success response
        return res.status(201).json({
            success: true,
            message:"User registered successfully ",
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }
        })
    }catch(error){
        // handle duplicate email errors
        if(error.code === 11000){
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            })
        }

        console.error("registration error:",error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        })
    }
}

module.exports = { registerUser };