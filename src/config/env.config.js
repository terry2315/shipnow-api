import dotenv from 'dotenv';

const currentEnvironment = process.env.NODE_ENV || 'development';

const ENV_FILES = Object.freeze({
    development: '.env',
    test: '.env.test'
});

if (currentEnvironment !== 'production') {
    dotenv.config({
        path: ENV_FILES[currentEnvironment] || '.env'
    });
}

const ALLOWED_ENVIRONMENTS = Object.freeze([
    'development',
    'test',
    'production'
]);

const ALLOWED_LOG_LEVELS = Object.freeze([
    'fatal',
    'error',
    'warning',
    'info',
    'http',
    'debug'
]);

const validateEnvironment = () => {
    const {
        NODE_ENV,
        PORT,
        MONGODB_URI,
        LOG_LEVEL
    } = process.env;

    if (!NODE_ENV) {
        throw new Error('[ENV] NODE_ENV es una variable obligatoria');
    }

    if (!ALLOWED_ENVIRONMENTS.includes(NODE_ENV)) {
        throw new Error(`[ENV] NODE_ENV inválido. Valores permitidos: ${ALLOWED_ENVIRONMENTS.join(', ')}`);
    }

    if (!PORT) {
        throw new Error('[ENV] PORT es una variable obligatoria');
    }

    const parsedPort = Number(PORT);

    if (
        !Number.isInteger(parsedPort) ||
        parsedPort < 1 ||
        parsedPort > 65535
    ) {
        throw new Error('[ENV] PORT debe ser un número entero entre 1 y 65535');
    }

    if (!MONGODB_URI) {
        throw new Error('[ENV] MONGODB_URI es una variable obligatoria');
    }

    if (
        LOG_LEVEL &&
        !ALLOWED_LOG_LEVELS.includes(LOG_LEVEL)
    ) {
        throw new Error(`[ENV] LOG_LEVEL inválido. Valores permitidos: ${ALLOWED_LOG_LEVELS.join(', ')}`);
    }
};

validateEnvironment();

export const env = Object.freeze({
    NODE_ENV: process.env.NODE_ENV,
    PORT: Number(process.env.PORT),
    MONGODB_URI: process.env.MONGODB_URI,
    LOG_LEVEL: process.env.LOG_LEVEL ||
        (
            process.env.NODE_ENV === 'production'
                ? 'info'
                : 'debug'
        ),
    IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
    IS_TEST: process.env.NODE_ENV === 'test',
    IS_PRODUCTION: process.env.NODE_ENV === 'production'
});