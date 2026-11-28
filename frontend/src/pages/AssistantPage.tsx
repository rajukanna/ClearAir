import React, { useEffect, useState } from "react";
import { Bot, History, Send, ShieldAlert, Trash2 } from "lucide-react";
import { AssistantPreferencesCard } from "@/components/assistant/AssistantPreferencesCard";
import { AssistantResponseCard } from "@/components/assistant/AssistantResponseCard";
import { Button, Card } from "@/components/ui/primitives";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { api } from "@/services/api";
import { AssistantResponse } from "@/types";
import { getErrorMessage } from "@/utils/errors";

interface SavedChatItem {
  id: number;
  city_id: string;
  language: string;
  role: string;
  content: string;
  created_display_ist: string;
}

/** Multilingual Gemini AI environmental assistant page. */
export function AssistantPage() {
  const { selectedCityId } = useLocationContext();
  const { language, languages, t } = useLanguage();
  const { user } = useAuth();

  const [examples, setExamples] = useState<string[]>([]);
  const [question, setQuestion] = useState("");
  const [priority, setPriority] = useState<"affordability" | "convenience" | "impact">(
    user?.preferences?.priority ?? "affordability"
  );
  const [budgetInr, setBudgetInr] = useState<number>(user?.preferences?.monthly_budget_inr ?? 2000);
  const [householdSize, setHouseholdSize] = useState<number>(user?.preferences?.household_size ?? 4);
  const [commuteMethod, setCommuteMethod] = useState<string>(user?.preferences?.commute_method ?? "metro");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<Array<{ q: string; a: AssistantResponse }>>([]);
  const [savedHistory, setSavedHistory] = useState<SavedChatItem[]>([]);

  useEffect(() => {
    api
      .getAssistantExamples()
      .then((res) => setExamples(res.examples))
      .catch(() => setExamples([]));
  }, []);

  useEffect(() => {
    if (!user) {
      setSavedHistory([]);
      return;
    }
    api
      .getAssistantHistory()
      .then((res) => setSavedHistory(res.messages))
      .catch(() => setSavedHistory([]));
  }, [user]);

  const submitQuery = async (msgText: string) => {
    const trimmed = msgText.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.askAssistant({
        message: trimmed,
        city_id: selectedCityId,
        language,
        preferences: {
          priority,
          monthly_budget_inr: budgetInr,
          household_size: householdSize,
          commute_method: commuteMethod,
        },
      });
      setHistory((prev) => [{ q: trimmed, a: res }, ...prev]);
      setQuestion("");
      if (user) {
        api.getAssistantHistory().then((h) => setSavedHistory(h.messages)).catch(() => {});
      }
    } catch (err) {
      setError(getErrorMessage(err, "Failed to reach ClearAir AI Assistant."));
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    await api.clearAssistantHistory();
    setSavedHistory([]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitQuery(question);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-4">
        <AssistantPreferencesCard
          title={t.askAiTitle}
          languageNative={languages[language].native}
          priority={priority}
          householdSize={householdSize}
          budgetInr={budgetInr}
          commuteMethod={commuteMethod}
          onChangePriority={setPriority}
          onChangeHouseholdSize={setHouseholdSize}
          onChangeBudgetInr={setBudgetInr}
          onChangeCommuteMethod={setCommuteMethod}
        />

        <Card className="p-5">
          <h2 className="text-sm font-bold text-slate-900 mb-3">Example Indian Questions</h2>
          <div className="space-y-2">
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => void submitQuery(ex)}
                disabled={loading}
                className="w-full text-left rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-mint-soft hover:border-forest/40 transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="lg:col-span-8 space-y-4">
        <Card className="p-5">
          <form onSubmit={handleFormSubmit} className="space-y-3">
            <label htmlFor="assistant-input" className="block text-sm font-bold text-slate-900">
              Ask about air quality, winter smog, Diwali safety, indoor PM2.5, or commute tips
            </label>
            <div className="flex gap-2">
              <input
                id="assistant-input"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., How can I reduce PM2.5 at home on a ₹1,500 budget?"
                className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:border-forest"
              />
              <Button type="submit" disabled={loading || question.trim().length < 2}>
                <Send className="h-4 w-4" />
                {loading ? "Thinking..." : "Ask Gemini"}
              </Button>
            </div>
            {error && (
              <div role="alert" className="rounded-2xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-800">
                {error}
              </div>
            )}
          </form>

          <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-950">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              ClearAir AI offers environmental guidance only—it does not diagnose medical conditions or replace
              professional medical care. During Poor–Severe AQI episodes, follow official CPCB and local health advisories.
            </span>
          </div>
        </Card>

        {history.length === 0 ? (
          <Card className="p-8 text-center text-slate-500">
            <Bot className="mx-auto h-10 w-10 text-forest mb-2" />
            <p className="text-sm font-medium text-slate-700">
              Select an example question on the left or ask your own question above.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {history.map((item, idx) => (
              <AssistantResponseCard
                key={idx}
                question={item.q}
                response={item.a}
                outdoorLabel={t.outdoorGuidance}
              />
            ))}
          </div>
        )}

        {savedHistory.length > 0 && (
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <History className="h-4 w-4 text-forest" /> Recent Saved Session History
              </h2>
              <button
                type="button"
                onClick={() => void handleClearHistory()}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Clear History
              </button>
            </div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {savedHistory.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-50 px-3 py-2 text-xs border border-slate-100">
                  <div className="flex justify-between text-[10px] text-slate-500 mb-0.5">
                    <span className="uppercase font-bold">{m.role}</span>
                    <span>{m.created_display_ist}</span>
                  </div>
                  <p className="text-slate-800">{m.content}</p>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
