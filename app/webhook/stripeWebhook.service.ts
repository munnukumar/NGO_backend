import Stripe from "stripe";
import DonationModel from "../donation/donation.schema";
import PlanService from "../plan/plain.service";

class StripeWebhookService {
  static async processEvent(event: Stripe.Event) {
    switch (event.type) {
      case "checkout.session.completed":
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.payment_status !== "paid") return;

        const userId = session.metadata?.userId;
        const planId = session.metadata?.planId;

        if (!userId || !planId) {
          console.error("Missing metadata in Stripe session");
          return;
        }

        // Prevent duplicate donations
        const exists = await DonationModel.findOne({
          stripeSessionId: session.id,
        });
        if (exists) return;

        const plan = await PlanService.getById(planId);
        if (!plan) return;

        // Create donation record
        await DonationModel.create({
          user: userId,
          plan: planId,
          amountCents: session.amount_total!,
          stripeSessionId: session.id,
          lastChargedAt: new Date(),
        });

        // Update plan raised amount
        plan.raisedCents += session.amount_total!;
        if (plan.goalCents > 0 && plan.raisedCents >= plan.goalCents) {
          plan.isActive = false;
        }
        await plan.save();

        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }
}

export default StripeWebhookService;
