import PlanModel from "./plain.schema";

class PlanService {
  static async create(payload: any) {
    return PlanModel.create(payload);
  }

  static async list() {
    return PlanModel.find({ isActive: true }).lean();
  }

  static async getById(id: string) {
    return PlanModel.findById(id);
  }

  static async incrementRaised(planId: string, amountCents: number) {
    const plan = await PlanModel.findById(planId);
    if (!plan) throw new Error("Plan not found");
    plan.raisedCents += amountCents;
    if (plan.goalCents > 0 && plan.raisedCents >= plan.goalCents) {
      plan.isActive = false; // auto-close
    }
    await plan.save();
    return plan;
  }
}

export default PlanService;
