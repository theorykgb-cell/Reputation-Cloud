import { Redis } from "ioredis";
import { log } from "./index";

let redisClient: Redis | null = null;
let isRedisConnected = false;

export function getRedisClient(): Redis | null {
  return redisClient;
}

export function isRedisAvailable(): boolean {
  return isRedisConnected;
}

export async function initRedis(): Promise<Redis | null> {
  const redisUrl = process.env.REDIS_URL;
  
  if (!redisUrl) {
    log("REDIS_URL not configured, Redis disabled", "redis");
    return null;
  }

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });

    redisClient.on("ready", () => {
      log("Connected to Redis", "redis");
      isRedisConnected = true;
    });

    redisClient.on("error", (err) => {
      log(`Redis error: ${err.message}`, "redis");
      isRedisConnected = false;
    });

    redisClient.on("close", () => {
      log("Redis connection closed", "redis");
      isRedisConnected = false;
    });

    await redisClient.connect();
    isRedisConnected = true;
    log("Redis initialized successfully", "redis");
    return redisClient;
  } catch (error: any) {
    log(`Failed to connect to Redis: ${error.message}`, "redis");
    redisClient = null;
    isRedisConnected = false;
    return null;
  }
}

const CACHE_PREFIX = "wikick:cache:";
const DEFAULT_TTL = 300; // 5 minutes

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!redisClient || !isRedisConnected) return null;
  
  try {
    const value = await redisClient.get(CACHE_PREFIX + key);
    if (value) {
      return JSON.parse(value) as T;
    }
    return null;
  } catch (error) {
    return null;
  }
}

export async function cacheSet(key: string, value: any, ttlSeconds: number = DEFAULT_TTL): Promise<void> {
  if (!redisClient || !isRedisConnected) return;
  
  try {
    await redisClient.setex(CACHE_PREFIX + key, ttlSeconds, JSON.stringify(value));
  } catch (error) {
  }
}

export async function cacheDelete(pattern: string): Promise<void> {
  if (!redisClient || !isRedisConnected) return;
  
  try {
    const keys = await redisClient.keys(CACHE_PREFIX + pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  } catch (error) {
  }
}

export async function cacheDeleteByPrefix(prefix: string): Promise<void> {
  await cacheDelete(prefix + "*");
}
