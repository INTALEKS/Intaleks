import { Request, Response } from "express";
import Joi from "joi";
import { Prisma } from "@prisma/client";
import { prisma } from "../config/db";

const stringMap = Joi.object().pattern(/^[A-Za-z0-9 _.-]{1,64}$/, Joi.string().max(80)).unknown(false);
const questionnaireScores = Joi.object({
  ownerDependence: Joi.number().integer().min(0).max(5).required(),
  recurringRevenue: Joi.number().integer().min(0).max(5).required(),
  customerConcentration: Joi.number().integer().min(0).max(5).required(),
  managementDepth: Joi.number().integer().min(0).max(5).required(),
  growthRate: Joi.number().integer().min(0).max(5).required(),
  competitiveAdvantage: Joi.number().integer().min(0).max(5).required(),
  revenueDiversification: Joi.number().integer().min(0).max(5).required(),
  systemsScalability: Joi.number().integer().min(0).max(5).required(),
  marginStability: Joi.number().integer().min(0).max(5).required(),
  externalRisk: Joi.number().integer().min(0).max(5).required(),
}).unknown(false);

const calculatorDraftSchema = Joi.object({
  companyName: Joi.string().max(200).allow("").optional(),
  acn: Joi.string().max(16).allow("").optional(),
  abn: Joi.string().max(16).allow("").optional(),
  startedYear: Joi.string().max(8).allow("").optional(),
  employees: Joi.string().max(16).allow("").optional(),
  stage: Joi.string().max(64).allow("").optional(),
  country: Joi.string().max(80).allow("").optional(),
  industry: Joi.string().max(100).allow("").optional(),
  valuationReason: Joi.string().max(120).allow("").optional(),
  customMultiple: Joi.string().max(24).allow("").optional(),
  questionnaireScores: questionnaireScores.optional(),
  calculatedMultiple: Joi.number().min(0).max(10000).optional(),
  multipleCategory: Joi.string().max(100).optional(),
  totalScore: Joi.number().min(0).max(100).optional(),
  useQuestionnaireMultiple: Joi.boolean().optional(),
  selectedYears: Joi.array().max(4).items(Joi.object({
    type: Joi.string().max(32).required(),
    daysInPeriod: Joi.number().integer().min(1).max(366).required(),
    periodDate: Joi.string().isoDate().required(),
  }).unknown(false)).optional(),
  financialData: Joi.object().pattern(/^[A-Za-z0-9 _.-]{1,64}$/, stringMap).unknown(false).optional(),
  superRate: Joi.number().min(0).max(1).optional(),
  ownerSalaryData: Joi.object().pattern(/^[A-Za-z0-9 _.-]{1,64}$/, Joi.object({
    paidSalary: Joi.string().max(80).allow("").optional(),
    marketSalary: Joi.string().max(80).allow("").optional(),
  }).unknown(false)).unknown(false).optional(),
  addbacks: Joi.array().max(30).items(Joi.object({
    id: Joi.string().max(40).required(),
    reason: Joi.string().max(200).allow("").required(),
    customReason: Joi.string().max(200).allow("").optional(),
    values: stringMap.required(),
  }).unknown(false)).optional(),
  assets: stringMap.optional(),
  liabilities: stringMap.optional(),
  totalDebt: Joi.string().max(80).allow("").optional(),
  cashEquivalents: Joi.string().max(80).allow("").optional(),
  openSections: Joi.object().pattern(/^[1-5]$/, Joi.boolean()).unknown(false).optional(),
}).unknown(false);

const MAX_DRAFT_BYTES = 128 * 1024;

export async function getCalculatorDraft(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const draft = await prisma.calculatorDraft.findUnique({
    where: { userId },
    select: { data: true, updatedAt: true },
  });
  res.json({ draft: draft ? { data: draft.data, updatedAt: draft.updatedAt } : null });
}

export async function saveCalculatorDraft(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  let payloadSize: number;
  try {
    payloadSize = Buffer.byteLength(JSON.stringify(req.body?.data ?? null), "utf8");
  } catch {
    res.status(400).json({ message: "Draft data is invalid" });
    return;
  }
  if (payloadSize > MAX_DRAFT_BYTES) {
    res.status(413).json({ message: "Draft is too large to save" });
    return;
  }

  const { error, value } = Joi.object({ data: calculatorDraftSchema.required() }).unknown(false)
    .validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) {
    res.status(400).json({ message: "Draft contains invalid calculator inputs" });
    return;
  }

  const draft = await prisma.calculatorDraft.upsert({
    where: { userId },
    create: { userId, data: value.data as Prisma.InputJsonValue },
    update: { data: value.data as Prisma.InputJsonValue },
    select: { updatedAt: true },
  });
  res.json({ success: true, updatedAt: draft.updatedAt });
}

export async function deleteCalculatorDraft(req: Request, res: Response): Promise<void> {
  const userId = req.user?.id;
  if (!userId) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  await prisma.calculatorDraft.deleteMany({ where: { userId } });
  res.json({ success: true });
}
