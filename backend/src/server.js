require("dotenv").config();

const express = require("express")
const connectDB = require("./config/db.js");

const authRouters = require("./routes/authRoutes.js")
const app = express()

const cookieParser = require("cookie-parser")

// middleware
app.use(express.json())
app.use(cookieParser());

app.use("/api/auth",authRouters);

// health check
app.get("/",(req,res)=>{
    res.status(200).json({
        success: true,
        message: "NOTIVA API is running"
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
