const express= require('express');
const { JsonWebTokenError } = require('jsonwebtoken');
const app=express();
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv').config()
const bcrypt = require('bcrypt');

app.use(express.json())
const users=[]

let refreshTokens = []

app.post('/token', (req, res) => {
  const refreshToken = req.body.token
  if (refreshToken == null) return res.sendStatus(401)
  if (!refreshTokens.includes(refreshToken)) return res.sendStatus(403)
  jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
    if (err) return res.sendStatus(403)
    const accessToken = generateAccessToken({ name: user.name })
    res.json({ accessToken: accessToken })
  })
})

app.delete('/logout', (req, res) => {
  refreshTokens = refreshTokens.filter(token => token !== req.body.token)
  res.sendStatus(204)
})



app.post('/register',async (req,res)=>{
  try{
  const {username,password} = req.body;
  const hashedpassword = await bcrypt.hash(password,10);
  users.push({username,password:hashedpassword});
  console.log(users);
  
  res.status(201).json({message:'User Registered'});
  }catch(err){
    res.status(400).json({message:'Invalid Format'});
  }
})

app.post('/login',async (req,res)=>{


  const username = req.body.username
  const password = req.body.password
  
  
  
  const user = users.find(u=>u.username===username);
 
  
  if(!user) return res.status(401).json({message:"Invalid Crdentials"});

  const validPassword = await bcrypt.compare(password,user.password);
  
  

  if(!validPassword) return res.status(401).json({message:"Invalid Crdentials"});


  const accessToken = generateAccessToken(user)
  const refreshToken = jwt.sign(user,process.env.REFRESH_TOKEN_SECRET);
  res.status(201).json({accessToken:accessToken,refreshToken:refreshToken})

})

function generateAccessToken(user) {
  return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15s' })
}

app.listen(4000)