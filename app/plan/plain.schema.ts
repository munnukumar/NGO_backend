import mongoose from "mongoose";

const PlanSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    amountCents: { type: Number, required: true }, // amount in cents
    interval: {
      type: String,
      enum: ["MONTH", "QUARTER", "HALF_YEAR", "YEAR", "ONE_TIME"],
      default: "MONTH"
    },
    goalCents: { type: Number, default: 0 },
    raisedCents: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    autoRenew: { type: Boolean, default: true },  // matches DTO
  },
  { timestamps: true }
);

export default mongoose.model("Plan", PlanSchema);
