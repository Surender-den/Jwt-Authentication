const express= require('express');
const { JsonWebTokenError } = require('jsonwebtoken');
const app=express();
const jwt = require('jsonwebtoken')
const dotenv = require('dotenv').config()
const bcrypt = require('bcrypt');

app.use(express.json())

const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET
const posts =[
{
  username:"srikanth",
  title:"post 1"
},
{
  username:"kichuna",
  title:"post 2"
}
]
app.get('/posts', authenticateToken,(req,res)=>{
  res.json(posts.filter(post=> post.username===req.user.username))
})


function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    // console.log(user);
    
    req.user = user; // attach decoded payload to request
    next();
  });
}

app.listen(3003)