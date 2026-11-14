const User = require("../models/User.js")
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")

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

// login user
const loginUser = async (req,res) =>{
    try{
        // 1.extract email & password 
        const {email,password } = req.body;

        // 2.check if both are exist or not
        if(!email || !password){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })
        }

        // 3.normalized the email
        const normalizedEmail = email.trim().toLowerCase();

        // 4.find the user 
        const user = await User.findOne({
            email: normalizedEmail,
        }).select("+password")

        // if email cannot found 
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        // 5.compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password,
        );
        if(!isMatch){
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        // 6. generate jwt 
        const token = jwt.sign(
            { userId : user._id},
            process.env.JWT_SECRET,
            { 
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );
        
        // 7. set the http-only cookie 
        res.cookie("token",token,{
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge : 24*60*60*1000
        })
        
        // 8.Return user information without password
        return res.status(200).json({
            success: true,
            message: `login successful`,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
            }
        });
    }
    catch(error){
        console.error(`Login failed! :`,error.message);

        return res.status(500).json({
            success: false,
            message:"Internal server error"
        })
    }
}

// logout user
const logoutUser = async(req,res) =>{
    try{
        // clear authentication cookie
        res.clearCookie("token",{
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            samesite: "lax"
        });
        return res.status(200).json({
            success: true,
            message: "Logout successful"
        })

    }catch(error){
        console.error(`Logout failed:`,error.message);

        return res.status(401).json({
            success: false,
            message: `Logout operation failed`
        })
    }
}

// getCurrentUser 
const getCurrentUser = async(req,res)=>{
    try{
        const user = await User.findById(req.user.userId);

        if(!user){
            return res.status(401).json({
                success: false,
                message: `User not found`
            });
        }

        return res.status(200).json({
            sucess: true,
            message: `User fetch successfully`,
            user:{
                id: user._id,
                name: user.name,
                email:user.email,
                createdAt: user.createdAt
            }
        });
    }
    catch(error){
        console.error(`Unable to fetch user information:`,error.message);

        return res.status(401).json({
            success: false,
            message: `unable to get user `
        })
    }
}

module.exports = { registerUser,loginUser,logoutUser,getCurrentUser };