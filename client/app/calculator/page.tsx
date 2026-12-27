"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { ArrowLeft, Download, Loader2, LogIn, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar, Footer } from "@/components/home";
import { AccordionSection, CountryIndustrySelector, FinancialDataTable, AddbacksTable, OwnersSalaryTable, type OwnerSalaryYearData, StepProgress, CompanyQuestionnaire, ValuationDocumentList, ValuationSummaryCard, FinancialInfoSelector, columnsToYearLabels, type FinancialColumn } from "@/components/calculator";
import { AssetMethod } from "@/components/calculator/methods";
import { CouponRedeemForm } from "@/components/calculator/CouponRedeemForm";
import { calculateAverageAdjustedEBIT, formatCurrency, FinancialYearData } from "@/lib/calculator-utils";
import { downloadValuationPDF, ValuationReportData } from "@/lib/valuation-api";
import { getCurrencyForCalculatorCountry } from "@/lib/currency-utils";
import { useAuthState } from "@/app/hooks/useAuthState";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { ApiClient, type SubscriptionPlan } from "@/app/services/api";
import { ValuationQuestionnaire } from "@/components/calculator/ValuationQuestionnaire";
import { useCalculatePreview } from "@/app/hooks/useQuestionnaire";
import { useValuationMultiples } from "@/app/hooks/useValuationMultiples";
import { useCalculateValuation } from "@/app/hooks/useCalculator";
import { CalculatorDraftAPI } from "@/app/services/calculator";
import { useCreateCheckout } from "@/app/hooks/usePayments";
import type { QuestionnaireScores } from "@/lib/questionnaire-api";
import type { CalculateValuationResponse } from "@/app/services/calculator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";

// LocalStorage key for calculator data persistence
const CALCULATOR_STORAGE_KEY = "intaleks_calculator_data";
const CALCULATOR_TIMESTAMP_KEY = "intaleks_calculator_timestamp";
const CALCULATOR_OWNER_KEY = "intaleks_calculator_owner";
const RETAIL_DOCUMENT_OWNER_KEY = "intaleks_retail_valuation_document_owner";
const CACHE_EXPIRY_MS = 1 * 60 * 60 * 1000; // 1 hour in milliseconds
const VALUATION_PURPOSES = [
  "Purchase of a Business",
  "Sale of a Business",
  "Family Law Proceedings",
  "Shareholder Dispute",
  "Succession Planning",
  "Mergers and Acquisitions",
  "Taxation Purposes",
  "Estate and Probate",
  "Financing or Funding",
  "Strategic Planning",
  "Partner Entry or Exit",
  "Litigation Support",
];

function normalizeValuationPurpose(value?: string): string {
  if (!value) return "";
  if (VALUATION_PURPOSES.includes(value)) return value;
  const legacyPurposes: Record<string, string> = {
    selling: "Sale of a Business",
    buyout: "Shareholder Dispute",
    funding: "Financing or Funding",
    planning: "Strategic Planning",
    tax: "Taxation Purposes",
  };
  return legacyPurposes[value] || "";
}

// Financial metrics following standard P&L structure with sample placeholders
// Only input fields - calculated fields are handled separately
const financialMetrics = [
  { key: "sales", label: "Sales", placeholder: "500", isInput: true },
  { key: "otherIncome", label: "Other Income", placeholder: "0", isInput: true },
  { key: "cogs", label: "COGS", placeholder: "200", isInput: true },
  { key: "grossProfit", label: "Gross profit", placeholder: "", isInput: false }, // Calculated: Sales + Other Income - COGS
  { key: "operatingExpenses", label: "Operating Expenses", placeholder: "150", isInput: true },
  { key: "netProfitAndLoss", label: "Net profit and Loss", placeholder: "", isInput: false }, // Calculated: Gross Profit - Operating Expenses
  { key: "interestExpense", label: "Interest Expense", placeholder: "10", isInput: true },
  { key: "interestIncome", label: "Interest Income", placeholder: "5", isInput: true },
];

// Type for persisted calculator state
interface CalculatorState {
  companyName: string;
  acn?: string;
  abn?: string;
  startedYear: string;
  employees: string;
  stage: string;
  country: string;
  industry: string;
  valuationReason: string;
  customMultiple: string;
  questionnaireScores: QuestionnaireScores;
  calculatedMultiple?: number;
  multipleCategory?: string;
  totalScore?: number;
  useQuestionnaireMultiple: boolean;
  selectedYears: FinancialColumn[];
  financialData: Record<string, Record<string, string>>;
  superRate?: number;
  ownerSalaryData?: Record<string, OwnerSalaryYearData>;
  addbacks: Array<{ id: string; reason: string; customReason?: string; values: Record<string, string> }>;
  assets: Record<string, string>;
  liabilities: Record<string, string>;
  totalDebt?: string;
  cashEquivalents?: string;
  openSections?: Record<number, boolean>;
  companyLogoData?: string; // base64 encoded logo
  companyLogoName?: string;
  companyLogoType?: string;
}

const DEFAULT_PERIOD_DATES: Record<FinancialColumn["type"], Date> = {
  "Year 1": new Date(2024, 5, 30),
  "Year 2": new Date(2025, 5, 30),
  "Year 3": new Date(2026, 5, 30),
  "Year 4": new Date(2027, 5, 30),
};

function defaultFinancialColumns(): FinancialColumn[] {
  return ["Year 1", "Year 2", "Year 3"].map((type) => ({
    type: type as FinancialColumn["type"],
    daysInPeriod: 365,
    periodDate: new Date(DEFAULT_PERIOD_DATES[type as FinancialColumn["type"]]),
  }));
}

// SubscribeButton component for authenticated users without subscription
function SubscribeButton() {
  const createCheckout = useCreateCheckout();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);

  useEffect(() => {
    async function fetchPlans() {
      setIsLoadingPlans(true);
      try {
        const response = await ApiClient.getPublicPlans();
        if (response.success) {
          setPlans(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch plans:", error);
      } finally {
        setIsLoadingPlans(false);
      }
    }
    fetchPlans();
  }, []);

  const handleSubscribeClick = () => {
    const paidPlan = plans.find((plan) => plan.price > 0);
    if (paidPlan) {
      createCheckout.mutate({
        planId: paidPlan.id,
        successUrl: `${window.location.origin}/calculator?success=true`,
        cancelUrl: `${window.location.origin}/calculator`,
      });
    }
  };

  return (
    <Button className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSubscribeClick} disabled={createCheckout.isPending || isLoadingPlans}>
      {createCheckout.isPending || isLoadingPlans ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Loading...
        </>
      ) : (
        "Subscribe Now"
      )}
    </Button>
  );
}

