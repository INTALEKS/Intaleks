import { Router } from "express";
import { authenticateToken, requireActiveSubscription, requireEmailVerified } from "../middleware/authMiddleware";
import { calculateValuation } from "../controllers/calculator.controller";
import { rateLimitCalculation, rateLimitDraftSave } from "../middleware/rateLimiter";
import { deleteCalculatorDraft, getCalculatorDraft, saveCalculatorDraft } from "../controllers/calculatorDraft.controller";

const router = Router();

// Calculate valuation - requires authentication and active subscription
router.post("/calculate", authenticateToken, requireActiveSubscription, rateLimitCalculation, calculateValuation);

// Draft data is private to the authenticated, email-verified account and is
// available only while that account has a current paid valuation entitlement.
router.get("/draft", authenticateToken, requireEmailVerified, requireActiveSubscription, getCalculatorDraft);
router.put("/draft", authenticateToken, requireEmailVerified, requireActiveSubscription, rateLimitDraftSave, saveCalculatorDraft);
// Users can erase their own saved draft even after paid access expires.
router.delete("/draft", authenticateToken, requireEmailVerified, deleteCalculatorDraft);

export default router;
