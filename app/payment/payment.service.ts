import PaymentLogModel from "./payment.schema";
import { logger } from "../common/helper/logger.helper";
// import PlanModel from "../plan/plan.schema";
import DonationModel from "../donation/donation.schema";
import { Document } from "mongoose";

class PaymentService {
  static async chargeAccount(user: any, account: any, amountCents: number) {
    // Simulate charging. In prod call Razorpay/Stripe with token in account.metadata
    logger.info(`Charging ${user.email} (${amountCents/100}) using ${account.provider || 'sim'} `);
    // simulate success
    const success = true;
    const providerResponse = { simulated: true };
    await PaymentLogModel.create({
      user: user._id,
      amountCents,
      success,
      providerResponse
    });
    return { success, message: success ? "charged" : "failed", providerResponse };
  }

  static calculateNextChargeDate(interval: string, fromDate: Date) {
    const d = new Date(fromDate);
    switch (interval) {
      case "MONTH":
        d.setMonth(d.getMonth() + 1);
        break;
      case "QUARTER":
        d.setMonth(d.getMonth() + 3);
        break;
      case "HALF_YEAR":
        d.setMonth(d.getMonth() + 6);
        break;
      case "YEAR":
        d.setFullYear(d.getFullYear() + 1);
        break;
      default:
        d.setMonth(d.getMonth() + 1);
    }
    return d;
  }

  // charged by cron: process one donation
  static async processDonationCharge(donation: Document & any) {
    try {
      const user = await (await donation.populate("user")).user;
      const plan = await (await donation.populate("plan")).plan;
      const account = user.paymentAccounts.id(donation.paymentAccount);
      const response = await this.chargeAccount(user, account, donation.amountCents);
      if (response.success) {
        donation.lastChargedAt = new Date();
        donation.nextChargeAt = this.calculateNextChargeDate(plan.interval, donation.lastChargedAt);
        donation.status = "ACTIVE";
        await donation.save();
        // update plan raised
        plan.raisedCents += donation.amountCents;
        if (plan.goalCents > 0 && plan.raisedCents >= plan.goalCents) {
          plan.isActive = false;
        }
        await plan.save();
      } else {
        donation.status = "FAILED";
        await donation.save();
      }
      return response;
    } catch (error) {
      logger.error("processDonationCharge error", error);
      return { success: false, error: (error as Error).message};
    }
  }
}

export default PaymentService;
