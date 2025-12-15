import express from "express";
import { handleStripeWebhook } from "./stripe.controller";

const router = express.Router();

// IMPORTANT: raw body required
router.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }),
  handleStripeWebhook
);

export default router;
