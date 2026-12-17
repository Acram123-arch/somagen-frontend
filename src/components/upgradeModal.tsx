import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { X, FileText, BookOpen, Shapes, History } from "lucide-react";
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

const ICONS = [FileText, BookOpen, Shapes, History];
const modalFeatures = (queries: number) => [
  `${queries} AI queries`,
  "Unlimited E-Library and downloads",
  "Tools for all subjects",
  "Saved chat history",
];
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
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-3 bg-black/40 animate-in fade-in duration-200" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[512px] rounded-2xl bg-white dark:bg-[#262624] px-5 py-4 sm:px-6 sm:py-5 text-left text-gray-900 dark:text-gray-100 shadow-2xl"
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-4 right-4 p-1 rounded-md text-gray-500 hover:bg-black/5 dark:hover:bg-white/10">
          <X size={18} strokeWidth={1.75} />
        </button>

        <h2 id="upgrade-title" style={{ fontFamily: '"Tiempos Headline", Georgia, serif' }} className="!m-0 !pr-8 !text-[22px] !font-bold !leading-7 tracking-tight">
          Keep studying with SomaGen Pro
        </h2>
        <p className="!mt-1.5 !mb-0 text-sm leading-5 text-gray-500 dark:text-gray-400">{COPY[reason]}</p>

        <ul className="!mb-0 mt-3 space-y-1.5 [@media(max-height:620px)]:hidden">
          {modalFeatures(plan.queries).map((feature, i) => {
            const Icon = ICONS[i];
            return (
              <li key={feature} className="flex items-center gap-3 text-sm leading-5">
                <Icon size={16} strokeWidth={1.5} className="shrink-0 text-gray-500 dark:text-gray-400" />
                {feature}
              </li>
            );
          })}
        </ul>

        <div role="radiogroup" aria-label="Choose a plan" className="mt-3 space-y-1.5">
          {PLANS.map((p, i) => (
            <label
              key={p.id}
              className={`flex items-start gap-3 rounded-xl border px-3 py-1.5 cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-500 ${
                selected === i ? "border-blue-200 dark:border-blue-400/40 bg-blue-50 dark:bg-blue-500/10" : "border-black/10 dark:border-white/10"
              }`}
            >
              <input type="radio" name="plan" checked={selected === i} onChange={() => setSelected(i)} className="sr-only" />
              <span aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 rounded-full ${selected === i ? "border-[6px] border-blue-600 bg-white" : "border border-gray-300 dark:border-gray-600"}`} />
              <span className="flex-1">
                <span className="flex items-center gap-2 text-sm leading-5 capitalize">
                  {p.frequency.toLowerCase()}
                  {saving(p) > 0 && (
                    <span className="rounded-full bg-blue-100 dark:bg-blue-500/20 px-2 text-xs leading-5 normal-case text-blue-700 dark:text-blue-300">Save {saving(p)}%</span>
                  )}
                </span>
                <span className="block text-[13px] leading-[18px] text-gray-500 dark:text-gray-400">{p.queries} AI queries for {p.frequencyDetail}</span>
              </span>
              <span className="text-sm leading-5">UGX {price(p.amount).toLocaleString()}</span>
            </label>
          ))}
        </div>

        <button onClick={checkout} className="mt-3 w-full h-10 !py-0 rounded-lg bg-[#141413] dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 active:scale-[0.99] transition">
          {reason === "extend" ? "Extend" : "Upgrade to Pro"} for UGX {price(plan.amount).toLocaleString()}
        </button>

        <div className="mt-2 flex justify-center gap-2 text-sm leading-5 text-blue-700 dark:text-blue-400">
          <button onClick={() => { onClose(); navigate("/subscription"); }} className="!p-0 underline underline-offset-4">See all plans</button>
          <span aria-hidden>·</span>
          <button onClick={onClose} className="!p-0 underline underline-offset-4">Not now</button>
        </div>
        <p className="!mt-1.5 !mb-0 text-center text-xs text-gray-500 dark:text-gray-400">
          Prices and plans are subject to change at SomaGen’s discretion.
        </p>
      </div>
    </div>,
    document.body
  );
}
