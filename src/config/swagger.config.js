import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.config.js';

const publicSwaggerFiles = [
    './src/docs/components.swagger.js',
    './src/docs/users.swagger.js',
    './src/docs/order/orders.swagger.js',
    './src/docs/uploads.swagger.js'
];

const internalSwaggerFiles = [
    './src/docs/mocks.swagger.js',
    './src/docs/logger.swagger.js'
];

const swaggerFiles = env.IS_PRODUCTION
    ? publicSwaggerFiles
    : [
        ...publicSwaggerFiles,
        ...internalSwaggerFiles
    ];

const swaggerOptions = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'ShipNow API',
            version: '1.0.0',
            description:
                'API REST para la gestión de usuarios, tiendas, pedidos, entregas, manejo profesional de errores y monitoreo de ShipNow.'
        },
        servers: [
            {
                url: 'http://localhost:8080',
                description: 'Servidor local'
            }
        ]
    },

    apis: swaggerFiles
};

export const swaggerSpec =
    swaggerJsdoc(swaggerOptions);