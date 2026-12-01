import winston from 'winston';
import { env } from './env.config.js';

const {
    combine,
    timestamp,
    printf,
    errors,
    colorize
} = winston.format;

const levels = {
    fatal: 0,
    error: 1,
    warning: 2,
    info: 3,
    http: 4,
    debug: 5
};

const colors = {
    fatal: 'red bold',
    error: 'red',
    warning: 'yellow',
    info: 'green',
    http: 'magenta',
    debug: 'blue'
};

winston.addColors(colors);

const logFormat = printf(({
    level,
    message,
    timestamp,
    stack
}) => {

    const content = stack || message;

    return `${timestamp} [${level}] ${content}`;
});

const fileFormat = combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    logFormat
);

const errorFileTransport = new winston.transports.File({
    level: 'error',
    dirname: 'logs',
    filename: 'error.log',
    format: fileFormat
});

const combinedFileTransport = new winston.transports.File({
    level: env.LOG_LEVEL,
    dirname: 'logs',
    filename: 'combined.log',
    format: fileFormat
});

const transports = [errorFileTransport, combinedFileTransport];

if (env.IS_DEVELOPMENT) {

    transports.push(
        new winston.transports.Console({
            level: env.LOG_LEVEL,
            format: combine(
                colorize(),
                timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                errors({ stack: true }),
                logFormat
            )
        })
    );
}

export const logger = winston.createLogger({
    levels,
    level: env.LOG_LEVEL,
    transports
});