require('dotenv').config();

const { loadEnv } = require('./config/env');
loadEnv();

const { createApp } = require('./app');
const { logger } = require('./config/logger');
const { prisma } = require('./utils/prisma');

const app = createApp();
const port = process.env.PORT || 3000;

async function main() {
  await prisma.$connect();
  logger.info(`Database connected`);

  app.listen(port, () => {
    logger.info(`Server listening on port ${port}`);
  });
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});
