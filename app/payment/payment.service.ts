import PaymentLogModel from "./payment.schema";
import { logger } from "../common/helper/logger.helper";
import UserModel from "../user/user.schema";
import { stripe } from "../config/stripe.config";

class PaymentService {

    static async createStripeCustomer(userId: string) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");

    if (user.stripeCustomerId) {
      // Customer already exists
      return user.stripeCustomerId;
    }

    const customer = await stripe.customers.create({
      name: user.name,
      email: user.email
    });

    user.stripeCustomerId = customer.id;
    await user.save();

    return customer.id;
  }
  // ================================
  // Charge user via Stripe (for saved PaymentMethod)
  // ================================
  static async chargeAccount(
    userId: string,
    paymentAccountId: string,
    amountCents: number,
    currency = "usd"
  ) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");

    const account =
      user.paymentAccounts.id(paymentAccountId) ||
      user.paymentAccounts.find(a => a.isDefault);

    if (!account || !account.stripePaymentMethodId) {
      throw new Error("PaymentMethod not attached. Use Checkout for first-time payment.");
    }

    if (!user.stripeCustomerId) {
      await PaymentService.createStripeCustomer(user._id.toString());
    }

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: amountCents,
        currency,
        customer: user.stripeCustomerId,
        payment_method: account.stripePaymentMethodId,
        off_session: true,
        confirm: true
      });

      const success = paymentIntent.status === "succeeded";

      await PaymentLogModel.create({
        user: user._id,
        amountCents,
        success,
        providerResponse: paymentIntent,
        chargedAt: new Date()
      });

      return { success, message: success ? "charged" : "failed", providerResponse: paymentIntent };
    } catch (err: any) {
      logger.error("Stripe Charge Error", err);
      await PaymentLogModel.create({
        user: user._id,
        amountCents,
        success: false,
        providerResponse: err,
        chargedAt: new Date()
      });

      return { success: false, message: err.message, providerResponse: err };
    }
  }

  // ================================
  // Next Charge Date
  // ================================
  static calculateNextChargeDate(interval: string, fromDate: Date) {
    const d = new Date(fromDate);
    switch (interval) {
      case "MONTH": d.setMonth(d.getMonth() + 1); break;
      case "QUARTER": d.setMonth(d.getMonth() + 3); break;
      case "HALF_YEAR": d.setMonth(d.getMonth() + 6); break;
      case "YEAR": d.setFullYear(d.getFullYear() + 1); break;
      default: d.setMonth(d.getMonth() + 1);
    }
    return d;
  }

  // ================================
  // Create Checkout Session (first-time payment)
  // ================================
  static async createCheckoutSession(userId: string, planId: string, amountCents: number) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");
     if (!user.stripeCustomerId) {
      await PaymentService.createStripeCustomer(user._id.toString());
    }
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: user.stripeCustomerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `Donation - ${planId}` },
            unit_amount: amountCents
          },
          quantity: 1
        }
      ],
      success_url: `${process.env.FRONTEND_URL}donation-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}donation-cancel`,
      metadata: { planId, userId }
    });

    console.log("session : ", session)

    return session;
  }
}

export default PaymentService;
