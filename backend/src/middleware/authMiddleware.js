const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

// authentication middleware
const authMiddleware = (req,res,next) =>{
    try{
        // 1. read the cookie 
        const token = req.cookies?.token;

        // 2. check token existance  
        if(!token){
            return res.status(401).json({
                success: false,
                message: `Unauthorized.Please login`
            })
        }

        // 3.verify jwt 
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        // 4.attach user information
        req.user = decoded;

        // 5. continue request
        next();

    }catch(error){
        logger.error(`Authentication failed:`,error.message);

        return res.status(401).json({
            success: false,
            message: `Invalid or expired token,Please login again`
        });
    }
};

module.exports = authMiddleware;