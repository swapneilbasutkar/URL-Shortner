import jwt from "jsonwebtoken";
import { userTokenSchema } from "../validation/token.validaton.js";

const JWT_SECRET = process.env.JWT_SECRET;

export function createUserToken(payload) {
  const validationResult = userTokenSchema.safeParse(payload);

  if (validationResult.error) throw new Error(validationResult.error.message);
  const payloadValidatedData = validationResult.data;
  return jwt.sign(payloadValidatedData, JWT_SECRET);
}

export function validateUserToken(token) {
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}
