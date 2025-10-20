import express from "express";
import { shortenPostRequestBodySchema } from "../validation/request.validation.js";
import { nanoid } from "nanoid";
import { ensureAuthenticated } from "../middleware/auth.middleware.js";
import {
  createUrls,
  getTargetURL,
  getCodes,
  deleteCodeById,
} from "../services/url.service.js";

const router = express.Router();

router.post("/shorten", ensureAuthenticated, async (req, res) => {
  const validationResult = shortenPostRequestBodySchema.safeParse(req.body);

  if (validationResult.error)
    return res.status(400).json({ error: validationResult.error });

  const { url, code } = validationResult.data;

  const shortCode = code ?? nanoid(5);

  const result = await createUrls(shortCode, url, req.user.id);

  return res.status(201).json({
    id: result.id,
    shortCode: result.shortCode,
    targetURL: result.targetUrl,
  });
});

router.get("/codes", ensureAuthenticated, async (req, res) => {
  const codes = await getCodes(req.user.id);
  return res.json({ codes });
});

router.delete("/:id", ensureAuthenticated, async (req, res) => {
  const id = req.params.id;

  await deleteCodeById(req.params.id, req.user.id);

  return res.status(200).json({ deleted: true });
});

//path parameter
router.get("/:shortCode", async (req, res) => {
  const code = req.params.shortCode;

  const result = await getTargetURL(code);

  if (!result) {
    return res.status(404).json({ error: "Invalid URL" });
  }

  return res.redirect(result.targetURL);
});

export default router;
