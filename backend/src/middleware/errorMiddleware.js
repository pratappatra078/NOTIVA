

const errorMiddleware = (err,req,res,next) =>{
    // set default status code
    const statusCode = err.statusCode || 500;

    // send error response
    return res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error "
    });
}

module.exports = errorMiddleware;