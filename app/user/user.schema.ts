import mongoose from "mongoose";

const PaymentAccountSchema = new mongoose.Schema({
  type: { type: String, enum: ["CARD", "BANK"], default: "CARD" },
  provider: String,
  masked: String,
  metadata: mongoose.Schema.Types.Mixed, // do not store full PAN - token only
  isDefault: { type: Boolean, default: true }
}, { _id: true });

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  is2FAEnabled: { type: Boolean, default: false },
  paymentAccounts: [PaymentAccountSchema]
}, { timestamps: true });

const UserModel = mongoose.model("User", UserSchema);
export default UserModel;
