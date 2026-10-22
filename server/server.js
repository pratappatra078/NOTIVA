// require("express") imports Express.
const express = require("express")

// express() creates your backend application.
const app = express()

// express.json() allows the server to read JSON request bodies.
app.use(express.json())

// app.get() creates an API endpoint for checking server health.
app.get("/api/health",(req,res)=>{
  // res.json() sends a JSON response to the browser.
  res.json({
    status: "ok",
    app:"NOTIVA API",
  })
})

// app.listen() starts the server on port 3000.
app.listen(3000,()=>{
  console.log(`Notiva is running on port 3000`);
})

