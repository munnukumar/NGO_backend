import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import DonationModel from "../donation/donation.schema";
import PlanModel from "../plan/plain.schema";
import { createResponse } from "../common/helper/response.helper";

// Public Analytics
export const publicAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  // Aggregate total raised amount
  const totalRaisedAgg = await DonationModel.aggregate([
    { $match: { status: "ACTIVE" } },
    { $group: { _id: null, total: { $sum: "$amountCents" } } }
  ]);

  // Get top 5 plans by raised amount
  const topPlans = await PlanModel.find().sort({ raisedCents: -1 }).limit(5).lean();

  const totalRaisedCents = (totalRaisedAgg[0] && totalRaisedAgg[0].total) || 0;

  res.send(createResponse({ totalRaisedCents, topPlans }));
});
