const express = require("express")
const cors = require("cors")
require("dotenv").config();

const connectDB = require("./config/db")
const protect = require("./middleware/auth.middleware")

const authRouter = require("./routes/auth.route");

const app = express();
const PORT = process.env.PORT || 5000;

const noteRouter = require("./routes/note.route.js");

app.use(cors({ origin:"http://localhost:5173" }));
app.use(express.json());
app.use("/api/auth",authRouter);



app.get("/",(req,res)=>{
    res.json({
        message: "Welcome to NOTIVA API!"
    });
});

app.get("/api/health",(req,res)=>{
    res.json({
        status: "OK",
        message: "NOTIVA backend is running ..",
    });
});

app.get("/api/auth/me",protect,(req,res)=>{
    res.json({
        message:"Authenticated Successfully.",
        user: req.user,
    })
})

app.use("/api/notes",noteRouter);

async function startServer(){
    console.log(`Starting NOTIVA backend....`)
    await connectDB();
    app.listen(PORT,()=>{ 
        console.log(`NOTIVA server running on port ${PORT}`)
    })
}

startServer().catch((error)=>{
    console.error("Backend startup failed: ",error)
    process.exit(1);
})