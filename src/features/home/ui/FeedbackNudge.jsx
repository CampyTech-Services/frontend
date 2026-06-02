import { useEffect, useState } from "react";
import { Lightbulb, Send, X } from "lucide-react";
import { submitFeatureFeedback } from "../services/homeApi";

const storageKey = "campytech-feedback-nudge-dismissed";

export function FeedbackNudge() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (window.sessionStorage.getItem(storageKey)) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setVisible(true), 45000);
    return () => window.clearTimeout(timeout);
  }, []);

  function dismiss() {
    window.sessionStorage.setItem(storageKey, "true");
    setVisible(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (message.trim().length < 3) {
      setError("Please enter a little more detail.");
      return;
    }

    setSending(true);

    try {
      await submitFeatureFeedback({
        name: "Site visitor",
        email: email || undefined,
        title: "Timed site feedback",
        category: "User experience",
        message,
        useCase: "Feedback shown after spending time on the site",
      });
      setSent(true);
      window.setTimeout(dismiss, 1600);
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          submitError?.message ||
          "Unable to send feedback right now.",
      );
    } finally {
      setSending(false);
    }
  }

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] w-[calc(100vw-2.5rem)] max-w-sm rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-[0_24px_80px_rgba(15,23,42,0.2)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
            <Lightbulb className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-black text-slate-950">
              How is CampyTech feeling?
            </p>
            <p className="text-xs text-slate-500">One quick note helps.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close feedback"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {sent ? (
        <p className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          Thank you. Feedback received.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            required
            rows={3}
            placeholder="What should feel better?"
            className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
          />
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email (optional)"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-100"
          />
          {error ? (
            <p className="rounded-2xl bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-700">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={sending || message.trim().length < 3}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{sending ? "Sending..." : "Send feedback"}</span>
          </button>
        </form>
      )}
    </div>
  );
}
