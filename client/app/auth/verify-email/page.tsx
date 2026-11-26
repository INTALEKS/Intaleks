"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import AuthFormLayout from "@/components/general-ui/AuthFormLayout";
import { ApiClient } from "@/app/services/api";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const sendFailed = searchParams.get("sendFailed") === "1";

  const resend = async () => {
    if (!email.trim()) {
      setFeedback("Enter the email address you signed up with.");
      return;
    }
    setSending(true);
    setFeedback("");
    try {
      const result = await ApiClient.resendVerificationEmail(email.trim());
      setFeedback(result.message || "A new verification email has been sent.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Could not resend the email. Please try again later.");
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthFormLayout title="Verify your email">
      <div className="flex flex-col items-center gap-y-6 text-center">
        {/* Email icon */}
        <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
          <Mail className="w-10 h-10 text-blue-500" />
        </div>

        {/* Message */}
        <div className="space-y-3">
          <h2 className="text-xl font-semibold text-gray-900">Check your email</h2>
          <p className="text-gray-600">{sendFailed ? "Your account was created, but we couldn't send the verification email." : "Enter the email address you signed up with. We'll send a verification link if the account needs verification."}</p>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            aria-label="Signup email address"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <p className="text-sm text-gray-500">Check your inbox and spam folder, then open the latest verification link.</p>
          <button type="button" onClick={resend} disabled={sending} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {sending ? "Sending…" : "Resend verification email"}
          </button>
          {feedback && <p role="status" className="text-sm text-gray-700">{feedback}</p>}
        </div>

        {/* Additional info */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-600 space-y-2">
          <p className="font-medium text-gray-900">Didn't receive the email?</p>
          <ul className="text-left space-y-1 list-disc list-inside">
            <li>Check your spam or junk folder</li>
            <li>Make sure you entered the correct email address</li>
            <li>Wait a few minutes and check again</li>
          </ul>
        </div>

        {/* Resend link */}
        <p className="text-sm text-gray-600">
          Need help?{" "}
          <a href="/contact" className="text-blue-500 hover:text-blue-600 font-medium">
            Contact support
          </a>
        </p>
      </div>
    </AuthFormLayout>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <AuthFormLayout title="Verify your email">
          <div className="flex justify-center items-center py-8">
            <Loader2 className="animate-spin text-blue-500" />
          </div>
        </AuthFormLayout>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
