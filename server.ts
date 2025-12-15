import express from "express";
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import passport from "passport";
import { initPassport } from "./app/common/services/passport-jwt.service";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import routes from "./app/routes";
import  errorHandler  from "./app/common/middleware/error-handler.middleware";
import  { logger } from "./app/common/helper/logger.helper";
import cron from "node-cron";
import { runRecurringBillingCron } from "./app/cron/recurring-billing.cron";
import { connectDB } from "./app/common/services/database.service";
import { redisClient } from "./app/common/services/redis.service";
import webhookRoute from "./app/webhook/stripe.route"


const PORT = process.env.PORT || 4000;

const app = express();
initPassport();
app.use(passport.initialize());
app.use(helmet());
app.use(cors({
  origin: 'http://localhost:5173', // frontend origin
  credentials: true,               // allow cookies
}));


app.use("/api/webhook", webhookRoute);


app.use(express.json());
app.use(morgan("combined"));
const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  max: Number(process.env.RATE_LIMIT_MAX || 100)
});
app.use(limiter);

app.use("/api", routes);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();
    if (redisClient.status !== "ready") {
      console.log("Waiting for Redis...");
      await new Promise((resolve) => {
        redisClient.once("ready", resolve);
      });
    }
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    runRecurringBillingCron();
  } catch (err) {
    console.error("Failed to start server:", err);
  }
};

startServer();
