import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import DonationService from "./donation.service";
import { createResponse } from "../common/helper/response.helper";

// Subscribe to a Plan
export const subscribeToPlan = asyncHandler(async (req: Request, res: Response) => {
  try {
    const planId = req.params.id;
    const donation = await DonationService.subscribe(
      (req as any).user._id,
      planId,
      req.body.paymentAccountId
    );
    res.status(201).send(createResponse(donation, "Subscribed"));
  } catch (err: any) {
    res.status(400).send(createResponse(null, err.message));
  }
});

// List Donations
export const listDonations = asyncHandler(async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const isAdmin = user?.role === "ADMIN";
    const data = await DonationService.listForUser(user._id, isAdmin);
    res.send(createResponse(data));
  } catch (err: any) {
    res.status(400).send(createResponse(null, err.message));
  }
});


export const getDonationsByUserId = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    console.log("Fetching donations for user:", user._id);
    const donations = await DonationService.getDonationsByUserId(user._id); // true = admin mode
    res.status(200).send(createResponse(donations));
  } catch (err: any) {
    res.status(400).send(createResponse(null, err.message));
  }
});