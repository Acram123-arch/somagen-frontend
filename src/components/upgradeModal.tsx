import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { X, FileText, BookOpen, Download, Shapes, History } from "lucide-react";
import { paymentStore } from "./state";

// Single source of truth for plans (used by the subscription page and the upgrade modal)
export const PLANS = [
  { id: 0, frequency: "WEEKLY", frequencyDetail: "7 days", amount: "UGX 2800", duration: "7 days", queries: 20 },
  { id: 1, frequency: "MONTHLY", frequencyDetail: "1 month", amount: "UGX 8400", duration: "30 days", queries: 80 },
  { id: 2, frequency: "TERMLY", frequencyDetail: "3 months", amount: "UGX 24000", duration: "90 days", queries: 200 },
];

export const getFeatures = (queries: number) => [
  `${queries} AI queries`,
  "Unlimited access to E-Library",
  "Unlimited downloads",
  "Tools for all subjects",
  "Saved chat history",
];

export type UpgradeReason = "limit" | "download" | "chats" | "upgrade" | "extend";

const ICONS = [FileText, BookOpen, Download, Shapes, History];
const COPY: Record<UpgradeReason, string> = {
  limit: "You've used your available messages. Keep going now with Pro.",
  download: "Downloads are part of Pro. Upgrade to save this answer.",
  chats: "Saved chat history is part of Pro. Upgrade to see your past chats.",
  upgrade: "Choose a plan to get more from SomaGen.",
  extend: "Choose a plan to extend your Pro subscription.",
};
const price = (amount: string) => Number(amount.replace("UGX ", ""));
const perQuery = (p: (typeof PLANS)[number]) => price(p.amount) / p.queries;
// Saving per query compared with the weekly plan
const saving = (p: (typeof PLANS)[number]) => Math.round((1 - perQuery(p) / perQuery(PLANS[0])) * 100);

export default function UpgradeModal({ reason, onClose }: { reason: UpgradeReason | null; onClose: () => void }) {
  const [selected, setSelected] = useState(1); // monthly
  const navigate = useNavigate();
  const { setAmount, setDuration, setFrequency, setFrequencyDetail } = paymentStore();

  useEffect(() => {
    if (!reason) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [reason, onClose]);

  if (!reason) return null;
  const plan = PLANS[selected];

  // Same values the subscription page sets, then straight to the gateway
  const checkout = () => {
    setDuration(Number(plan.duration.replace(" days", "")));
    setFrequencyDetail(plan.frequencyDetail);
    setFrequency(plan.frequency);
    setAmount(price(plan.amount));
    onClose();
    navigate("/subscription/payment");
  };

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 bg-[#141413]/60 animate-in fade-in duration-200" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[640px] rounded-xl bg-white dark:bg-[#262624] px-5 py-5 sm:px-10 sm:py-7 text-left text-gray-900 dark:text-gray-100 shadow-2xl"
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-500 hover:bg-black/5 dark:hover:bg-white/10">
          <X size={18} />
        </button>

        <h2 id="upgrade-title" style={{ fontFamily: '"Tiempos Headline", Georgia, serif' }} className="font-bold text-[21px] sm:text-[28px] leading-tight tracking-tight pr-8">Keep studying with SomaGen Pro</h2>
        <p className="mt-1.5 text-[13px] text-gray-600 dark:text-gray-400">{COPY[reason]}</p>

        <ul className="mt-3 space-y-1.5 [@media(max-height:600px)]:hidden">
          {getFeatures(plan.queries).map((feature, i) => {
            const Icon = ICONS[i];
            return (
              <li key={feature} className="flex items-center gap-3 text-[13px] sm:text-[15px] font-semibold">
                <Icon size={15} strokeWidth={1.75} className="shrink-0 text-gray-500 dark:text-gray-400" />
                {feature}
              </li>
            );
          })}
        </ul>

        <div role="radiogroup" aria-label="Choose a plan" className="mt-3 space-y-1">
          {PLANS.map((p, i) => (
            <label
              key={p.id}
              className={`flex items-start gap-3 rounded-lg border px-3 py-2 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 ${
                selected === i ? "border-blue-200 dark:border-blue-400/30 bg-blue-50 dark:bg-blue-500/10" : "border-transparent"
              }`}
            >
              <input type="radio" name="plan" checked={selected === i} onChange={() => setSelected(i)} className="sr-only" />
              <span aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 rounded-full ${selected === i ? "border-[6px] border-blue-600" : "border border-gray-300 dark:border-gray-600"}`} />
              <span className="flex-1">
                <span className="block text-sm font-medium capitalize">
                  {p.frequency.toLowerCase()}
                  {saving(p) > 0 && (
                    <span className="ml-2 rounded-md bg-blue-100 dark:bg-blue-500/20 px-1.5 py-0.5 text-xs text-blue-700 dark:text-blue-300">Save {saving(p)}%</span>
                  )}
                </span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">{p.queries} AI queries for {p.frequencyDetail}</span>
              </span>
              <span className="text-sm">UGX {price(p.amount).toLocaleString()}</span>
            </label>
          ))}
        </div>

        <button onClick={checkout} className="mt-3 w-full h-11 rounded-lg bg-[#30302e] dark:bg-white text-white dark:text-gray-900 text-sm font-medium active:scale-[0.98] transition-transform">
          {reason === "extend" ? "Extend" : "Upgrade to Pro"} for UGX {price(plan.amount).toLocaleString()}
        </button>

        <div className="mt-2.5 flex justify-center gap-5 text-sm text-blue-700 dark:text-blue-400">
          <button onClick={() => { onClose(); navigate("/subscription"); }} className="underline">See all plans</button>
          <button onClick={onClose} className="underline">Not now</button>
        </div>
        <p className="mt-2 text-center text-[11px] text-gray-400">One-time payment. Prices and plans may change.</p>
      </div>
    </div>,
    document.body
  );
}
