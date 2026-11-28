import React, { useState } from "react";
import { Button, Card } from "@/components/ui/primitives";
import { SupportedLanguageCode } from "@/types";
import { getErrorMessage } from "@/utils/errors";

interface AuthCardProps {
  selectedCityId: string;
  language: SupportedLanguageCode;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (payload: {
    email: string;
    full_name: string;
    password: string;
    consent_dpdp: boolean;
    preferred_city_id: string;
    preferred_language: string;
  }) => Promise<void>;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

/** Sign-in and DPDP-Act-2023-compliant account registration card. */
export function AuthCard({
  selectedCityId,
  language,
  onLogin,
  onRegister,
  onSuccess,
  onError,
}: AuthCardProps) {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [consentDpdp, setConsentDpdp] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onError("");
    try {
      if (authMode === "login") {
        await onLogin(email, password);
        onSuccess("Signed in successfully.");
      } else {
        await onRegister({
          email,
          full_name: fullName,
          password,
          consent_dpdp: consentDpdp,
          preferred_city_id: selectedCityId,
          preferred_language: language,
        });
        onSuccess("Account created with DPDP Act 2023 consent.");
      }
    } catch (err) {
      onError(getErrorMessage(err, "Authentication failed."));
    }
  };

  return (
    <Card className="p-6 max-w-lg">
      <div className="flex gap-2 mb-4">
        <Button variant={authMode === "login" ? "primary" : "outline"} onClick={() => setAuthMode("login")}>
          Sign In
        </Button>
        <Button variant={authMode === "register" ? "primary" : "outline"} onClick={() => setAuthMode("register")}>
          Create Account
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 text-sm">
        {authMode === "register" && (
          <div>
            <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="auth-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
            Email Address
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700 mb-1">
            Password (min 8 characters)
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2"
          />
        </div>

        {authMode === "register" && (
          <label className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 border border-slate-200">
            <input
              type="checkbox"
              checked={consentDpdp}
              onChange={(e) => setConsentDpdp(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I consent to ClearAir AI India storing my minimal environmental preferences in compliance with the{" "}
              <strong>Digital Personal Data Protection Act, 2023</strong>. I can export or delete my data anytime.
            </span>
          </label>
        )}

        <Button type="submit" className="w-full">
          {authMode === "login" ? "Sign In" : "Register Account"}
        </Button>
      </form>
    </Card>
  );
}
