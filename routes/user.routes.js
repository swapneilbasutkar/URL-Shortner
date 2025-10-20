import express from "express";
import { hashedPasswordWithSalt } from "../utils/hash.js";
import {
  signUpPostRequestBodySchema,
  loginPostRequestBodySchema,
} from "../validation/request.validation.js";
import { getUserByEmail, createUser } from "../services/user.service.js";
import { createUserToken } from "../utils/token.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  const validationResult = await signUpPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResult.error) {
    return res.status(400).json({ error: validationResult.error });
  }

  const { firstName, lastName, email, password } = validationResult.data;

  const existingUser = await getUserByEmail(email);

  if (existingUser) {
    return res
      .status(404)
      .json({ error: `User with email: ${email} already exists!` });
  }

  // Hash the password (as the user gives the plain password)
  const { salt, hashedPassword } = hashedPasswordWithSalt(password);

  const user = await createUser(
    firstName,
    lastName,
    email,
    hashedPassword,
    salt
  );

  return res.status(201).json({ status: "success", user: user.id });
});

router.post("/login", async (req, res) => {
  const validationResult = await loginPostRequestBodySchema.safeParseAsync(
    req.body
  );

  if (validationResult.error) {
    return res.json(400).json({ error: validationResult.error });
  }

  const { email, password } = validationResult.data;

  const user = await getUserByEmail(email);

  if (!user) {
    return res
      .json(400)
      .json({ error: `User with email: ${email} does not exists` });
  }

  const { salt, hashedPassword } = hashedPasswordWithSalt(password, user.salt);

  if (user.password !== hashedPassword) {
    res.json(400).json({ error: `Invalid password` });
  }

  const token = createUserToken({ id: user.id });

  return res.json({ token });
});

export default router;
