require("dotenv").config();

const rateLimiter = require("./middleware/rateLimiter.js")
const express = require("express")
const connectDB = require("./config/db.js");

const authRouters = require("./routes/authRoutes.js")
const app = express()

const cookieParser = require("cookie-parser");
const authMiddleware = require("./middleware/authMiddleware.js");
const noteRoutes = require("./routes/noteRoutes.js");

// middleware
app.use(express.json())
app.use(cookieParser());

app.use(rateLimiter)

app.use("/api/auth",authRouters);
app.use("/api/notes",noteRoutes);

// health check
app.get("/",(req,res)=>{
    res.status(200).json({
        success: true,
        message: "NOTIVA API is running"
    })
})

// temporary protected route
app.get("/api/protected",authMiddleware,(req,res)=>{
    res.status(200).json({
        success: true,
        message: "You are authenticated",
        user: req.user,
    })
})

// server start after database connection
const startServer = async() =>{
    try{
        await connectDB();

        const PORT = process.env.PORT || 5000

        app.listen(PORT,()=>{
            console.log(`Server is running on the port ${PORT}`);
        });
    }catch(error){
        console.error(`Server setup failed:`,error.message);
        process.exit(1);
    }
}

startServer(1);
