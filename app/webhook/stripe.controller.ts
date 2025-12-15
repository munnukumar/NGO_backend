import { Request, Response } from "express";
import Stripe from "stripe";
import { stripe } from "../config/stripe.config";
import StripeWebhookService from "./stripeWebhook.service";

export const handleStripeWebhook = async (req: Request, res: Response) => {
  const sig = req.headers["stripe-signature"] as string;
  let event: Stripe.Event;

  try {
    console.log("body : ", req.body)
    console.log("sig : ",  sig) 
    console.log("secret :",process.env.STRIPE_WEBHOOK_SECRET! )
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );


  } catch (err: any) {
    console.error("Webhook signature failed:", err.message);
    return res.status(400).send("Webhook Error");
  }

  try {
    await StripeWebhookService.processEvent(event);
  } catch (err) {
    console.error("Webhook processing error:", err);
  }

  res.json({ received: true });
};
