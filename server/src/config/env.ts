import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(currentDir, '../..');

export const env = {
  port: Number(process.env.PORT ?? 3001),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-simulator-secret-change-in-prod',
  dbPath: process.env.DB_PATH ?? path.join(serverRoot, 'data', 'simulator.db'),
};
