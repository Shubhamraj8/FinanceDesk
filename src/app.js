const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const { env } = require('./config/env');
const { logger } = require('./config/logger');
const apiRoutes = require('./routes');
const { notFound } = require('./middlewares/notFound');
const { errorHandler } = require('./middlewares/errorHandler');
const { buildOpenApiSpec } = require('./config/openapi');

function createApp() {
  const app = express();

  app.use(
    helmet({
      // Swagger UI serves inline scripts/styles; tighten per-route in hardened deployments.
      contentSecurityPolicy: false,
    }),
  );
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
      credentials: true,
    }),
  );

  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(globalLimiter);

  app.use(
    morgan('combined', {
      stream: { write: (msg) => logger.info(msg.trimEnd()) },
    }),
  );

  app.use(express.json({ limit: '1mb' }));

  const openApiSpec = buildOpenApiSpec();
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  app.get('/health', (req, res) => {
    res.json({ success: true, data: { status: 'ok' } });
  });

  app.use('/api', apiRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
