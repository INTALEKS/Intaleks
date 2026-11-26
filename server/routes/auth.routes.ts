import { Router, Request, Response } from "express";
import { AuthService } from "../services/auth";
import { authenticateToken } from "../middleware/authMiddleware";
import { registerSchema, loginSchema, validateRequest } from "../validation/authValidation";
import { CookieUtils } from "../utils/cookieUtils";
import { prisma } from "../config/db";

const router = Router();

/**
 * POST /api/auth/register - User registration
 * Requirements: 1.1, 1.3, 1.4, 1.5, 1.6, 1.7
 */
router.post("/register", validateRequest(registerSchema), async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, name, referralCode } = req.body;

    const result = await AuthService.registerUser({ email, password, firstName, lastName, name, referralCode });

    if (!result.success) {
      // Check if it's a duplicate email error (Requirement 1.2)
      if (result.message === "A user with this email already exists") {
        return res.status(409).json({
          success: false,
          error: "Conflict",
          message: result.message,
        });
      }

      return res.status(400).json({
        success: false,
        error: "Registration failed",
        message: result.message,
      });
    }

    // Don't set auth cookie - user must verify email first
    return res.status(201).json({
      success: true,
      message: result.message || "Registration successful. Please check your email to verify your account.",
      verificationEmailSent: result.verificationEmailSent ?? false,
      user: result.user,
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "An error occurred during registration",
    });
  }
});

/**
 * POST /api/auth/login - User login
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6
 */
router.post("/login", validateRequest(loginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const result = await AuthService.loginUser({ email, password });

    if (!result.success) {
      // Check for suspended account (Requirement 2.4)
      if (result.message === "Your account has been suspended") {
        return res.status(403).json({
          success: false,
          error: "Forbidden",
          message: result.message,
        });
      }

      // Return consistent error for invalid credentials (Requirements 2.2, 2.3)
      return res.status(401).json({
        success: false,
        error: "Unauthorized",
        message: "Invalid email or password",
      });
    }

    // Set HTTP-only cookie with JWT token (Requirement 2.5)
    if (result.token) {
      CookieUtils.setAuthToken(res, result.token);
    }

    // Return user profile with subscription status (Requirement 2.6)
    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: result.user,
    });
  } catch (error: any) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "An error occurred during login",
    });
  }
});

/**
 * POST /api/auth/logout - User logout
 * Requirements: 4.1, 4.2
 */
router.post("/logout", (req: Request, res: Response) => {
  try {
    // Clear the authentication cookie (Requirement 4.1)
    CookieUtils.clearAuthToken(res);

    const result = AuthService.logout();

    // Return success response (Requirement 4.2)
    return res.status(200).json(result);
  } catch (error: any) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "An error occurred during logout",
    });
  }
});

/**
 * POST /api/auth/forgot-password - Request password reset
 */
router.post("/forgot-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        message: "Email is required",
      });
    }

    const result = await AuthService.requestPasswordReset(email);

    return res.status(200).json(result);
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "An error occurred while processing your request",
    });
  }
});

/**
 * POST /api/auth/reset-password - Reset password with token
 */
router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        message: "Token and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        message: "Password must be at least 8 characters long",
      });
    }

    const result = await AuthService.resetPasswordWithToken(token, password);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "An error occurred while resetting your password",
    });
  }
});

/**
 * GET /api/auth/me - Get current user profile (protected)
 * Requirements: 3.4
 */
router.get("/me", authenticateToken, async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Unauthorized",
        message: "User not authenticated",
      });
    }

    // Fetch full user profile with subscription info
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        emailVerified: true,
        emailVerifiedAt: true,
        subscriptionStatus: true,
        currentPeriodEnd: true,
        couponAccess: true,
        couponUsed: true,
        retailValuationEnabled: true,
        retailValuationCredits: true,
        retailValuationDocumentId: true,
        termsAccepted: true,
        termsAcceptedAt: true,
        subscription: {
          select: {
            id: true,
            name: true,
            price: true,
            billingPeriod: true,
            features: true,
          },
        },
        affiliateProfile: {
          select: {
            id: true,
            status: true,
            code: true,
            company: true,
          },
        },
        referredById: true,
        professionalReferralProfile: {
          select: {
            id: true,
            code: true,
            status: true,
          },
        },
        professionalReferralApplication: {
          select: {
            id: true,
            status: true,
            feedback: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Not found",
        message: "User not found",
      });
    }

    let affiliateApplication = null;
    if (!user.affiliateProfile) {
      const appRecord = await prisma.affiliateApplication.findFirst({
        where: { email: user.email.toLowerCase().trim() },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          status: true,
        },
      });
      if (appRecord) {
        affiliateApplication = {
          id: appRecord.id,
          status: appRecord.status.toLowerCase(), // frontend maps to lower-case e.g. "pending", "approved", "rejected"
        };
      }
    }

    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      user: {
        ...user,
        affiliateApplication,
      },
    });
  } catch (error: any) {
    console.error("Get profile error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to retrieve profile",
      message: "An error occurred while retrieving profile",
    });
  }
});

/**
 * POST /api/auth/verify-email - Verify email with token
 */
router.post("/verify-email", async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        message: "Verification token is required",
      });
    }

    const result = await AuthService.verifyEmail(token);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: "Verification failed",
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    console.error("Email verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Verification failed",
      message: "An error occurred during email verification",
    });
  }
});

/**
 * POST /api/auth/resend-verification - Resend verification email
 */
router.post("/resend-verification", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        message: "Email is required",
      });
    }

    const result = await AuthService.resendVerificationEmail(email);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: "Failed to resend verification email",
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    console.error("Resend verification error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to resend verification email",
      message: "An error occurred while resending verification email",
    });
  }
});

export default router;
