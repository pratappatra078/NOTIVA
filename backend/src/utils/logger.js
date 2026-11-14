
const winston = require("winston");
const path = require("path");

const logDir = path.join(__dirname, "../../logs");

const logger = winston.createLogger({
    level: "info",

    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss"
        }),
        winston.format.errors({ stack: true }),
        winston.format.json()
    ),

    transports: [
        // Save all logs
        new winston.transports.File({
            filename: path.join(logDir, "combined.log"),
            level: "info"
        }),

        // Save only error logs
        new winston.transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error"
        }),

        // Display logs in terminal
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

module.exports = logger;