export default function CalculatorPage() {
  const router = useRouter();
  const { isAuthentiating, isAuthenticated, hasActiveSubscription, hasCouponAccess, couponUsed, hasCalculatorAccess, hasRetailValuationAccess, subscriptionStatus, user } = useAuthState();
  const queryClient = useQueryClient();
  const { getMultiple } = useValuationMultiples();

  // Helper function to get initial state from localStorage with expiration check
  const calculatorOwnerId = isAuthentiating ? "pending-account" : isAuthenticated ? user?.id || "pending-account" : "guest";
  const getInitialState = (ownerId: string) => {
    if (typeof window === "undefined") {
      return null;
    }

    // Authentication is still resolving. Do not misclassify an account draft
    // as guest data and delete it before the profile request completes.
    if (ownerId === "pending-account") return null;

    try {
      const savedState = localStorage.getItem(CALCULATOR_STORAGE_KEY);
      const savedTimestamp = localStorage.getItem(CALCULATOR_TIMESTAMP_KEY);
      const savedOwnerId = localStorage.getItem(CALCULATOR_OWNER_KEY);

      // Never restore browser data written under a different account.
      if (savedState && (savedOwnerId ? savedOwnerId !== ownerId : ownerId !== "guest")) {
        localStorage.removeItem(CALCULATOR_STORAGE_KEY);
        localStorage.removeItem(CALCULATOR_TIMESTAMP_KEY);
        localStorage.removeItem(CALCULATOR_OWNER_KEY);
        return null;
      }

      if (savedState) {
        // If there's data but no timestamp, it's old data - clear it
        if (!savedTimestamp) {
          console.log("No timestamp found for calculator data, clearing old localStorage");
          localStorage.removeItem(CALCULATOR_STORAGE_KEY);
          return null;
        }

        const timestamp = parseInt(savedTimestamp, 10);
        const now = Date.now();
        const age = now - timestamp;

        // Check if cache has expired (older than 24 hours)
        if (age > CACHE_EXPIRY_MS) {
          console.log("Calculator cache expired, clearing localStorage");
          localStorage.removeItem(CALCULATOR_STORAGE_KEY);
          localStorage.removeItem(CALCULATOR_TIMESTAMP_KEY);
          return null;
        }

        return JSON.parse(savedState) as CalculatorState;
      }
    } catch (error) {
      console.error("Failed to parse saved state:", error);
      // Clear corrupted data
      if (typeof window !== "undefined") {
        localStorage.removeItem(CALCULATOR_STORAGE_KEY);
        localStorage.removeItem(CALCULATOR_TIMESTAMP_KEY);
      }
    }
    return null;
  };

  const initialState = getInitialState(calculatorOwnerId);

  // Track if we've restored data from localStorage
  const [hasRestoredData, setHasRestoredData] = useState(false);
  const [isInitialMount, setIsInitialMount] = useState(true);
  const [draftSaveStatus, setDraftSaveStatus] = useState("Draft is loading");
  const [draftReadyOwnerId, setDraftReadyOwnerId] = useState<string | null>(null);
  const [draftSyncReadyOwnerId, setDraftSyncReadyOwnerId] = useState<string | null>(null);
  const skipNextDraftSaveRef = useRef(false);
  const activeDraftOwnerRef = useRef(calculatorOwnerId);
  const draftSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftSavePromiseRef = useRef<Promise<void> | null>(null);
  const [activeRetailCorrectionDocumentId, setActiveRetailCorrectionDocumentId] = useState<string | null>(null);
  const [retailCompanyIdentifiersLocked, setRetailCompanyIdentifiersLocked] = useState(false);

  useEffect(() => {
    const savedOwner = localStorage.getItem(RETAIL_DOCUMENT_OWNER_KEY);
    const documentId = localStorage.getItem("intaleks_retail_valuation_document_id");
    if (documentId && savedOwner === calculatorOwnerId) {
      setActiveRetailCorrectionDocumentId(documentId);
    } else if (documentId) {
      localStorage.removeItem("intaleks_retail_valuation_document_id");
      localStorage.removeItem(RETAIL_DOCUMENT_OWNER_KEY);
    }
  }, [calculatorOwnerId]);

  useEffect(() => {
    if (user?.retailValuationEnabled && activeRetailCorrectionDocumentId) {
      setRetailCompanyIdentifiersLocked(true);
    }
  }, [activeRetailCorrectionDocumentId, user?.retailValuationEnabled]);

  // Terms and Conditions acceptance state
  const [showTermsDialog, setShowTermsDialog] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [hasCheckedTerms, setHasCheckedTerms] = useState(false);

  // ============================================
  // STEP 1: Company Information State
  // ============================================
  const [companyName, setCompanyName] = useState(initialState?.companyName || "");
  const [acn, setAcn] = useState(initialState?.acn || "");
  const [abn, setAbn] = useState(initialState?.abn || "");
  const [startedYear, setStartedYear] = useState(initialState?.startedYear || "");
  const [employees, setEmployees] = useState(initialState?.employees || "");
  const [stage, setStage] = useState(initialState?.stage || "");
  const [valuationReason, setValuationReason] = useState(normalizeValuationPurpose(initialState?.valuationReason));
  const [companyLogo, setCompanyLogo] = useState<File | null>(null);
  const [country, setCountry] = useState(initialState?.country || "");
  const [industry, setIndustry] = useState(initialState?.industry || "");
  const [customMultiple, setCustomMultiple] = useState(initialState?.customMultiple || "");

  // ============================================
  // Questionnaire State
  // ============================================
  const [questionnaireScores, setQuestionnaireScores] = useState<QuestionnaireScores>(
    initialState?.questionnaireScores || {
      ownerDependence: 0,
      recurringRevenue: 0,
      customerConcentration: 0,
      managementDepth: 0,
      growthRate: 0,
      competitiveAdvantage: 0,
      revenueDiversification: 0,
      systemsScalability: 0,
      marginStability: 0,
      externalRisk: 0,
    },
  );
  const [calculatedMultiple, setCalculatedMultiple] = useState<number | undefined>(initialState?.calculatedMultiple);
  const [multipleCategory, setMultipleCategory] = useState<string | undefined>(initialState?.multipleCategory);
  const [totalScore, setTotalScore] = useState<number | undefined>(initialState?.totalScore);
  const [useQuestionnaireMultiple, setUseQuestionnaireMultiple] = useState(initialState?.useQuestionnaireMultiple || false);

  const calculatePreviewMutation = useCalculatePreview();

  // Auto-select Australia as default country if no country is selected
  useEffect(() => {
    if (!country && isInitialMount) {
      setCountry("australia");
    }
  }, [country, isInitialMount]);

  // ============================================
  // STEP 2: Financial Data State
  // ============================================
  // Financial column selection state — replaces raw year numbers
  const [selectedYears, setSelectedYears] = useState<FinancialColumn[]>(
    initialState?.selectedYears && Array.isArray(initialState.selectedYears) && initialState.selectedYears.length > 0 && typeof (initialState.selectedYears[0] as unknown) !== "number"
      ? (initialState.selectedYears as FinancialColumn[]).slice(0, 4).map((col) => ({
          ...col,
          periodDate: col.periodDate ? new Date(col.periodDate) : new Date(DEFAULT_PERIOD_DATES[col.type]),
        }))
      : defaultFinancialColumns(),
  );

  // Derive year label strings from the column definitions
  const financialYears = useMemo(() => columnsToYearLabels(selectedYears), [selectedYears]);

  const [financialData, setFinancialData] = useState<Record<string, Record<string, string>>>(initialState?.financialData || {});
  const [superRate, setSuperRate] = useState<number>(initialState?.superRate || 0.12);
  const [ownerSalaryData, setOwnerSalaryData] = useState<Record<string, OwnerSalaryYearData>>(
    initialState?.ownerSalaryData || {}
  );

  const handleOwnerSalaryChange = (year: string, field: "paidSalary" | "marketSalary", value: string) => {
    setOwnerSalaryData((prev) => ({
      ...prev,
      [year]: {
        ...prev[year],
        [field]: value,
      },
    }));
  };

  const [addbacks, setAddbacks] = useState(
    initialState?.addbacks || [
      { id: "1", reason: "", customReason: "", values: {} as Record<string, string> },
      { id: "2", reason: "", customReason: "", values: {} as Record<string, string> },
      { id: "3", reason: "", customReason: "", values: {} as Record<string, string> },
    ],
  );

  // ============================================
  // STEP 3: Valuation Model State
  // ============================================

  // Asset Method
  const [assets, setAssets] = useState<Record<string, string>>(initialState?.assets || {});
  const [liabilities, setLiabilities] = useState<Record<string, string>>(initialState?.liabilities || {});

  // Equity Value Calculation (China & Indonesia only)
  const [totalDebt, setTotalDebt] = useState(initialState?.totalDebt || "");
  const [cashEquivalents, setCashEquivalents] = useState(initialState?.cashEquivalents || "");

  // ============================================
  // UI State
  // ============================================
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({
    ...(initialState?.openSections || { 1: true, 2: false, 3: false, 4: false, 5: false }),
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [showValuationReport, setShowValuationReport] = useState(false);
  const [serverCalculatedValues, setServerCalculatedValues] = useState<CalculateValuationResponse | null>(null);

  const calculateValuationMutation = useCalculateValuation();

  useEffect(() => {
    if (activeDraftOwnerRef.current === calculatorOwnerId) return;
    activeDraftOwnerRef.current = calculatorOwnerId;
    setDraftReadyOwnerId(null);
    setDraftSyncReadyOwnerId(null);
    skipNextDraftSaveRef.current = true;
    const ownerInitialState = getInitialState(calculatorOwnerId);
    localStorage.removeItem("intaleks_retail_valuation_document_id");
    localStorage.removeItem(RETAIL_DOCUMENT_OWNER_KEY);
    localStorage.removeItem("companyLogo");
    setActiveRetailCorrectionDocumentId(null);
    setRetailCompanyIdentifiersLocked(false);
    setCompanyName(ownerInitialState?.companyName || "");
    setAcn(ownerInitialState?.acn || "");
    setAbn(ownerInitialState?.abn || "");
    setStartedYear(ownerInitialState?.startedYear || "");
    setEmployees(ownerInitialState?.employees || "");
    setStage(ownerInitialState?.stage || "");
    setValuationReason(ownerInitialState?.valuationReason || "");
    setCompanyLogo(null);
    setCountry(ownerInitialState?.country || "australia");
    setIndustry(ownerInitialState?.industry || "");
    setCustomMultiple(ownerInitialState?.customMultiple || "");
    setQuestionnaireScores(ownerInitialState?.questionnaireScores || {
      ownerDependence: 0,
      recurringRevenue: 0,
      customerConcentration: 0,
      managementDepth: 0,
      growthRate: 0,
      competitiveAdvantage: 0,
      revenueDiversification: 0,
      systemsScalability: 0,
      marginStability: 0,
      externalRisk: 0,
    });
    setCalculatedMultiple(ownerInitialState?.calculatedMultiple);
    setMultipleCategory(ownerInitialState?.multipleCategory);
    setTotalScore(ownerInitialState?.totalScore);
    setUseQuestionnaireMultiple(Boolean(ownerInitialState?.useQuestionnaireMultiple));
    setSelectedYears(ownerInitialState?.selectedYears?.map((year) => ({
      ...year,
      periodDate: year.periodDate ? new Date(year.periodDate) : new Date(DEFAULT_PERIOD_DATES[year.type]),
    })) || defaultFinancialColumns());
    setFinancialData(ownerInitialState?.financialData || {});
    setSuperRate(ownerInitialState?.superRate ?? 0.12);
    setOwnerSalaryData(ownerInitialState?.ownerSalaryData || {});
    setAddbacks(ownerInitialState?.addbacks || [
      { id: "1", reason: "", customReason: "", values: {} },
      { id: "2", reason: "", customReason: "", values: {} },
      { id: "3", reason: "", customReason: "", values: {} },
    ]);
    setAssets(ownerInitialState?.assets || {});
    setLiabilities(ownerInitialState?.liabilities || {});
    setTotalDebt(ownerInitialState?.totalDebt || "");
    setCashEquivalents(ownerInitialState?.cashEquivalents || "");
    setOpenSections(ownerInitialState?.openSections || { 1: true, 2: false, 3: false, 4: false, 5: false });
    setShowValuationReport(false);
    setServerCalculatedValues(null);
    setDraftSaveStatus("Loading this account's draft…");
  }, [calculatorOwnerId]);

  // ============================================
  // CALCULATED VALUES
  // ============================================

  const calculatedMetrics = useMemo(() => {
    const metrics: Record<string, FinancialYearData> = {};

    financialYears.forEach((year) => {
      // Input values from user
      const sales = parseFloat(financialData?.sales?.[year] as string) || 0;
      const otherIncome = parseFloat(financialData?.otherIncome?.[year] as string) || 0;
      const cogs = parseFloat(financialData?.cogs?.[year] as string) || 0;
      const operatingExpenses = parseFloat(financialData?.operatingExpenses?.[year] as string) || 0;
      const interestExpense = parseFloat(financialData?.interestExpense?.[year] as string) || 0;
      const interestIncome = parseFloat(financialData?.interestIncome?.[year] as string) || 0;

      // Calculated values
      const grossProfit = sales + otherIncome - cogs; // Gross Profit = Sales + Other Income - COGS
      const netProfitAndLoss = grossProfit - operatingExpenses; // Net Profit = Gross Profit - Operating Expenses

      // EBIT = Net Profit + Interest Expense - Interest Income
      const ebit = netProfitAndLoss + interestExpense - interestIncome;

      metrics[year] = {
        sales,
        otherIncome,
        grossProfit,
        cogs,
        operatingExpenses,
        netProfitAndLoss,
        interestExpense,
        interestIncome,
        ebit,
      };
    });

    return metrics;
  }, [financialData, financialYears]);

  // Populate calculated fields back into financialData for display
  const displayFinancialData = useMemo(() => {
    const data = { ...financialData };

    financialYears.forEach((year) => {
      const metrics = calculatedMetrics[year];
      if (metrics) {
        // Set calculated fields
        if (!data.grossProfit) data.grossProfit = {};
        if (!data.netProfitAndLoss) data.netProfitAndLoss = {};

        data.grossProfit[year] = metrics.grossProfit.toLocaleString();
        data.netProfitAndLoss[year] = metrics.netProfitAndLoss.toLocaleString();
      }
    });

    return data;
  }, [financialData, calculatedMetrics, financialYears]);

  const ebitValues = useMemo(() => {
    const values: Record<string, string> = {};
    financialYears.forEach((year) => {
      values[year] = calculatedMetrics[year]?.ebit.toLocaleString() || "0";
    });
    return values;
  }, [calculatedMetrics, financialYears]);

  // Calculate Net Owner Salary Adjustment per year (Actual Salary & Super - Market Salary & Super)
  const netOwnerSalaryAdjustmentByYear = useMemo(() => {
    const adjustments: Record<string, number> = {};
    financialYears.forEach((year) => {
      const paid = parseFloat(ownerSalaryData[year]?.paidSalary || "0") || 0;
      const mkt = parseFloat(ownerSalaryData[year]?.marketSalary || "0") || 0;
      const totalPaid = paid * (1 + superRate);
      const totalMkt = mkt * (1 + superRate);
      adjustments[year] = totalPaid - totalMkt;
    });
    return adjustments;
  }, [ownerSalaryData, superRate, financialYears]);

  // Total General Addbacks (excluding Owner Salary Adjustment)
  const totalGeneralAddbacksByYear = useMemo(() => {
    const totals: Record<string, number> = {};
    financialYears.forEach((year) => {
      totals[year] = addbacks.reduce((sum, addback) => sum + (parseFloat(addback.values[year]) || 0), 0);
    });
    return totals;
  }, [addbacks, financialYears]);

  // Total Combined Addbacks per year (General Addbacks + Net Owner Salary Adjustment)
  const totalAddbacksByYear = useMemo(() => {
    const totals: Record<string, number> = {};
    financialYears.forEach((year) => {
      const general = totalGeneralAddbacksByYear[year] || 0;
      const salaryAdj = netOwnerSalaryAdjustmentByYear[year] || 0;
      totals[year] = general + salaryAdj;
    });
    return totals;
  }, [totalGeneralAddbacksByYear, netOwnerSalaryAdjustmentByYear, financialYears]);

  // Calculate Adjusted EBIT for each year (EBIT + Total Combined Addbacks)
  const adjustedEbitByYear = useMemo(() => {
    const adjusted: Record<string, number> = {};
    financialYears.forEach((year) => {
      const ebit = calculatedMetrics[year]?.ebit || 0;
      const addbacksForYear = totalAddbacksByYear[year] || 0;
      adjusted[year] = ebit + addbacksForYear;
    });
    return adjusted;
  }, [calculatedMetrics, financialYears, totalAddbacksByYear]);

  // Calculate average Adjusted EBIT across all years using the explicit formula:
  // Average Adjusted EBIT = (Σ (EBIT_year + Addbacks_year)) / number of years
  const averageAdjustedEbit = useMemo(() => {
    const ebitValues = financialYears.map((year) => calculatedMetrics[year]?.ebit || 0);
    const addbackValues = financialYears.map((year) => totalAddbacksByYear[year] || 0);
    return calculateAverageAdjustedEBIT(ebitValues, addbackValues);
  }, [calculatedMetrics, financialYears, totalAddbacksByYear]);

  const baseIndustryMultiple = useMemo(() => getMultiple(country, industry) || 4.0, [country, industry, getMultiple]);

  const currencySymbol = useMemo(() => getCurrencyForCalculatorCountry(country).symbol, [country]);
  const currencyCode = useMemo(() => getCurrencyForCalculatorCountry(country).code, [country]);

  // Single source of truth for the multiple used in server calculations and PDF generation
  const effectiveProfitMultiple = useMemo(() => {
    if (useQuestionnaireMultiple && calculatedMultiple) {
      return calculatedMultiple;
    }

    const parsedCustom = parseFloat(customMultiple);
    if (!Number.isNaN(parsedCustom) && parsedCustom >= 0) {
      return parsedCustom;
    }

    return baseIndustryMultiple;
  }, [useQuestionnaireMultiple, calculatedMultiple, customMultiple, baseIndustryMultiple]);

  // Calculate final valuation for ASSET method (always computed)
  const assetFinalValuation = useMemo(() => {
    const isChina = country.toLowerCase() === "china";
    const totalAssetsFMV = Object.entries(assets).reduce((sum, [key, val]) => {
      if (!key.endsWith("_fmv")) return sum;
      if (key === "landUseRights_fmv" && !isChina) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    const totalLiabilitiesFMV = Object.entries(liabilities).reduce((sum, [key, val]) => {
      if (!key.endsWith("_fmv")) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    return totalAssetsFMV - totalLiabilitiesFMV;
  }, [assets, liabilities, country]);

  // Calculate final valuation for PROFIT method (always computed)
  const profitFinalValuation = useMemo(() => {
    return averageAdjustedEbit * effectiveProfitMultiple;
  }, [averageAdjustedEbit, effectiveProfitMultiple]);

  // Calculate Book Value and Fair Market Value separately for Asset Method (always computed)
  const assetMethodValues = useMemo(() => {
    const isChina = country.toLowerCase() === "china";

    // Calculate Book Value
    const totalAssetsBV = Object.entries(assets).reduce((sum, [key, val]) => {
      if (!key.endsWith("_bv")) return sum;
      if (key === "landUseRights_bv" && !isChina) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    const totalLiabilitiesBV = Object.entries(liabilities).reduce((sum, [key, val]) => {
      if (!key.endsWith("_bv")) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    const bookValue = totalAssetsBV - totalLiabilitiesBV;

    // Calculate Fair Market Value
    const totalAssetsFMV = Object.entries(assets).reduce((sum, [key, val]) => {
      if (!key.endsWith("_fmv")) return sum;
      if (key === "landUseRights_fmv" && !isChina) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    const totalLiabilitiesFMV = Object.entries(liabilities).reduce((sum, [key, val]) => {
      if (!key.endsWith("_fmv")) return sum;
      return sum + (parseFloat(String(val)) || 0);
    }, 0);
    const fairMarketValue = totalAssetsFMV - totalLiabilitiesFMV;

    return { bookValue, fairMarketValue };
  }, [assets, liabilities, country]);

  // Equity Value = Profit Enterprise Value - Total Debt + Cash & Equivalents
  // Only relevant for China & Indonesia
  const equityValue = useMemo(() => {
    const debt = parseFloat(totalDebt) || 0;
    const cash = parseFloat(cashEquivalents) || 0;
    return profitFinalValuation - debt + cash;
  }, [profitFinalValuation, totalDebt, cashEquivalents]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const continueToStep = (fromStep: number, isComplete: boolean) => {
    if (!isComplete) {
      const requirements = getMissingRequirements;
      toast.error(requirements.length ? `Please complete: ${requirements.join(", ")}` : "Please complete this step before continuing.");
      return;
    }
    setOpenSections({ [fromStep]: false, [fromStep + 1]: true });
    window.setTimeout(() => document.getElementById(`valuator-step-${fromStep + 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const navigateToStep = (stepNumber: number) => {
    if (stepNumber > currentStep) return;
    setOpenSections({ [stepNumber]: true });
    window.setTimeout(() => document.getElementById(`valuator-step-${stepNumber}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const handleShowReport = async () => {
    // Check authentication and subscription
    if (!isAuthenticated) {
      toast.error("Please log in to view the valuation report");
      router.push("/login?returnUrl=/calculator");
      return;
    }

    if (!hasCalculatorAccess) {
      toast.error("A paid valuation, active subscription, or unused coupon is required to view valuation reports");
      router.push("/#pricing");
      return;
    }

    // Validate addbacks
    if (!validateAddbacks) {
      toast.error("Please provide values for all addback reasons you've selected");
      return;
    }

    // Prepare data for server-side calculation — always calculate both methods
    try {
      // Format profit data
      const formattedFinancialData: Record<string, { sales: number; otherIncome: number; cogs: number; operatingExpenses: number; interestExpense: number; interestIncome: number }> = {};
      financialYears.forEach((year) => {
        formattedFinancialData[year] = {
          sales: parseFloat((financialData?.sales?.[year] as string) || "0"),
          otherIncome: parseFloat((financialData?.otherIncome?.[year] as string) || "0"),
          cogs: parseFloat((financialData?.cogs?.[year] as string) || "0"),
          operatingExpenses: parseFloat((financialData?.operatingExpenses?.[year] as string) || "0"),
          interestExpense: parseFloat((financialData?.interestExpense?.[year] as string) || "0"),
          interestIncome: parseFloat((financialData?.interestIncome?.[year] as string) || "0"),
        };
      });

      const formattedGeneralAddbacks = addbacks.map((addback) => ({
        reason: addback.reason,
        customReason: addback.customReason,
        values: Object.fromEntries(Object.entries(addback.values).map(([year, value]) => [year, parseFloat(value as string) || 0])),
      }));

      const hasOwnerSalaryAdjustment = financialYears.some(
        (year) => Math.abs(netOwnerSalaryAdjustmentByYear[year] || 0) > 0.001,
      );
      const formattedAddbacks = hasOwnerSalaryAdjustment
        ? [
            ...formattedGeneralAddbacks,
            {
              reason: "owner-salary-adjustment",
              customReason: undefined,
              values: Object.fromEntries(
                financialYears.map((year) => [year, netOwnerSalaryAdjustmentByYear[year] || 0]),
              ),
            },
          ]
        : formattedGeneralAddbacks;

      // Call server with profit method (primary)
      const calculationData = {
        valuationMethod: "profit" as const,
        financialData: formattedFinancialData,
        addbacks: formattedAddbacks,
        multiple: effectiveProfitMultiple,
        years: financialYears,
      };

      const result = await calculateValuationMutation.mutateAsync(calculationData);

      // Store server-calculated values
      setServerCalculatedValues(result);

      // Show the report
      setShowValuationReport(true);
      toast.success("Valuation report loaded successfully");
    } catch (error) {
      console.error("Failed to calculate valuation:", error);
      toast.error(error instanceof Error ? error.message : "Failed to calculate valuation");
    }
  };

  const handleCalculateMultiple = async () => {
    try {
      const result = await calculatePreviewMutation.mutateAsync({
        country,
        industry,
        scores: questionnaireScores,
      });
      setCalculatedMultiple(result.calculatedMultiple);
      setMultipleCategory(result.category);
      setTotalScore(result.totalScore);
      setUseQuestionnaireMultiple(true);
      toast.success(`Multiple calculated: ${result.calculatedMultiple.toFixed(2)}x (${result.category})`);
    } catch (error) {
      toast.error("Failed to calculate multiple");
      console.error(error);
    }
  };

  // Auto-recalculate when questionnaire scores change (if already calculated once)
  useEffect(() => {
    // Only auto-recalculate if user has already calculated once
    if (!useQuestionnaireMultiple) return;

    // Check if questionnaire is complete
    const isComplete = Object.values(questionnaireScores).every((score) => score > 0);
    if (!isComplete) return;

    // Silently recalculate in the background
    const recalculate = async () => {
      try {
        const result = await calculatePreviewMutation.mutateAsync({
          country,
          industry,
          scores: questionnaireScores,
        });
        setCalculatedMultiple(result.calculatedMultiple);
        setMultipleCategory(result.category);
        setTotalScore(result.totalScore);
      } catch (error) {
        console.error("Auto-recalculation failed:", error);
      }
    };

    recalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionnaireScores, country, industry]);

  const handleFinancialDataChange = (metric: string, year: string, value: string) => {
    setFinancialData((prev) => ({
      ...prev,
      [metric]: { ...prev[metric], [year]: value },
    }));
  };

  const handleAddbackChange = (id: string, field: "reason" | "customReason" | "values", value: string | Record<string, string>) => {
    setAddbacks((prev) => prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)));
  };

  const handleAddAddback = () => {
    setAddbacks((prev) => [...prev, { id: String(prev.length + 1), reason: "", customReason: "", values: {} }]);
  };

  const handleRemoveAddback = (id: string) => {
    setAddbacks((prev) => prev.filter((a) => a.id !== id));
  };

  const handleDownloadPDF = async () => {
    // Check if all steps are complete first
    if (!isStep4Complete) {
      // Show toast with missing requirements
      if (getMissingRequirements.length > 0) {
        const missingList = getMissingRequirements.join(", ");
        toast.error(`Please complete the following: ${missingList}`);
      } else {
        toast.error("Please complete all steps before downloading");
      }
      return;
    }

    // Additional validation for addbacks
    if (!validateAddbacks) {
      toast.error("Please provide values for all addback reasons you've selected");
      return;
    }

    // Check if user is logged in
    if (!isAuthenticated) {
      toast.error("Please log in to download the valuation document");
      router.push("/login?returnUrl=/calculator");
      return;
    }

    // The server also accepts a paid retail valuation credit or its correction entitlement.
    if (!hasCalculatorAccess) {
      toast.error("A paid valuation, active subscription, or unused coupon is required to download valuation reports");
      router.push("/#pricing");
      return;
    }

    setIsDownloading(true);

    try {
      // Convert logo to base64 if provided (Requirements: 6.1)
      let logoBase64: string | undefined;
      let logoMimeType: string | undefined;

      if (companyLogo) {
        const reader = new FileReader();
        const logoData = await new Promise<{ base64: string; mimeType: string }>((resolve, reject) => {
          reader.onload = () => {
            const result = reader.result as string;
            // Extract base64 data (remove data:image/xxx;base64, prefix)
            const base64Match = result.match(/^data:([^;]+);base64,(.+)$/);
            if (base64Match) {
              resolve({
                base64: base64Match[2],
                mimeType: base64Match[1],
              });
            } else {
              reject(new Error("Invalid image format"));
            }
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(companyLogo);
        });
        logoBase64 = logoData.base64;
        logoMimeType = logoData.mimeType;
      } else {
        // Check localStorage for saved logo data
        const savedLogoData = localStorage.getItem("companyLogo");
        if (savedLogoData) {
          try {
            const { base64, mimeType } = JSON.parse(savedLogoData);
            // Extract base64 data (remove data:image/xxx;base64, prefix if present)
            const base64Match = base64.match(/^data:([^;]+);base64,(.+)$/);
            if (base64Match) {
              logoBase64 = base64Match[2];
              logoMimeType = base64Match[1];
            } else {
              // Already clean base64 data
              logoBase64 = base64;
              logoMimeType = mimeType;
            }
          } catch (error) {
            console.error("Error loading saved logo:", error);
          }
        }
      }

      // Determine multiple source for transparency in PDF
      let multipleSource: ValuationReportData["multipleSource"] = "industry";
      const parsedCustomMultiple = parseFloat(customMultiple);
      const hasCustomMultiple = !Number.isNaN(parsedCustomMultiple) && parsedCustomMultiple >= 0;

      if (useQuestionnaireMultiple && calculatedMultiple) {
        multipleSource = "questionnaire";
      } else if (hasCustomMultiple && Math.abs(parsedCustomMultiple - baseIndustryMultiple) > 0.001) {
        multipleSource = "custom";
      }

      // Prepare data for PDF generation with extended fields (Requirements: 6.1)
      const reportData: ValuationReportData = {
        companyName: companyName || "Company Name",
        acn: acn || undefined,
        abn: abn || undefined,
        valuationDocumentId: typeof window !== "undefined" ? window.localStorage.getItem("intaleks_retail_valuation_document_id") || undefined : undefined,
        calculatorState: { companyName, acn, abn, startedYear, employees, stage, country, industry, valuationReason, customMultiple, questionnaireScores, calculatedMultiple, multipleCategory, totalScore, useQuestionnaireMultiple, selectedYears, financialData, addbacks, assets, liabilities, ...(() => { try { return { companyLogoData: JSON.parse(localStorage.getItem("companyLogo") || "null")?.base64 }; } catch { return {}; } })() },
        country,
        industry,
        customMultiple,
        financialYears,
        years: financialYears, // Server expects 'years' field
        financialData: calculatedMetrics,
        addbacks: [
          ...addbacks.map((a) => ({
            id: a.id,
            reason: a.reason,
            customReason: a.customReason,
            values: Object.fromEntries(Object.entries(a.values).map(([year, value]) => [year, parseFloat(value) || 0])),
          })),
          ...(financialYears.some((year) => Math.abs(netOwnerSalaryAdjustmentByYear[year] || 0) > 0.001)
            ? [{
                id: "owner-salary-adjustment",
                reason: "owner-salary-adjustment",
                values: Object.fromEntries(
                  financialYears.map((year) => [year, netOwnerSalaryAdjustmentByYear[year] || 0]),
                ),
              }]
            : []),
        ],
        totalAddbacks: financialYears.reduce((sum, year) => sum + (totalAddbacksByYear[year] || 0), 0),
        averageEbit: financialYears.reduce((sum, year) => sum + (calculatedMetrics[year]?.ebit || 0), 0) / financialYears.length,
        adjustedEbit: averageAdjustedEbit,
        adjustedEbitPerYear: Object.fromEntries(financialYears.map((year) => [year, adjustedEbitByYear[year] || 0])),
        totalAddbacksPerYear: Object.fromEntries(financialYears.map((year) => [year, totalAddbacksByYear[year] || 0])),
        ownerSalaryData: Object.fromEntries(
          financialYears.map((year) => [
            year,
            {
              paidSalary: parseFloat(ownerSalaryData[year]?.paidSalary || "0") || 0,
              marketSalary: parseFloat(ownerSalaryData[year]?.marketSalary || "0") || 0,
            },
          ]),
        ),
        superRate,
        valuationMethod: "both",
        finalValuation: profitFinalValuation,
        profitValuation: profitFinalValuation,
        // Asset method data always included
        assets: Object.fromEntries(Object.entries(assets).map(([key, value]) => [key, parseFloat(value as string) || 0])),
        liabilities: Object.fromEntries(Object.entries(liabilities).map(([key, value]) => [key, parseFloat(value as string) || 0])),
        assetValuation: assetFinalValuation,
        // Extended fields for multi-page PDF with cover page
        startedYear: startedYear || undefined,
        employees: employees || undefined,
        stage: stage as "startup" | "1-2-years" | "3-5-years" | "5-10-years" | "10-plus-years" | undefined,
        valuationReason: valuationReason || undefined,
        logoBase64,
        logoMimeType,
        generatedDate: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        daysInPeriod: Object.fromEntries(selectedYears.map((col, i) => [financialYears[i], col.daysInPeriod])),
        currencyCode: getCurrencyForCalculatorCountry(country).code,
        // Questionnaire data for RAVDA Scorecard
        questionnaireScore: totalScore,
        questionnaireCategory: multipleCategory,
        calculatedMultiple: effectiveProfitMultiple,
        multipleSource,
        questionnaireScores: questionnaireScores,
        // Equity Value for China & Indonesia
        ...((country.toLowerCase() === "china" || country.toLowerCase() === "indonesia") && {
          totalDebt: parseFloat(totalDebt) || 0,
          cashEquivalents: parseFloat(cashEquivalents) || 0,
          equityValue,
        }),
      };

      // Download PDF - server will also save to database and R2
      const generatedDocumentId = await downloadValuationPDF(reportData);
      if (user?.retailValuationEnabled && generatedDocumentId) {
        localStorage.setItem("intaleks_retail_valuation_document_id", generatedDocumentId);
        localStorage.setItem(RETAIL_DOCUMENT_OWNER_KEY, user.id);
        setActiveRetailCorrectionDocumentId(generatedDocumentId);
        setRetailCompanyIdentifiersLocked(true);
      }

      // Invalidate documents query to refresh the list
      queryClient.invalidateQueries({ queryKey: ["valuations"] });

      // Clear saved data after successful download
      // Keep the calculator draft so a customer can correct the same valuation.

      toast.success("Valuation report downloaded successfully!");
    } catch (error) {
      console.error("Download failed:", error);
      toast.error(error instanceof Error ? error.message : "Failed to download report. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  // ============================================
  // STEP COMPLETION LOGIC
  // ============================================

  // Step 1 is complete only when all required fields have meaningful values
  const isStep1Complete = useMemo(() => {
    const hasStartedYear = startedYear.trim().length > 0;
    const hasEmployees = employees.trim().length > 0;
    const hasStage = stage.trim().length > 0;
    const hasCountry = country.trim().length > 0;
    const hasIndustry = industry.trim().length > 0;
    const hasValuationReason = valuationReason.trim().length > 0;

    return hasStartedYear && hasEmployees && hasStage && hasCountry && hasIndustry && hasValuationReason;
  }, [startedYear, employees, stage, country, industry, valuationReason]);

  // Step 2 is only complete after Step 1 is complete and questionnaire multiple is calculated
  const isStep2Complete = useMemo(() => {
    return isStep1Complete && useQuestionnaireMultiple && calculatedMultiple !== undefined;
  }, [isStep1Complete, useQuestionnaireMultiple, calculatedMultiple]);

  // Step 3 is complete when Step 2 is complete and at least one asset value has been entered
  const isStep3Complete = useMemo(() => {
    if (!isStep2Complete) return false;
    const hasAssets = Object.values(assets).some((val) => parseFloat(val) > 0);
    return hasAssets;
  }, [isStep2Complete, assets]);

  // Validate addbacks: if a reason is provided, at least one value must be non-zero
  const validateAddbacks = useMemo(() => {
    return addbacks.every((addback) => {
      // If no reason is selected, it's valid (empty addback)
      if (!addback.reason) return true;

      // If reason is selected, check if at least one value is non-zero
      const hasNonZeroValue = Object.values(addback.values).some((val) => {
        const numVal = parseFloat(val as string);
        return !isNaN(numVal) && numVal !== 0;
      });

      return hasNonZeroValue;
    });
  }, [addbacks]);

  // Step 4 is complete when profit financial data is entered
  const isStep4Complete = useMemo(() => {
    if (!isStep3Complete) return false;

    // Require a paid valuation, active subscription, or unused coupon for report generation.
    if (!isAuthenticated || !hasCalculatorAccess) return false;

    // Check if sales data exists for all years
    const hasSalesData = financialYears.every((year) => {
      const sales = parseFloat((financialData?.sales?.[year] as string) || "0");
      return sales > 0;
    });

    // Validate addbacks
    if (!validateAddbacks) {
      return false;
    }

    return hasSalesData;
  }, [isStep3Complete, isAuthenticated, hasCalculatorAccess, financialData, financialYears, validateAddbacks]);

  // Step 5 (Download) is complete when step 4 is done
  const isStep5Complete = isStep4Complete;

  // Can download only if all steps are complete
  const canAttemptDownload = isStep4Complete;

  // Helper function to get missing requirements
  const getMissingRequirements = useMemo(() => {
    const missing: string[] = [];

    if (!isStep1Complete) {
      if (!startedYear.trim()) missing.push("Started year");
      if (!employees.trim()) missing.push("Number of employees");
      if (!stage) missing.push("Company stage");
      if (!country) missing.push("Country");
      if (!industry) missing.push("Industry");
      if (!valuationReason.trim()) missing.push("Valuation purpose");
    }

    if (isStep1Complete && !isStep2Complete) {
      if (!useQuestionnaireMultiple || calculatedMultiple === undefined) {
        missing.push("Calculate valuation multiple");
      }
    }

    if (isStep2Complete && !isStep3Complete) {
      const hasAssets = Object.values(assets).some((val) => parseFloat(val) > 0);
      if (!hasAssets) {
        missing.push("At least one asset value (Step 3 — Asset Method)");
      }
    }

    if (isStep3Complete && !isStep4Complete) {
      if (!isAuthenticated) {
        missing.push("Log in to continue");
      } else if (!hasCalculatorAccess) {
        missing.push("Paid valuation, active subscription, or unused coupon");
      } else {
        const missingSalesYears = financialYears.filter((year) => {
          const sales = parseFloat((financialData?.sales?.[year] as string) || "0");
          return sales <= 0;
        });
        if (missingSalesYears.length > 0) {
          missing.push(`Sales data for ${missingSalesYears.join(", ")}`);
        }
        if (!validateAddbacks) {
          missing.push("Complete or remove incomplete addbacks");
        }
      }
    }

    return missing;
  }, [isStep1Complete, isStep2Complete, isStep3Complete, isStep4Complete, companyName, startedYear, employees, stage, country, industry, useQuestionnaireMultiple, calculatedMultiple, isAuthenticated, hasCalculatorAccess, financialYears, financialData, assets, validateAddbacks]);

  const completedSteps = useMemo(() => {
    const steps: number[] = [];
    if (isStep1Complete) steps.push(1);
    if (isStep2Complete) steps.push(2);
    if (isStep3Complete) steps.push(3);
    if (isStep4Complete) steps.push(4);
    if (isStep5Complete) steps.push(5);
    return steps;
  }, [isStep1Complete, isStep2Complete, isStep3Complete, isStep4Complete, isStep5Complete]);

  const currentStep = useMemo(() => {
    if (!isStep1Complete) return 1;
    if (!isStep2Complete) return 2;
    if (!isStep3Complete) return 3;
    if (!isStep4Complete) return 4;
    return 5;
  }, [isStep1Complete, isStep2Complete, isStep3Complete, isStep4Complete]);

  const activeStep = useMemo(() => {
    const openStep = Object.entries(openSections).find(([, isOpen]) => isOpen)?.[0];
    return openStep ? Number(openStep) : currentStep;
  }, [openSections, currentStep]);

  const steps = [
    { number: 1, label: "Company Info" },
    { number: 2, label: "Multiple Assessment" },
    { number: 3, label: "Asset Method" },
    { number: 4, label: "Profit Method" },
    { number: 5, label: "Download" },
  ];

  // ============================================
  // LOCALSTORAGE PERSISTENCE
  // ============================================

  // Save state to localStorage whenever it changes
  useEffect(() => {
    // Skip saving on initial mount to avoid overwriting with default values
    if (isInitialMount || isAuthentiating) {
      return;
    }

    // Never save the temporary reset/default state while an account's server
    // draft is still loading. A slow request must not overwrite the saved data.
    if (isAuthenticated && hasCalculatorAccess && user?.id && draftReadyOwnerId !== user.id) return;

    if (skipNextDraftSaveRef.current) {
      skipNextDraftSaveRef.current = false;
      return;
    }

    const saveState = async () => {
      // Convert logo to base64 if present
      let logoData: string | undefined;
      let logoName: string | undefined;
      let logoType: string | undefined;

      if (companyLogo) {
        try {
          const reader = new FileReader();
          logoData = await new Promise<string>((resolve, reject) => {
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(companyLogo);
          });
          logoName = companyLogo.name;
          logoType = companyLogo.type;
        } catch (error) {
          console.error("Failed to convert logo to base64:", error);
        }
      }

      const stateToSave: CalculatorState = {
        companyName,
        acn,
        abn,
        startedYear,
        employees,
        stage,
        country,
        industry,
        valuationReason,
        customMultiple,
        questionnaireScores,
        calculatedMultiple,
        multipleCategory,
        totalScore,
        useQuestionnaireMultiple,
        selectedYears,
        financialData,
        superRate,
        ownerSalaryData,
        addbacks,
        assets,
        liabilities,
        totalDebt,
        cashEquivalents,
        openSections,
        companyLogoData: logoData,
        companyLogoName: logoName,
        companyLogoType: logoType,
      };

      try {
        localStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify(stateToSave));
        localStorage.setItem(CALCULATOR_TIMESTAMP_KEY, Date.now().toString());
        localStorage.setItem(CALCULATOR_OWNER_KEY, calculatorOwnerId);
      } catch (error) {
        console.error("Failed to save local calculator draft:", error);
      }

      if (isAuthenticated && hasCalculatorAccess && user?.id && draftSyncReadyOwnerId === user.id) {
        const accountDraft: Record<string, unknown> = { ...stateToSave };
        delete accountDraft.companyLogoData;
        delete accountDraft.companyLogoName;
        delete accountDraft.companyLogoType;
        setDraftSaveStatus("Saving draft to your account…");
        const savePromise = CalculatorDraftAPI.save(accountDraft);
        draftSavePromiseRef.current = savePromise;
        try {
          await savePromise;
          setDraftSaveStatus(`Draft saved to your account at ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
        } catch {
          // Don't log or expose draft contents. Keep local state and show a clear save warning.
          setDraftSaveStatus("Draft not synced yet. Check your connection and keep this browser open.");
        } finally {
          if (draftSavePromiseRef.current === savePromise) draftSavePromiseRef.current = null;
        }
      }
    };

    draftSaveTimerRef.current = setTimeout(() => { void saveState(); }, 800);
    return () => {
      if (draftSaveTimerRef.current) clearTimeout(draftSaveTimerRef.current);
    };
  }, [isInitialMount, isAuthentiating, calculatorOwnerId, isAuthenticated, hasCalculatorAccess, user?.id, draftReadyOwnerId, draftSyncReadyOwnerId, companyName, acn, abn, startedYear, employees, stage, country, industry, valuationReason, customMultiple, questionnaireScores, calculatedMultiple, multipleCategory, totalScore, useQuestionnaireMultiple, selectedYears, financialData, superRate, ownerSalaryData, addbacks, assets, liabilities, totalDebt, cashEquivalents, openSections, companyLogo]);

  // Restore logo and check terms on mount
  useEffect(() => {
    const initialize = async () => {
      try {
        if (isAuthenticated && hasCalculatorAccess && user?.id) {
          setDraftSaveStatus("Checking your saved valuation draft…");
          try {
            const remoteDraft = await CalculatorDraftAPI.get();
            const localOwner = localStorage.getItem(CALCULATOR_OWNER_KEY);
            const localTimestamp = localOwner === user.id
              ? Number(localStorage.getItem(CALCULATOR_TIMESTAMP_KEY) || 0)
              : 0;
            if (remoteDraft && Date.parse(remoteDraft.updatedAt) > localTimestamp) {
              const restoredState = remoteDraft.data as unknown as CalculatorState;
              localStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify(restoredState));
              localStorage.setItem(
                CALCULATOR_TIMESTAMP_KEY,
                Math.max(Date.now(), Date.parse(remoteDraft.updatedAt)).toString(),
              );
              localStorage.setItem(CALCULATOR_OWNER_KEY, user.id);
              skipNextDraftSaveRef.current = true;
              setCompanyName(restoredState.companyName || "");
              setAcn(restoredState.acn || "");
              setAbn(restoredState.abn || "");
              setStartedYear(restoredState.startedYear || "");
              setEmployees(restoredState.employees || "");
              setStage(restoredState.stage || "");
              setValuationReason(normalizeValuationPurpose(restoredState.valuationReason));
              setCountry(restoredState.country || "australia");
              setIndustry(restoredState.industry || "");
              setCustomMultiple(restoredState.customMultiple || "");
              if (restoredState.questionnaireScores) setQuestionnaireScores(restoredState.questionnaireScores);
              setCalculatedMultiple(restoredState.calculatedMultiple);
              setMultipleCategory(restoredState.multipleCategory);
              setTotalScore(restoredState.totalScore);
              setUseQuestionnaireMultiple(Boolean(restoredState.useQuestionnaireMultiple));
              setSelectedYears(restoredState.selectedYears?.map((year) => ({
                ...year,
                periodDate: year.periodDate
                  ? new Date(year.periodDate)
                  : new Date(DEFAULT_PERIOD_DATES[year.type]),
              })) || defaultFinancialColumns());
              setFinancialData(restoredState.financialData || {});
              setSuperRate(restoredState.superRate ?? 0.12);
              setOwnerSalaryData(restoredState.ownerSalaryData || {});
              setAddbacks(restoredState.addbacks || [
                { id: "1", reason: "", customReason: "", values: {} },
                { id: "2", reason: "", customReason: "", values: {} },
                { id: "3", reason: "", customReason: "", values: {} },
              ]);
              setAssets(restoredState.assets || {});
              setLiabilities(restoredState.liabilities || {});
              setTotalDebt(restoredState.totalDebt || "");
              setCashEquivalents(restoredState.cashEquivalents || "");
              setOpenSections(restoredState.openSections || { 1: true, 2: false, 3: false, 4: false, 5: false });
              setDraftSaveStatus("Your saved valuation draft is ready to continue.");
            } else {
              setDraftSaveStatus(remoteDraft ? "Your latest draft is on this device." : "Your account is ready to save a draft.");
            }
            if (activeDraftOwnerRef.current === user.id) {
              setDraftReadyOwnerId(user.id);
              setDraftSyncReadyOwnerId(user.id);
            }
          } catch {
            // Local drafts remain available if the network or API is temporarily unavailable.
            setDraftSaveStatus("Could not load the account draft. Saved data was left untouched; reload to try again.");
            if (activeDraftOwnerRef.current === user.id) setDraftReadyOwnerId(user.id);
          }
        } else {
          setDraftSaveStatus("Drafts are saved on this device only. Sign in with paid access to sync across devices.");
        }

        // Restore logo from base64 if present
        if (initialState?.companyLogoData && initialState?.companyLogoName && initialState?.companyLogoType) {
          try {
            const response = await fetch(initialState.companyLogoData);
            const blob = await response.blob();
            const file = new File([blob], initialState.companyLogoName, { type: initialState.companyLogoType });
            setCompanyLogo(file);
          } catch (error) {
            console.error("Failed to restore logo:", error);
          }
        }

        // Only check terms for authenticated users
        if (isAuthenticated && user) {
          // For authenticated users, check database
          if (user.termsAccepted) {
            setTermsAccepted(true);
            setHasCheckedTerms(true);
            if (initialState) {
              console.log("Calculator data restored from localStorage");
              toast.success("Your previous data has been restored");
            }
          } else {
            // User hasn't accepted terms in database - show modal
            setShowTermsDialog(true);
            setHasCheckedTerms(true);
          }
        } else {
          // For unauthenticated users, no terms check needed
          setTermsAccepted(true);
          setHasCheckedTerms(true);
          if (initialState) {
            console.log("Calculator data restored from localStorage");
          }
        }
      } catch (error) {
        console.error("Failed to initialize calculator:", error);
        setHasCheckedTerms(true);
      } finally {
        setHasRestoredData(true);
        // Allow saving after initialization is complete
        setTimeout(() => setIsInitialMount(false), 100);
      }
    };

    if (isAuthentiating) return;
    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthentiating, isAuthenticated, hasCalculatorAccess, user?.id]);

  // Clear localStorage after successful download
  const clearSavedData = () => {
    try {
      localStorage.removeItem(CALCULATOR_STORAGE_KEY);
      localStorage.removeItem(CALCULATOR_TIMESTAMP_KEY);
    } catch (error) {
      console.error("Failed to clear calculator state:", error);
    }
  };

  // ============================================
  // AUTHENTICATION CHECK - Allow unauthenticated access
  // ============================================

  // No redirect - allow everyone to access calculator
  // Paywall will be shown when trying to view valuation results

  // ============================================
  // LOADING STATE
  // ============================================

  // Show loading state while restoring data (no auth check needed)
  if (!hasRestoredData || !hasCheckedTerms) {
    return (
      <div className="min-h-screen bg-linear-to-b from-blue-50 via-white to-white">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600">Loading calculator...</p>
          </div>
        </div>
      </div>
    );
  }

  // Handle terms acceptance
  const handleAcceptTerms = async () => {
    if (!termsAccepted) {
      toast.error("Please accept the terms and conditions to continue");
      return;
    }

    try {
      // Only authenticated users need to accept terms
      if (isAuthenticated) {
        const response = await ApiClient.acceptTerms();

        if (response.success) {
          setShowTermsDialog(false);
          toast.success("Terms and conditions accepted successfully!");
          await queryClient.refetchQueries({ queryKey: ["auth"] });

          // Restore saved data after accepting terms
          try {
            const savedState = localStorage.getItem(CALCULATOR_STORAGE_KEY);
            if (savedState) {
              const parsed: CalculatorState = JSON.parse(savedState);

              setCompanyName(parsed.companyName || "");
              setAcn(parsed.acn || "");
              setAbn(parsed.abn || "");
              setStartedYear(parsed.startedYear || "");
              setEmployees(parsed.employees || "");
              setStage(parsed.stage || "startup");
              setValuationReason(normalizeValuationPurpose(parsed.valuationReason));
              setCountry(parsed.country || "australia");
              setIndustry(parsed.industry || "retail");
              setCustomMultiple(parsed.customMultiple || "3");
              setQuestionnaireScores(
                parsed.questionnaireScores || {
                  ownerDependence: 0,
                  recurringRevenue: 0,
                  customerConcentration: 0,
                  managementDepth: 0,
                  growthRate: 0,
                  competitiveAdvantage: 0,
                  revenueDiversification: 0,
                  systemsScalability: 0,
                  marginStability: 0,
                  externalRisk: 0,
                },
              );
              setCalculatedMultiple(parsed.calculatedMultiple);
              setMultipleCategory(parsed.multipleCategory);
              setTotalScore(parsed.totalScore);
              setUseQuestionnaireMultiple(parsed.useQuestionnaireMultiple || false);
              if (parsed.selectedYears && Array.isArray(parsed.selectedYears) && parsed.selectedYears.length > 0 && typeof (parsed.selectedYears[0] as unknown) !== "number") {
                setSelectedYears(
                  (parsed.selectedYears as FinancialColumn[]).slice(0, 4).map((col) => ({
                    ...col,
                    periodDate: col.periodDate ? new Date(col.periodDate) : new Date(DEFAULT_PERIOD_DATES[col.type]),
                  })),
                );
              }
              setFinancialData(parsed.financialData || {});
              setAddbacks(
                parsed.addbacks || [
                  { id: "1", reason: "", values: {} },
                  { id: "2", reason: "", values: {} },
                  { id: "3", reason: "", values: {} },
                ],
              );
              setAssets(parsed.assets || {});
              setLiabilities(parsed.liabilities || {});

              // Restore logo from base64
              if (parsed.companyLogoData && parsed.companyLogoName && parsed.companyLogoType) {
                try {
                  const response = await fetch(parsed.companyLogoData);
                  const blob = await response.blob();
                  const file = new File([blob], parsed.companyLogoName, { type: parsed.companyLogoType });
                  setCompanyLogo(file);
                } catch (logoError) {
                  console.error("Failed to restore logo:", logoError);
                }
              }

              console.log("Calculator data restored after accepting terms");
              toast.success("Your previous data has been restored");
            }
          } catch (restoreError) {
            console.error("Failed to restore data after accepting terms:", restoreError);
          }
        }
      }
    } catch (error) {
      console.error("Failed to accept terms:", error);
      toast.error("Failed to accept terms. Please try again.");
    }
  };

  const handleResetInputs = async () => {
    const confirmed = window.confirm("Reset all calculator inputs and delete the saved draft for this account? This cannot be undone.");
    if (!confirmed) return;

    if (draftSaveTimerRef.current) {
      clearTimeout(draftSaveTimerRef.current);
      draftSaveTimerRef.current = null;
    }
    try {
      if (draftSavePromiseRef.current) await draftSavePromiseRef.current.catch(() => undefined);
      if (isAuthenticated) await CalculatorDraftAPI.clear();
    } catch {
      toast.error("The saved draft could not be reset. Please try again.");
      return;
    }

    skipNextDraftSaveRef.current = true;
    for (const key of [CALCULATOR_STORAGE_KEY, CALCULATOR_TIMESTAMP_KEY, CALCULATOR_OWNER_KEY, "intaleks_retail_valuation_document_id", RETAIL_DOCUMENT_OWNER_KEY, "companyLogo"]) {
      localStorage.removeItem(key);
    }
    setCompanyName("");
    setAcn("");
    setAbn("");
    setStartedYear("");
    setEmployees("");
    setStage("");
    setValuationReason("");
    setCompanyLogo(null);
    setCountry("australia");
    setIndustry("");
    setCustomMultiple("");
    setQuestionnaireScores({
      ownerDependence: 0,
      recurringRevenue: 0,
      customerConcentration: 0,
      managementDepth: 0,
      growthRate: 0,
      competitiveAdvantage: 0,
      revenueDiversification: 0,
      systemsScalability: 0,
      marginStability: 0,
      externalRisk: 0,
    });
    setCalculatedMultiple(undefined);
    setMultipleCategory(undefined);
    setTotalScore(undefined);
    setUseQuestionnaireMultiple(false);
    setSelectedYears(defaultFinancialColumns());
    setFinancialData({});
    setSuperRate(0.12);
    setOwnerSalaryData({});
    setAddbacks([
      { id: "1", reason: "", customReason: "", values: {} },
      { id: "2", reason: "", customReason: "", values: {} },
      { id: "3", reason: "", customReason: "", values: {} },
    ]);
    setAssets({});
    setLiabilities({});
    setTotalDebt("");
    setCashEquivalents("");
    setOpenSections({ 1: true, 2: false, 3: false, 4: false, 5: false });
    setShowValuationReport(false);
    setServerCalculatedValues(null);
    setActiveRetailCorrectionDocumentId(null);
    setRetailCompanyIdentifiersLocked(false);
    setDraftSaveStatus("Draft reset");
    toast.success("Calculator inputs and saved draft reset.");
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-blue-50 via-white to-white">
      <Navbar />

      {/* Hero Section */}
      <section className="px-4 py-12 text-center">
        <h1 className="mx-auto max-w-[660px] text-[clamp(30px,4vw,40px)] font-extrabold leading-[1.15] text-[#0f2540]">
          Don&apos;t pay thousands. Don&apos;t wait
          <br />
          months.
          <br />
          Get your business value today.
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[17px] leading-relaxed text-[#45576a]">
          In five short steps, you&apos;ll have a professional valuation of your business.
        </p>
      </section>

      {/* Preparation checklist from the Valuator page preview */}
      <section
        aria-labelledby="ready-title"
        className="mx-auto mb-4 w-[calc(100%-2rem)] max-w-[1100px] rounded-[16px] border border-[#d3e0f2] bg-white p-5 shadow-[0_18px_42px_rgba(15,37,64,0.12)] sm:w-[calc(100%-3rem)] sm:p-7 md:p-8"
      >
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[12px] bg-[#4b8df8] text-white" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" />
              <path d="m9 14 2 2 4-4" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2563eb]">
              Before you start
            </p>
            <h2 id="ready-title" className="mt-0.5 text-xl font-extrabold leading-tight text-[#0f2540]">
              Have these ready
            </h2>
          </div>
        </div>

        <ol className="mt-5 grid list-none grid-cols-1 gap-3 p-0 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-2">
          {[
            "Profit and loss statements for the last 3 financial years",
            "Current balance sheet and estimated market value of your assets, e.g. motor vehicles and equipment",
            "What you pay yourself (owner wages)",
            "Private expenses and cash drawings paid through the business",
          ].map((item, index) => (
            <li key={item} className="flex min-h-[58px] items-center gap-3 rounded-[12px] bg-[#102947] px-3.5 py-3 text-[15px] font-medium leading-snug text-white shadow-[0_5px_12px_rgba(15,37,64,0.18)]">
              <span className="flex h-[34px] w-[34px] flex-none items-center justify-center rounded-full bg-[#4b8df8] text-base font-extrabold text-[#0f2540]">
                {index + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>

        <p className="mt-4 text-sm leading-relaxed text-[#45576a]">
          <span className="font-semibold text-[#14263a]">With these to hand, it takes about five minutes.</span>{" "}
          Owner wages and private expenses are added back to show what the business really earns.
        </p>
      </section>
      {/* Step Progress */}
      <div className="max-w-4xl mx-auto px-4">
        <StepProgress steps={steps} currentStep={activeStep} completedSteps={completedSteps} maxNavigableStep={currentStep} onStepClick={navigateToStep} />
      </div>

      <div className="max-w-4xl mx-auto px-4 pt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-500" role="status">{draftSaveStatus}</p>
        <Button type="button" variant="outline" size="sm" onClick={handleResetInputs} className="self-end sm:self-auto">
          <RotateCcw className="mr-2 h-4 w-4" /> Reset inputs
        </Button>
      </div>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pb-16 space-y-4">
        {/* Only the active step is shown. Continue controls the progression. */}
        {openSections[1] && <div id="valuator-step-1"><AccordionSection title="Company Questionnaire" stepNumber={1} isOpen>
          <CompanyQuestionnaire companyName={companyName} onCompanyNameChange={setCompanyName} acn={acn} onAcnChange={setAcn} abn={abn} onAbnChange={setAbn} companyIdentifiersLocked={retailCompanyIdentifiersLocked} startedYear={startedYear} onStartedYearChange={setStartedYear} employees={employees} onEmployeesChange={setEmployees} stage={stage} onStageChange={setStage} valuationReason={valuationReason} onValuationReasonChange={setValuationReason} logo={companyLogo} onLogoChange={setCompanyLogo} />
          <div className="mt-6">
            <CountryIndustrySelector country={country} industry={industry} customMultiple={customMultiple} onCountryChange={setCountry} onIndustryChange={setIndustry} onCustomMultipleChange={setCustomMultiple} />
            <div className="bg-blue-50 p-4 rounded-lg mt-4">
              <p className="text-sm text-gray-600">
                Based on your selection, the default valuation multiple is: <span className="font-bold text-blue-600">{customMultiple || baseIndustryMultiple}x</span>
              </p>
              {useQuestionnaireMultiple && calculatedMultiple && (
                <p className="text-sm text-green-600 mt-2 font-semibold">
                  ✓ Using your calculated multiple: <span className="font-bold">{calculatedMultiple.toFixed(2)}x</span> from Business Strength Assessment
                </p>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <Button className="bg-[#0d1117] hover:bg-[#1c2530]" onClick={() => continueToStep(1, isStep1Complete)}>Continue</Button>
            </div>
          </div>
        </AccordionSection></div>}

        {/* STEP 2: Business Strength Questionnaire */}
        {openSections[2] && <div id="valuator-step-2"><AccordionSection title="Business Strength Assessment" stepNumber={2} isOpen>
          <ValuationQuestionnaire scores={questionnaireScores} onScoresChange={setQuestionnaireScores} onCalculate={handleCalculateMultiple} isCalculating={calculatePreviewMutation.isPending} calculatedMultiple={calculatedMultiple} totalScore={totalScore} category={multipleCategory} />
          <div className="flex justify-between mt-6"><Button variant="ghost" onClick={() => setOpenSections({ 1: true, 2: false })}>Back</Button><Button className="bg-[#0d1117] hover:bg-[#1c2530]" onClick={() => continueToStep(2, isStep2Complete)}>Continue</Button></div>
        </AccordionSection></div>}

        {/* STEP 3: Asset Method */}
        {openSections[3] && <div id="valuator-step-3"><AccordionSection title="Asset Method" stepNumber={3} isOpen>
          <div className="relative">
            <AssetMethod
              assets={assets}
              liabilities={liabilities}
              onAssetChange={(key, value) => setAssets((prev) => ({ ...prev, [key]: value }))}
              onLiabilityChange={(key, value) => setLiabilities((prev) => ({ ...prev, [key]: value }))}
              disabled={false}
              country={country}
              currencySymbol={currencySymbol}
            />

            {/* Sign Up Banner for Unauthenticated Users */}
            {!isAuthenticated && (
              <div className="mt-6 bg-linear-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white text-center">
                <div className="flex flex-col items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <h3 className="text-xl font-semibold mb-2">Log In Required</h3>
                  <p className="text-blue-100 mb-4 max-w-md">Log In and continue your business valuation</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button className="bg-white text-blue-600 hover:bg-blue-50" onClick={() => router.push("/login?returnUrl=/calculator")}>
                      Sign In
                    </Button>
                    <Button className="border-white text-white" onClick={() => router.push("/signup?returnUrl=/calculator")}>
                      Sign Up
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-between mt-6"><Button variant="ghost" onClick={() => setOpenSections({ 2: true, 3: false })}>Back</Button><Button className="bg-[#0d1117] hover:bg-[#1c2530]" onClick={() => continueToStep(3, isStep3Complete)}>Continue</Button></div>
        </AccordionSection></div>}

        {/* STEP 4: Profit Method */}
        {openSections[4] && <div id="valuator-step-4"><AccordionSection title="Profit Method" stepNumber={4} isOpen>
          <div className="relative">
            <>
              <FinancialInfoSelector columns={selectedYears} onColumnsChange={setSelectedYears} disabled={false} />

                <div className="mt-6">
                  <FinancialDataTable
                    title="ACCOUNTING PROFIT AND LOSS"
                    metrics={financialMetrics}
                    years={financialYears}
                    values={displayFinancialData}
                    onChange={handleFinancialDataChange}
                    calculatedRow={{
                      label: "EBIT CALCULATED",
                      values: ebitValues,
                    }}
                    disabled={false}
                    currencySymbol={currencySymbol}
                    currencyCode={currencyCode}
                  />
                </div>

                <div className="mt-6">
                  <OwnersSalaryTable
                    financialYears={financialYears}
                    ownerSalaryData={ownerSalaryData}
                    onChange={handleOwnerSalaryChange}
                    superRate={superRate}
                    onSuperRateChange={setSuperRate}
                    disabled={false}
                    currencySymbol={currencySymbol}
                    currencyCode={currencyCode}
                  />
                </div>

                <div className="mt-6">
                  <AddbacksTable addbacks={addbacks} financialYears={financialYears} onAddbackChange={handleAddbackChange} onAddAddback={handleAddAddback} onRemoveAddback={handleRemoveAddback} totalValuesByYear={Object.fromEntries(financialYears.map((year) => [year, (totalGeneralAddbacksByYear[year] || 0).toLocaleString()]))} adjustedEbitByYear={adjustedEbitByYear} disabled={false} currencySymbol={currencySymbol} currencyCode={currencyCode} />
                </div>

                {/* Adjusted EBIT Calculation Breakdown */}
                <div className="mt-6 border border-blue-300 rounded-lg overflow-hidden">
                  <div className="bg-blue-500 px-4 py-3">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wide">Adjusted EBIT Calculation</h3>
                  </div>
                  <div className="p-4 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {financialYears.map((year) => {
                        const ebit = calculatedMetrics[year]?.ebit || 0;
                        const salaryAdj = netOwnerSalaryAdjustmentByYear[year] || 0;
                        const generalAddbacks = totalGeneralAddbacksByYear[year] || 0;
                        const adjustedEbit = adjustedEbitByYear[year] || 0;

                        return (
                          <div key={year} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                            <div className="text-sm font-semibold text-gray-700 mb-3 text-center">{year}</div>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-600">EBIT:</span>
                                <span className="font-medium text-gray-900">{formatCurrency(ebit, currencyCode)}</span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-600">± Owner Salary Adj:</span>
                                <span className={`font-medium ${salaryAdj >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                                  {salaryAdj >= 0 ? '+' : ''}{formatCurrency(salaryAdj, currencyCode)}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-gray-600">+ General Addbacks:</span>
                                <span className="font-medium text-gray-900">{formatCurrency(generalAddbacks, currencyCode)}</span>
                              </div>
                              <div className="border-t border-gray-300 pt-2 mt-2">
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-blue-700">= Adjusted EBIT:</span>
                                  <span className="font-bold text-blue-700">{formatCurrency(adjustedEbit, currencyCode)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Equity Value Calculation — China & Indonesia only */}
                {(country.toLowerCase() === "china" || country.toLowerCase() === "indonesia") && (
                  <div className="mt-6 border border-blue-300 rounded-lg overflow-hidden">
                    <div className="bg-blue-500 px-4 py-3">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wide">Equity Value Calculation</h3>
                    </div>
                    <div className="p-4 space-y-3 bg-white">
                      <div className="grid grid-cols-2 gap-4 items-center">
                        <span className="text-sm text-gray-700">Total Debt</span>
                        <input type="number" value={totalDebt} onChange={(e) => setTotalDebt(e.target.value)} placeholder="0" disabled={false} className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 items-center">
                        <span className="text-sm text-gray-700">Cash &amp; Equivalents</span>
                        <input type="number" value={cashEquivalents} onChange={(e) => setCashEquivalents(e.target.value)} placeholder="0" disabled={false} className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 items-center bg-gray-900 rounded-md px-4 py-3 mt-2">
                        <span className="text-sm font-bold text-white">Equity Value</span>
                        <span className="text-sm text-gray-300 text-right">
                          Enterprise Value (EV) &minus; Total Debt + Cash &amp; Equivalents
                          <span className="block font-bold text-white mt-1">
                            {currencySymbol}
                            {equityValue.toLocaleString()}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                )}
            </>
          </div>
          <div className="flex justify-between mt-6"><Button variant="ghost" onClick={() => setOpenSections({ 3: true, 4: false })}>Back</Button><Button className="bg-[#0d1117] hover:bg-[#1c2530]" onClick={() => continueToStep(4, isStep4Complete)}>View valuation</Button></div>
        </AccordionSection></div>}

        {/* STEP 5: Download */}
        {openSections[5] && <div id="valuator-step-5"><AccordionSection title="Download Valuation Document (PDF)" stepNumber={5} isOpen>
          <div className="py-6 space-y-6">
            <div>
              <Button variant="ghost" onClick={() => setOpenSections({ 4: true, 5: false })}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Profit Method
              </Button>
            </div>
            {/* Comprehensive Valuation Summary Card */}
            <ValuationSummaryCard
              companyName={companyName}
              country={country}
              industry={industry}
              averageSales={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.averageSales : financialYears.reduce((sum, year) => sum + parseFloat((financialData?.sales?.[year] as string) || "0"), 0) / financialYears.length}
              averageCOGS={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.averageCOGS : financialYears.reduce((sum, year) => sum + parseFloat((financialData?.cogs?.[year] as string) || "0"), 0) / financialYears.length}
              averageEbit={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.averageEbit : financialYears.reduce((sum, year) => sum + (calculatedMetrics[year]?.ebit || 0), 0) / financialYears.length}
              averageAddbacks={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.averageAddbacks : financialYears.reduce((sum, year) => sum + (totalAddbacksByYear[year] || 0), 0) / financialYears.length}
              adjustedEbit={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.adjustedEbit : averageAdjustedEbit}
              valuationMultiple={serverCalculatedValues?.method === "profit" ? serverCalculatedValues.valuationMultiple : effectiveProfitMultiple}
              profitFinalValuation={serverCalculatedValues?.finalValuation ?? profitFinalValuation}
              totalAssets={Object.entries(assets).filter(([k]) => k.endsWith("_fmv")).reduce((sum, [, val]) => sum + (parseFloat(val) || 0), 0)}
              totalLiabilities={Object.entries(liabilities).filter(([k]) => k.endsWith("_fmv")).reduce((sum, [, val]) => sum + (parseFloat(val) || 0), 0)}
              netAssetValueBV={assetMethodValues.bookValue}
              netAssetValueFMV={assetMethodValues.fairMarketValue}
              assetFinalValuation={assetFinalValuation}
              questionnaireScore={totalScore}
              questionnaireCategory={multipleCategory}
              isAuthenticated={isAuthenticated}
              hasActiveSubscription={hasCalculatorAccess}
              showReport={showValuationReport}
              onShowReport={handleShowReport}
            />

            {/* Equity Value Card — China & Indonesia only */}
            {(country.toLowerCase() === "china" || country.toLowerCase() === "indonesia") && (
              <div className="bg-linear-to-br from-blue-50 to-white border-2 border-blue-200 rounded-xl p-5 shadow-lg">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-4">China &amp; Indonesia Only — Equity Value Calculation</p>
                {/* Equity Value Result */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-gray-800">= Equity Value</span>
                      {/* <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-medium">NEW FINAL OUTPUT</span> */}
                    </div>
                    <p className="text-3xl font-bold text-orange-500 mb-1">
                      {currencySymbol}
                      {equityValue.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      EV ({currencySymbol}
                      {(serverCalculatedValues?.finalValuation ?? profitFinalValuation).toLocaleString()}) &minus; Total Debt ({currencySymbol}
                      {(parseFloat(totalDebt) || 0).toLocaleString()}) + Cash ({currencySymbol}
                      {(parseFloat(cashEquivalents) || 0).toLocaleString()})
                    </p>
                  </div>
                  <span className="text-4xl">📊</span>
                </div>
              </div>
            )}

            <div className="text-center">
              {!isStep4Complete ? (
                <p className="text-amber-600 mb-4">Please complete all previous steps before downloading.</p>
              ) : !isAuthenticated ? (
                <>
                  <p className="text-gray-600 mb-4">Please log in to download your valuation report.</p>
                  <Button className="bg-blue-500 hover:bg-blue-600" size="lg" onClick={() => router.push("/login?returnUrl=/calculator")}>
                    <LogIn className="w-4 h-4 mr-2" />
                    Log in to Download
                  </Button>
                </>
              ) : !hasCalculatorAccess ? (
                <>
                  <div className="mb-6 p-6 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        {hasCouponAccess && couponUsed ? (
                          <>
                            <h4 className="font-semibold text-gray-900 mb-2">Coupon Already Used</h4>
                            <p className="text-gray-600 mb-4">Your one-time coupon access has been used. Purchase another $495 valuation to create a report for a different business.</p>
                            <Button className="bg-blue-500 hover:bg-blue-600" onClick={() => router.push("/#pricing")}>
                              View Valuation Options
                            </Button>
                          </>
                        ) : (
                          <>
                            <h4 className="font-semibold text-gray-900 mb-2">Premium Feature</h4>
                            <p className="text-gray-600 mb-4">Purchase one $495 valuation to generate a report. Corrections to that report are included; each additional business valuation requires a separate purchase.</p>
                            <div className="flex flex-col sm:flex-row gap-3">
                              <Button className="bg-blue-500 hover:bg-blue-600" onClick={() => router.push("/#pricing")}>
                                View Valuation Options
                              </Button>
                              {subscriptionStatus && subscriptionStatus !== "NONE" && (
                                <Button variant="outline" onClick={() => router.push("/settings")}>
                                  Manage Subscription
                                </Button>
                              )}
                            </div>
                            <CouponRedeemForm />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  {!hasCouponAccess && subscriptionStatus && subscriptionStatus !== "NONE" && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-sm text-amber-800">
                        {subscriptionStatus === "CANCELED" && "Your subscription has been canceled. Renew to regain access to downloads."}
                        {subscriptionStatus === "PAST_DUE" && "Your subscription payment is past due. Please update your payment method to continue downloading."}
                        {subscriptionStatus === "INCOMPLETE" && "Your subscription setup is incomplete. Please complete the payment process to download reports."}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <p className="text-gray-600 mb-4">Your valuation report is ready. It includes all financial data, calculations, and the selected valuation method.</p>
                  <Button className="bg-black hover:bg-gray-800" size="lg" onClick={handleDownloadPDF} disabled={isDownloading}>
                    {isDownloading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                    Download Valuation Document
                  </Button>
                </>
              )}
            </div>

          </div>
        </AccordionSection></div>}

        {/* Subscribers can browse their history; retail buyers can access their paid reports. */}
        {isAuthenticated && (hasActiveSubscription || hasRetailValuationAccess) && (
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="previous-valuations-title">
            <div className="mb-4">
              <h2 id="previous-valuations-title" className="text-lg font-semibold text-gray-900">My previous valuations</h2>
              <p className="mt-1 text-sm text-gray-600">View or download reports you have created before.</p>
              {user?.retailValuationEnabled && Number((user as { retailValuationCredits?: number }).retailValuationCredits || 0) > 0 && (
              <Button className="mt-3" variant="outline" onClick={async () => {
                try {
                  await CalculatorDraftAPI.clear();
                } catch {
                  toast.error("The previous draft could not be cleared. Please try again.");
                  return;
                }
                  localStorage.removeItem("intaleks_retail_valuation_document_id");
                  localStorage.removeItem(RETAIL_DOCUMENT_OWNER_KEY);
                  localStorage.removeItem(CALCULATOR_STORAGE_KEY);
                  localStorage.removeItem(CALCULATOR_TIMESTAMP_KEY);
                localStorage.removeItem(CALCULATOR_OWNER_KEY);
                  window.location.reload();
                }}>Start another purchased valuation</Button>
              )}
            </div>
            <ValuationDocumentList
              retailValuationEnabled={user?.retailValuationEnabled}
              onEditDocument={(doc) => {
                if (!doc.inputData || typeof doc.inputData !== "object") return;
                localStorage.setItem(CALCULATOR_STORAGE_KEY, JSON.stringify(doc.inputData));
                localStorage.setItem(CALCULATOR_TIMESTAMP_KEY, Date.now().toString());
                localStorage.setItem(CALCULATOR_OWNER_KEY, user?.id || "guest");
                localStorage.setItem("intaleks_retail_valuation_document_id", doc.id);
                if (user?.id) localStorage.setItem(RETAIL_DOCUMENT_OWNER_KEY, user.id);
                window.location.reload();
              }}
              onViewDocument={(doc) => {
                if (doc.fileUrl) {
                  window.open(doc.fileUrl, "_blank", "noopener,noreferrer");
                } else {
                  toast.error("Document URL not available");
                }
              }}
              onDownloadDocument={(doc) => {
                if (doc.fileUrl) {
                  const link = document.createElement("a");
                  link.href = doc.fileUrl;
                  link.download = `${doc.companyName}-valuation.pdf`;
                  link.rel = "noopener noreferrer";
                  link.click();
                  toast.success("Document downloaded successfully");
                } else {
                  toast.error("Document URL not available");
                }
              }}
            />
          </section>
        )}
      </main>

      <section className="border-t border-gray-200 bg-white px-4 py-14 sm:py-18" aria-labelledby="calculator-content-heading">
        <div className="mx-auto max-w-5xl space-y-10 text-gray-700">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-blue-600">Business valuation guidance</p>
            <h2 id="calculator-content-heading" className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Business Valuation Methods in Australia Explained</h2>
            <p className="mt-4 max-w-4xl leading-relaxed">
              Common business valuation methods in Australia include asset-based valuation, capitalised earnings and discounted cash flow. Each approach suits different situations. The Intaleks calculator compares Asset and Profit methods, using your business information, industry benchmarks and business-strength factors to explain the estimate.
            </p>
            <p className="mt-4 max-w-4xl leading-relaxed">
              The starting point is understanding what the business earns. That means reviewing normalised earnings, owner wages, private expenses and cash withdrawals. Read more about <Link href="/" className="font-semibold text-blue-700 underline underline-offset-2">how Intaleks values Australian businesses</Link>.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">What You Get With Your Valuation</h2>
            <p className="mt-4 max-w-4xl leading-relaxed">
              Your PDF report brings together the Asset and Profit results, inputs and key factors behind the estimate. It is designed to help you understand your business value and prepare for discussions with an adviser, buyer or partner.
            </p>
            <p className="mt-4 max-w-4xl leading-relaxed">
              The one-off fee is $495 AUD for one business valuation. Corrections to that valuation are included; each additional business requires another purchase. You can <Link href="/about" className="font-semibold text-blue-700 underline underline-offset-2">learn about Aleks&apos;s 26 years valuing Australian businesses</Link> or <Link href="/valuation-sample.pdf" className="font-semibold text-blue-700 underline underline-offset-2" target="_blank" rel="noopener noreferrer">view a sample valuation report</Link> before you start.
            </p>
          </div>

          <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950">
            Intaleks reports are automated estimates for guidance only. They are not certified valuations or legal, financial or tax advice, and must not be used for court or regulatory proceedings. Obtain a qualified independent valuation for those purposes.
          </p>
        </div>
      </section>

      {/* Footer */}
      <Footer />

      {/* Terms and Conditions Dialog */}
      <Dialog
        open={showTermsDialog}
        onOpenChange={(open) => {
          // Prevent closing without accepting
          if (!open && !termsAccepted) {
            toast.error("You must accept the terms and conditions to use the Valuator");
            return;
          }
          setShowTermsDialog(open);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Terms and Conditions</DialogTitle>
            <DialogDescription>Please read and accept our terms and conditions before using the Intaleks Valuator.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="prose prose-sm max-w-none">
              <h3 className="font-semibold text-gray-900">Intaleks – Online Business Valuation Software Platform</h3>

              <h4 className="font-semibold text-gray-900 mt-4">1. Introduction</h4>
              <p className="text-gray-600">These Terms and Conditions govern access to and use of the valuation software platform operated by Perth Business Evaluators Pty Ltd (ABN: 51 622 231 832) trading as Intaleks. By using the Platform, you agree to be bound by these Terms.</p>

              <h4 className="font-semibold text-gray-900 mt-4">2. Nature of the Service</h4>
              <p className="text-gray-600">The Platform provides automated business valuation estimates generated using algorithms, data sources, and user inputs. Estimates are computer-generated, model-based, and dependent on input quality. The Platform does not provide certified valuations or legal, financial, taxation, accounting, or investment advice.</p>

              <h4 className="font-semibold text-gray-900 mt-4">3. Disclaimer – Guidance Only</h4>
              <p className="text-gray-600">
                <strong>Valuation outputs are informational guides only and cannot be used for legal proceedings, tax matters, regulatory submissions, or as certified valuations.</strong> Users must obtain a qualified, independent valuation for legal or commercial purposes.
              </p>

              <h4 className="font-semibold text-gray-900 mt-4">4. User Responsibilities</h4>
              <p className="text-gray-600">Users agree to provide accurate information, have legal authority to provide data, use the Platform lawfully, and not misuse or reverse engineer the Platform.</p>

              <h4 className="font-semibold text-gray-900 mt-4">5. Accuracy and Limitations</h4>
              <p className="text-gray-600">Valuations are estimates only. No guarantees are made regarding accuracy, completeness, reliability, or suitability. Results may be affected by market conditions, poor inputs, or model assumptions.</p>

              <h4 className="font-semibold text-gray-900 mt-4">6. Limitation of Liability</h4>
              <p className="text-gray-600">The Platform is provided &quot;as is.&quot; The Company is not liable for financial losses, business interruptions, indirect damages, or decisions based on valuation outputs. Liability is limited to fees paid for relevant services.</p>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-gray-700">
                  <strong>⚠️ Important Legal Notice:</strong> The Platform provides automated valuation estimates only and is not a certified valuation and cannot be used for legal, tax, court, or regulatory purposes.
                </p>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-gray-700">
                  For complete terms and conditions, please visit our{" "}
                  <Link href="/terms" target="_blank" className="text-blue-600 hover:underline">
                    Terms and Conditions page
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3 pt-4 border-t">
              <Checkbox id="terms-accept" checked={termsAccepted} onCheckedChange={(checked) => setTermsAccepted(checked === true)} />
              <label htmlFor="terms-accept" className="text-sm text-gray-700 cursor-pointer leading-relaxed">
                I have read and agree to the{" "}
                <Link href="/terms" target="_blank" className="text-blue-600 hover:underline">
                  Terms and Conditions
                </Link>{" "}
                and{" "}
                <Link href="/privacy" target="_blank" className="text-blue-600 hover:underline">
                  Privacy Policy
                </Link>
                . I understand that valuations are estimates only and cannot be used for legal, tax, or regulatory purposes.
              </label>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={handleAcceptTerms} disabled={!termsAccepted} className="bg-blue-500 hover:bg-blue-600">
              Accept and Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
