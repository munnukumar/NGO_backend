import { Router } from "express";
import * as AnalyticsController from "./analytics.controller";

const router = Router();

router.get("/public", AnalyticsController.publicAnalytics);

export default router;
