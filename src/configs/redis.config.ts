import { createClient } from "redis";
import { env } from "./env.config";
import { de } from "zod/v4/locales";

const redisClient = createClient({
  url: env.REDIS_URL,
});

redisClient.on("error", (err) => {
  console.log("Redis cannot connect to server", err);
});
export const connectRedis = async () => {
  await redisClient.connect();
  console.log("Redis connected successfully");
}

export default redisClient;