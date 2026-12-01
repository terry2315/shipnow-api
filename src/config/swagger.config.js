import swaggerJsdoc from 'swagger-jsdoc';
import { env } from './env.config.js';

const publicSwaggerFiles = [
    './src/docs/components.swagger.js',
    './src/docs/users.swagger.js',
    './src/docs/order/orders.swagger.js',
    './src/docs/uploads.swagger.js',
    './src/docs/deliveries.swagger.js',
    './src/docs/health.swagger.js'
];

const internalSwaggerFiles = [
    './src/docs/mocks.swagger.js',
    './src/docs/logger.swagger.js'
];

const swaggerFiles = env.IS_PRODUCTION
    ? publicSwaggerFiles
    : [...publicSwaggerFiles, ...internalSwaggerFiles];

const swaggerOptions = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'ShipNow API',
            version: '1.0.0',
            description: 'API REST profesional para la gestión de usuarios, tiendas, pedidos, entregas, tracking, archivos, errores y monitoreo de ShipNow.'
        },
        servers: [
            {
                url: `http://localhost:${env.PORT}`,
                description: `${env.NODE_ENV} server`
            }
        ],
        tags: [
            { name: 'Users', description: 'Gestión de usuarios' },
            { name: 'Orders', description: 'Gestión de pedidos' },
            { name: 'Deliveries', description: 'Gestión de entregas y tracking' },
            { name: 'Uploads', description: 'Carga de documentos y comprobantes' },
            { name: 'Health', description: 'Estado y disponibilidad de la API' },
            { name: 'Mocks', description: 'Generación de datos de prueba' },
            { name: 'Logger', description: 'Pruebas del sistema de logging' }
        ]
    },

    apis: swaggerFiles
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);