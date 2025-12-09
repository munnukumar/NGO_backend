import DonationModel from "./donation.schema";
import PlanService from "../plan/plain.service";
import PaymentService from "../payment/payment.service";
import UserModel from "../user/user.schema";
import mongoose from "mongoose";

class DonationService {
 static async subscribe(userId: string, planId: string, paymentAccountId?: string) {
  const plan = await PlanService.getById(planId);
  if (!plan || !plan.isActive) throw new Error("Plan not found or inactive");

  const user = await UserModel.findById(userId);
  if (!user) throw new Error("User not found");

  // pick account
  const account =
    user.paymentAccounts.id(paymentAccountId) ||
    user.paymentAccounts.find((a: any) => a.isDefault) ||
    user.paymentAccounts[0];
  if (!account) throw new Error("No payment account");

  // create donation
  const donation = await DonationModel.create({
    user: userId,
    plan: planId,
    amountCents: plan.amountCents,
    nextChargeAt: new Date(), // charge now
    paymentAccount: account?._id
  });

  // immediate charge
  const result = await PaymentService.chargeAccount(user, account, plan.amountCents);
  if (result.success) {
    donation.lastChargedAt = new Date();
    donation.nextChargeAt = PaymentService.calculateNextChargeDate(plan.interval, donation.lastChargedAt);

    // update plan raisedCents
    plan.raisedCents += plan.amountCents;

    // ✅ Auto-close if goal reached or exceeded
    if (plan.goalCents > 0 && plan.raisedCents >= plan.goalCents) {
      plan.isActive = false;
    }

    await plan.save();
    await donation.save();
  } else {
    donation.status = "FAILED";
    await donation.save();
    throw new Error("Initial payment failed: " + result.message);
  }

  return donation;
}


 static async listForUser(userId: string, isAdmin = false) {
    if (isAdmin) {
      // Admin: get all users and their donations
      return DonationModel.aggregate([
        {
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "userInfo",
          },
        },
        { $unwind: "$userInfo" },
        {
          $lookup: {
            from: "plans",
            localField: "plan",
            foreignField: "_id",
            as: "planInfo",
          },
        },
        { $unwind: "$planInfo" },
        {
          $group: {
            _id: "$user",
            name: { $first: "$userInfo.name" },
            email: { $first: "$userInfo.email" },
            totalDonation: { $sum: "$amountCents" },
            donations: {
              $push: {
                plan: "$planInfo.title",
                amount: "$amountCents",
                status: "$status",
              },
            },
          },
        },
        {
          $sort: { totalDonation: -1 }, // optional: sort by total donation
        },
      ]);
    } else {
      // Non-admin: get only this user's donations
      return DonationModel.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        {
          $lookup: {
            from: "plans",
            localField: "plan",
            foreignField: "_id",
            as: "planInfo",
          },
        },
        { $unwind: "$planInfo" },
        {
          $group: {
            _id: "$user",
            totalDonation: { $sum: "$amountCents" },
            donations: {
              $push: {
                plan: "$planInfo.name",
                amount: "$amountCents",
                status: "$status",
              },
            },
          },
        },
      ]);
    }
  }


  static async getDonationsByUserId(userId: string) {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }

    const donations = await DonationModel.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $lookup: {
          from: "plans",
          localField: "plan",
          foreignField: "_id",
          as: "planInfo",
        },
      },
      { $unwind: "$planInfo" },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      {
        $group: {
          _id: "$user",
          name: { $first: "$userInfo.name" },
          email: { $first: "$userInfo.email" },
          totalDonation: { $sum: "$amountCents" },
          donations: {
            $push: {
              plan: "$planInfo.title",
              amount: "$amountCents",
              status: "$status",
            },
          },
        },
      },
    ]);

    return donations[0] || null; // return single user object or null if no donations
  }

}

export default DonationService;
