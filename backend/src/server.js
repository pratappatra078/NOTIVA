const express = require("express")

const app = express()
const PORT = 5000

// middleware
app.use(express.json())

// health check
app.get("/",(req,res)=>{
    res.status(200).json({
        success: true,
        message: "NOTIVA API is running"
    })
})

// server start 
app.listen(PORT,()=>{
    console.log(`NOTIVA server is running on port ${PORT}`)
});