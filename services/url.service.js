import db from "../db/index.js";
import { urlsTable } from "../models/index.js";
import { eq, and } from "drizzle-orm";

export async function createUrls(shortCode, url, userId) {
  const [result] = await db
    .insert(urlsTable)
    .values({ shortCode, targetURL: url, userId })
    .returning({
      id: urlsTable.id,
      shortCode: urlsTable.shortCode,
      targetUrl: urlsTable.targetURL,
    });
  return result;
}

export async function getTargetURL(code) {
  const [result] = await db
    .select({ targetURL: urlsTable.targetURL })
    .from(urlsTable)
    .where(eq(urlsTable.shortCode, code));
  return result;
}

export async function getCodes(id) {
  const codes = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.userId, id));
  return codes;
}

export async function deleteCodeById(paramId, userId) {
  await db
    .delete(urlsTable)
    .where(and(eq(urlsTable.id, paramId), eq(urlsTable.userId, userId)));
}
