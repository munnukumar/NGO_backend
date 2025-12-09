import { Router } from "express";
import authRoutes from "./auth/auth.route";
import userRoutes from "./user/user.route";
import planRoutes from "./plan/plain.route";
import donationRoutes from "./donation/donation.route";
import analyticsRoutes from "./analytics/analytics.route";

const router = Router();

router.get("/ping", (_, res) => res.json({ ok: true, ts: Date.now() }));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/plans", planRoutes);
router.use("/donations", donationRoutes);
router.use("/analytics", analyticsRoutes);

export default router;
