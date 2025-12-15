import { Router } from "express";
import authRoutes from "./auth/auth.route";
import userRoutes from "./user/user.route";
import planRoutes from "./plan/plain.route";
import donationRoutes from "./donation/donation.route";
import analyticsRoutes from "./analytics/analytics.route";
import paymentRoutes from "./payment/payment.route"
import webhookRoutes from "./webhook/stripe.route"

const router = Router();

router.get("/ping", (_, res) => res.json({ ok: true, ts: Date.now() }));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/plans", planRoutes);
router.use("/webhook", webhookRoutes)

router.use("/donations", donationRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/payments", paymentRoutes)
router.use("/webhook", webhookRoutes)


export default router;
