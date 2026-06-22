import { Router, type IRouter } from "express";
import { db, inspectionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateInspectionBody,
  ListInspectionsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/inspections", async (req, res): Promise<void> => {
  const parsed = ListInspectionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { cityId, limit } = parsed.data;

  const query = db.select().from(inspectionsTable).orderBy(desc(inspectionsTable.createdAt));
  const rows = await query.limit(limit ?? 50);

  const filtered = cityId ? rows.filter((r) => r.cityId === cityId) : rows;

  res.json(
    filtered.map((r) => ({
      ...r,
      actionTaken: r.actionTaken ?? null,
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

router.post("/inspections", async (req, res): Promise<void> => {
  const parsed = CreateInspectionBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid inspection body");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [inserted] = await db
    .insert(inspectionsTable)
    .values({
      wardId: parsed.data.wardId,
      cityId: parsed.data.cityId,
      siteName: parsed.data.siteName,
      sourceType: parsed.data.sourceType,
      findings: parsed.data.findings,
      severity: parsed.data.severity,
      officerName: parsed.data.officerName,
      actionTaken: parsed.data.actionTaken ?? null,
    })
    .returning();

  res.status(201).json({
    ...inserted,
    actionTaken: inserted.actionTaken ?? null,
    createdAt: inserted.createdAt.toISOString(),
  });
});

export default router;
