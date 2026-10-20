const User = require("../models/User.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")


exports.register = async (req,res)=>{
    try{
        const { name , username, email,password } = req.body;

        if(!name || !username || !email || !password){
            return res.status(400).json({
                message: "All fields are required.",
            });
        }

        if(password.length < 8){
            return res.status(400).json({
                message: `Password must be at least 8 characters`,
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedUsername = username.trim().toLowerCase();

        const existingUser = await User.findOne({
            $or:[
                { email:normalizedEmail},
                { username: normalizedUsername},
            ],
        });

        if(existingUser){
            return res.status(409).json({
                message: `Email or username already exist`,
            })
        }

        const hashedPassword = await bcrypt.hash(password,12);

        const user = await User.create({
            name: name.trim(),
            username: normalizedEmail,
            email: normalizedEmail,
            password: hashedPassword,
        });

        return res.status(201).json({
            message:"Registration successful",
            user:{
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            },
        });
    }catch(error){
        if(error.code === 11000){
            return res.status(409).json({
                message: `Email or username already exists.`
            })
        }
        console.error("Registration error:",error.message)

        return res.status(500).json({
            message:"Server error during registration",
        });
    }
};

// login function 

exports.login = async (req,res) => {
    try{
        const { email,password } = req.body;

        // if any field during registration is empty 
        if(!email || !password){
            return res.status(400).json({
                message:`Email and password are required.`,
            });
        }
        // if email & password are valid
        const normalizedEmail = email.trim().toLowerCase();

        // this findone take email and check if exist or not 
        const user = await User.findOne({
            email: normalizedEmail,
        }).select("+password");

        // if not user found
        if(!user){
            return res.status(401).json({
                message:`Invalid email or password`,
            })
        }

        // if user found then
        const isMatch = await bcrypt.compare(password,user.password);

        if(!isMatch){
            res.status(401).json({
                message: `Invalid email or password`,
            })
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role : user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d"}
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user:{
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                role: user.role,
            }
        });
    } catch(error){
        console.error("Login error: ",error.message);

        return res.status(500).json({
            message: `Server error during login`,  
        })
    }
}