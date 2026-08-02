"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
const ioredis_1 = require("ioredis");
const logger_1 = require("./logger");
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
exports.redis = new ioredis_1.Redis(redisUrl);
exports.redis.on('error', (err) => {
    logger_1.logger.error(err, 'Redis Client Error');
});
exports.redis.on('connect', () => {
    logger_1.logger.info('Connected to Redis');
});
