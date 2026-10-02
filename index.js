require('dotenv').config()
const express = require('express');
const app = express()
const port = process.env.PORT

app.get('/', (req, res) => {
  res.send('Hello World!')
})

app.get('/twitter',(req,res)=>{
    res.send('<h1>pratap0_78</h1>');
})
app.get('/name',(req,res)=>{
    res.send('<h1>Pratap Patra</h1>');
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})