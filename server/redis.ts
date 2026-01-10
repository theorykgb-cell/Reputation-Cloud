import { Redis } from "ioredis";

let redisClient: Redis | null = null;
let isRedisConnected = false;

function logRedis(message: string) {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  console.log(`${formattedTime} [redis] ${message}`);
}

export function getRedisClient(): Redis | null {
  return redisClient;
}

export function isRedisAvailable(): boolean {
  return isRedisConnected;
}

export async function initRedis(): Promise<Redis | null> {
  const redisUrl = process.env.REDIS_URL;
  
  if (!redisUrl) {
    logRedis("REDIS_URL not configured, Redis disabled");
    return null;
  }

  try {
    redisClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      retryStrategy: (times) => {
        if (times > 3) return null; // Stop retrying after 3 attempts
        return Math.min(times * 100, 1000);
      },
    });

    return new Promise((resolve) => {
      let resolved = false;
      
      const timeout = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          logRedis("Redis connection timeout - falling back to PostgreSQL");
          isRedisConnected = false;
          redisClient?.disconnect();
          redisClient = null;
          resolve(null);
        }
      }, 5000);

      redisClient!.on("ready", () => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          logRedis("Connected to Redis");
          isRedisConnected = true;
          resolve(redisClient);
        }
      });

      redisClient!.on("error", (err) => {
        logRedis(`Redis error: ${err.message}`);
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          isRedisConnected = false;
          redisClient?.disconnect();
          redisClient = null;
          resolve(null); // Resolve with null to allow fallback
        }
      });

      redisClient!.on("close", () => {
        logRedis("Redis connection closed");
        isRedisConnected = false;
      });
    });
  } catch (error: any) {
    logRedis(`Failed to connect to Redis: ${error.message}`);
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
