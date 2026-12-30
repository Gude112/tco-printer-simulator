"use client";

import { useState } from "react";
import { PlusCircle, Trash2 } from "lucide-react";

export interface CustomCompareValues {
  name: string;
  upfrontPrice: number;
  metric1: number;
  metric2?: number;
}

interface CustomCompareInlineFormProps {
  metric1Label: string;
  metric1Placeholder: string;
  metric1Step?: number;
  metric2Label?: string;
  metric2Placeholder?: string;
  metric2Step?: number;
  activeCustom: CustomCompareValues | null;
  onApply: (values: CustomCompareValues) => void;
  onClear: () => void;
}

export function CustomCompareInlineForm({
  metric1Label,
  metric1Placeholder,
  metric1Step = 1,
  metric2Label,
  metric2Placeholder,
  metric2Step = 1,
  activeCustom,
  onApply,
  onClear,
}: CustomCompareInlineFormProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(activeCustom?.name ?? "");
  const [upfrontPrice, setUpfrontPrice] = useState(
    activeCustom ? String(activeCustom.upfrontPrice) : ""
  );
  const [metric1, setMetric1] = useState(
    activeCustom ? String(activeCustom.metric1) : ""
  );
  const [metric2, setMetric2] = useState(
    activeCustom?.metric2 !== undefined ? String(activeCustom.metric2) : ""
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(upfrontPrice);
    const parsedM1 = Number(metric1);
    const parsedM2 = metric2Label && metric2 !== "" ? Number(metric2) : undefined;
    if (
      !name.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0 ||
      !Number.isFinite(parsedM1) ||
      parsedM1 < 0
    ) {
      return;
    }
    onApply({
      name: name.trim(),
      upfrontPrice: Math.round(parsedPrice),
      metric1: parsedM1,
      metric2:
        parsedM2 !== undefined && Number.isFinite(parsedM2) && parsedM2 >= 0
          ? parsedM2
          : undefined,
    });
    setOpen(false);
  };

  return (
    <div className="rounded-xl border border-line-subtle bg-surface p-3 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-text transition hover:underline"
        >
          <PlusCircle className="h-4 w-4 shrink-0" />
          <span>
            {activeCustom
              ? `カスタム機種を編集中（${activeCustom.name}）`
              : "＋ 気になる機種を手入力で比較に追加（1台・ブラウザ内保持）"}
          </span>
        </button>

        {activeCustom && (
          <button
            type="button"
            onClick={() => {
              onClear();
              setName("");
              setUpfrontPrice("");
              setMetric1("");
              setMetric2("");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-tone-neg-border bg-tone-neg-bg px-2 py-1 text-[11px] font-semibold text-tone-neg-text transition hover:opacity-90"
          >
            <Trash2 className="h-3 w-3" />
            <span>削除</span>
          </button>
        )}
      </div>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 grid grid-cols-1 gap-2.5 border-t border-line-divider pt-3 sm:grid-cols-2"
        >
          <div>
            <label className="block text-[11px] font-semibold text-ink-secondary">
              機種名（必須）
            </label>
            <input
              type="text"
              required
              maxLength={48}
              placeholder="例：検討中のモデルA"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface-inset px-2.5 py-1.5 text-xs text-ink-primary focus:border-accent-border focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-secondary">
              本体価格（円・必須）
            </label>
            <input
              type="number"
              required
              min={0}
              step={100}
              placeholder="例：29800"
              value={upfrontPrice}
              onChange={(e) => setUpfrontPrice(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface-inset px-2.5 py-1.5 text-xs text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-ink-secondary">
              {metric1Label}
            </label>
            <input
              type="number"
              required
              min={0}
              step={metric1Step}
              placeholder={metric1Placeholder}
              value={metric1}
              onChange={(e) => setMetric1(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface-inset px-2.5 py-1.5 text-xs text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
            />
          </div>

          {metric2Label && (
            <div>
              <label className="block text-[11px] font-semibold text-ink-secondary">
                {metric2Label}
              </label>
              <input
                type="number"
                min={0}
                step={metric2Step}
                placeholder={metric2Placeholder}
                value={metric2}
                onChange={(e) => setMetric2(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface-inset px-2.5 py-1.5 text-xs text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-2 sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-accent-hover"
            >
              ランキングに挿入して比較する
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-line-subtle bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-surface-hover"
            >
              キャンセル
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
