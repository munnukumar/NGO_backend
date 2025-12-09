// app/user/user.service.ts

import UserModel from "./user.schema";
import { IPaymentAccount, IUser } from "./user.dto";
import { ProjectionFields } from "mongoose";
import bcrypt from "bcryptjs";

// -----------------------------------------------------
// Fetch User By ID
// -----------------------------------------------------
export const findUserById = async (id: string) => {
  return UserModel.findById(id).select("-password");
};

// -----------------------------------------------------
// Add Payment Account
// -----------------------------------------------------
export const addPaymentAccount = async (
  userId: string,
  account: IPaymentAccount
) => {
  const user = await UserModel.findById(userId);
  if (!user) throw new Error("User not found");

  // If new account is default → reset all others
  if (account.isDefault) {
    user.paymentAccounts.forEach((a) => {
      (a as any).isDefault = false;
    });
  }

  user.paymentAccounts.push(account);

  await user.save();
  return user.paymentAccounts;
};

// -----------------------------------------------------
// Get User by Email (with projection)
// -----------------------------------------------------
export const getUserByEmail = async (
  email: string,
     projection: ProjectionFields<IUser> = {}
) => {
  return await UserModel.findOne({ email }, projection).lean();
};


// -----------------------------------------------------
// Update Logged-In User (Self Update)
// -----------------------------------------------------
export const updateUser = async (id: string, data: Partial<IUser>) => {
  // If password exists → hash manually (pre-save does NOT run on findByIdAndUpdate)
  if (data.password) {
    const salt = await bcrypt.genSalt(10);
    data.password = await bcrypt.hash(data.password, salt);
  }

  return UserModel.findByIdAndUpdate(id, data, {
    new: true,
    select: "-password -refreshToken",
  });
};

