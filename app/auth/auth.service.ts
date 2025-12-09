import UserModel from "../user/user.schema";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


class AuthService {
static async register(payload: any) {
  const { email, password, name, role } = payload;
  const existing = await UserModel.findOne({ email });
  if (existing) throw new Error("Email already registered");
  const hashed = await bcrypt.hash(password, 10);
  const user = await UserModel.create({ 
    email, 
    password: hashed, 
    name, 
    role: role || "USER" // use payload.role if provided, otherwise default to "USER"
  });
  user.password = undefined as any;
  return user;
}

}

export default AuthService;
