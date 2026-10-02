require('dotenv').config()
const express = require('express');
const app = express()
const port = process.env.PORT

app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.get('/gali/bengali', (req, res) => {
  res.send(`<ul>
<li>মাগি (Magi)</li>
<li>খাঙ্কি (Khanki)</li>
<li>শালা (Shala)</li>
<li>বেশ্যা (Beshya)</li>
<li>চোদা (Choda)</li>
<li>গুদ (Gud)</li>
<li>লুডা / ল্যাওড়া (Luda / Lawra)</li>
<li>মাগীর পুত (Magir put)</li>
<li>খানকির ছেলে (Khankir chele)</li>
<li>বেশ্যার বাচ্চা (Beshyar bachcha)</li>
<li>হারামজাদা (Haramjada)</li>
<li>শুয়োরের বাচ্চা (Shuyor er bachcha)</li>
<li>কুত্তার বাচ্চা (Kuttar bachcha)</li>
<li>বাঁদর (Bandor)</li>
<li>গুদমারা (Gudmara)</li>
<li>চোদন (Chodon)</li>
<li>মাগি চোদা (Magi choda)</li>
<li>খানকি মাগি (Khanki magi)</li>
<li>শালার পুত (Shalar put)</li>
<li>লুডা চোসা (Luda chosa)</li>
<li>গুদের ভিতরে (Guder bhitore)</li>
<li>মাগীর ভাই (Magir bhai)</li>
<li>বেশ্যা মাগি (Beshya magi)</li>
<li>চোদার পুত (Chodar put)</li>
<li>হারামি (Harami)</li>
<li>শুয়োর (Shuyor)</li>
<li>কুত্তা (Kutta)</li>
<li>মাগি খানকি (Magi khanki)</li>
<li>ল্যাওড়ার বাচ্চা (Lawrar bachcha)</li>
<li>গুদ চোদা (Gud choda)</li>
</ul>`)
})
app.get('/gali',(req,res)=>{
    res.send(`<ul>
<li>Madarchod</li>
<li>Behenchod</li>
<li>Bhosdike</li>
<li>Chutiya</li>
<li>Gandu</li>
<li>Harami</li>
<li>Randi</li>
<li>Lavde</li>
<li>Teri maa ki chut</li>
<li>Bhen ke lode</li>
<li>Sala haramzada</li>
<li>Kamina</li>
<li>Bakchod</li>
<li>Loda</li>
<li>Bhosdiwala</li>
<li>Suar ki aulad</li>
<li>Kutte ki tarah</li>
<li>Chutmarani</li>
<li>Gaand mara</li>
<li>Teri behen ki chut</li>
</ul>`);
})
app.get('/twitter',(req,res)=>{
    res.send('<h1>pratap0_78</h1>');
})
app.get('/name',(req,res)=>{
    res.send('<h1>Pratap Patra</h1>');
})
app.get('/story',(req,res)=>{
    res.send(`<ul>
<li>একদিন এক ছোট্ট গ্রামে এক দরিদ্র কৃষক থাকত।</li>
<li>তার নাম ছিল হরিপদ।</li>
<li>তার একমাত্র সম্পত্তি ছিল একটা পুরনো গরু।</li>
<li>একদিন গরুটা হঠাৎ অসুস্থ হয়ে পড়ল।</li>
<li>হরিপদ খুব চিন্তিত হয়ে গেল।</li>
<li>সে গ্রামের ওঝার কাছে গেল সাহায্য চাইতে।</li>
<li>ওঝা বলল, “এই গাছের পাতা এনে রস খাওয়াও।”</li>
<li>হরিপদ গভীর জঙ্গলে গেল পাতা খুঁজতে।</li>
<li>সেখানে সে একটা জাদুকরী পাখি দেখতে পেল।</li>
<li>পাখিটা বলল, “আমাকে খাঁচা থেকে মুক্ত করলে আমি তোমার গরুকে সুস্থ করে দেব।”</li>
<li>হরিপদ পাখিটাকে মুক্ত করে দিল।</li>
<li>পাখিটা উড়ে গিয়ে গরুর মাথায় বসল।</li>
<li>চোখের পলকে গরুটা সুস্থ হয়ে উঠল।</li>
<li>হরিপদ খুশিতে বাড়ি ফিরে গেল।</li>
<li>সেদিন থেকে সে আর কখনো গরিব থাকল না।</li>
<li>কারণ পাখিটা তাকে একটা সোনার ডিম উপহার দিয়েছিল।</li>
<li>প্রতিদিন একটা করে সোনার ডিম পড়ত।</li>
<li>হরিপদ ধনী হয়ে গেল।</li>
<li>কিন্তু সে কখনোই লোভী হল না।</li>
<li>সে গ্রামের গরিবদের সাহায্য করতে লাগল।</li>
</ul>`);
})

app.listen(port,"0.0.0.0", () => {
  console.log(`Example app listening on port ${port}`)
})