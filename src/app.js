import express from "express";
import cors from "cors";
import usersRouter from "./routes/users.router.js";
import storesRouter from "./routes/stores.router.js";
import ordersRouter from "./routes/orders.router.js";
import deliveryRouter from './routes/delivery.router.js';
import productRouter from './routes/product.router.js';
import mockRouter from './routes/mock.router.js';
import loggerRouter from './routes/logger.router.js';

import { notFoundHandler } from "./middlewares/notFound.middleware.js";
import { errorHandler } from './middlewares/errorHandler.middleware.js';
import { requestLogger } from './middlewares/requestLogger.middleware.js';

import docsRouter from './routes/docks.router.js';
import healthRouter from './routes/health.router.js';

import { env } from './config/env.config.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/', (req, res) => {
  res.json({
    status: "success",
    message: "ShipNow API"
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: "success",
    message: "API funcionando"
  });
});

app.use('/api/users', usersRouter);
app.use('/api/stores', storesRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/products', productRouter);
app.use('/api/deliveries', deliveryRouter);

app.use('/api/health', healthRouter);
app.use('/api/docs', docsRouter);

if (!env.IS_PRODUCTION) {
  app.use('/api/mocks', mockRouter);
  app.use('/api/logger-test', loggerRouter);
}

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
