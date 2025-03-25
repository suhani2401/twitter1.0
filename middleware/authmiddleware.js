const jwt = require('jsonwebtoken');
require('dotenv').config();

function verifyToken(req, res, next) {
    const token = req.headers.auth;
    console.log('email token',token);
    
    try{
        jwt.verify(token,process.env.JWT_SECRET_KEY);
        next();
    }catch(error){
        console.log(error);
    }
}

module.exports = { verifyToken };