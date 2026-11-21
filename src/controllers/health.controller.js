import { env } from '../config/env.config.js';

export const healthCheckController = async (req, res) => {

    return res.status(200).json({
        status: 'success',
        environment: env.NODE_ENV,
        uptime: Number(
            process.uptime().toFixed(2)
        ),
        timestamp: new Date().toISOString()
    });

};