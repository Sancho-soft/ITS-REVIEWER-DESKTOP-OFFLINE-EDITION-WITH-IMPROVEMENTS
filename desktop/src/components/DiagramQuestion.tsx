import { ArrowRight, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import type { DiagramMatchQuestion, DiagramSlot } from "../lib/types";
import { cn } from "../lib/utils";

function SlotSelect({
  slot,
  value,
  disabled,
  showFeedback,
  onChange,
}: {
  slot: DiagramSlot;
  value: string;
  disabled?: boolean;
  showFeedback?: boolean;
  onChange: (slotId: string, val: string) => void;
}) {
  const isCorrect = showFeedback ? value === slot.correctOption : null;

  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-3 shadow-xs transition-colors",
        isCorrect === true && "border-emerald-500/60 bg-emerald-500/5",
        isCorrect === false && "border-rose-500/60 bg-rose-500/5"
      )}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide uppercase text-foreground">
          {slot.label}
        </span>
        {showFeedback &&
          (isCorrect ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          ) : (
            <XCircle className="size-4 shrink-0 text-rose-500" />
          ))}
      </div>
      {slot.hint && (
        <p className="mb-2 text-[11px] text-muted-foreground">{slot.hint}</p>
      )}
      <select
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(slot.id, e.target.value)}
        className="w-full rounded-md border bg-background px-2.5 py-2 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:text-sm"
      >
        <option value="">-- Select match --</option>
        {slot.options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {showFeedback && !isCorrect && (
        <p className="mt-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
          Correct: {slot.correctOption}
        </p>
      )}
    </div>
  );
}

export function DiagramQuestion({
  question,
  slotAnswers,
  disabled,
  showFeedback,
  onChangeSlot,
}: {
  question: DiagramMatchQuestion;
  slotAnswers: Record<string, string>;
  disabled?: boolean;
  showFeedback?: boolean;
  onChangeSlot: (slotId: string, value: string) => void;
}) {
  const { diagramType, diagramData, slots } = question;
  const byId = new Map(slots.map((s) => [s.id, s]));

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-muted/30 p-3.5 sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              {diagramData.subtitle}
            </p>
            {diagramData.scenario && (
              <p className="text-xs text-muted-foreground">{diagramData.scenario}</p>
            )}
          </div>
          <span className="rounded-full border bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            Interactive Diagram
          </span>
        </div>

        {diagramType === "diamond_model" && (
          <div className="space-y-3">
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
              {/* Top: Adversary */}
              <div className="w-full max-w-xs">
                {byId.get("adversary") && (
                  <SlotSelect
                    slot={byId.get("adversary")!}
                    value={slotAnswers["adversary"] ?? ""}
                    disabled={disabled}
                    showFeedback={showFeedback}
                    onChange={onChangeSlot}
                  />
                )}
              </div>

              {/* Middle SVG connector + Infrastructure / Capability */}
              <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-[1fr_110px_1fr]">
                <div>
                  {byId.get("infrastructure") && (
                    <SlotSelect
                      slot={byId.get("infrastructure")!}
                      value={slotAnswers["infrastructure"] ?? ""}
                      disabled={disabled}
                      showFeedback={showFeedback}
                      onChange={onChangeSlot}
                    />
                  )}
                </div>

                <div className="hidden items-center justify-center md:flex">
                  <svg viewBox="0 0 100 100" className="size-24 text-primary/70">
                    <polygon
                      points="50,6 94,50 50,94 6,50"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    />
                    <line
                      x1="50"
                      y1="6"
                      x2="50"
                      y2="94"
                      stroke="currentColor"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="6"
                      y1="50"
                      x2="94"
                      y2="50"
                      stroke="currentColor"
                      strokeDasharray="4 4"
                      strokeWidth="1.5"
                    />
                    <circle cx="50" cy="6" r="4" fill="currentColor" />
                    <circle cx="94" cy="50" r="4" fill="currentColor" />
                    <circle cx="50" cy="94" r="4" fill="currentColor" />
                    <circle cx="6" cy="50" r="4" fill="currentColor" />
                  </svg>
                </div>

                <div>
                  {byId.get("capability") && (
                    <SlotSelect
                      slot={byId.get("capability")!}
                      value={slotAnswers["capability"] ?? ""}
                      disabled={disabled}
                      showFeedback={showFeedback}
                      onChange={onChangeSlot}
                    />
                  )}
                </div>
              </div>

              {/* Bottom: Victim */}
              <div className="w-full max-w-xs">
                {byId.get("victim") && (
                  <SlotSelect
                    slot={byId.get("victim")!}
                    value={slotAnswers["victim"] ?? ""}
                    disabled={disabled}
                    showFeedback={showFeedback}
                    onChange={onChangeSlot}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {diagramType === "soar_flow" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {slots.map((slot, idx) => (
              <div key={slot.id} className="relative flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
                  <span>STAGE {idx + 1}</span>
                  {idx < slots.length - 1 && (
                    <ArrowRight className="hidden size-3.5 lg:inline" />
                  )}
                </div>
                <SlotSelect
                  slot={slot}
                  value={slotAnswers[slot.id] ?? ""}
                  disabled={disabled}
                  showFeedback={showFeedback}
                  onChange={onChangeSlot}
                />
              </div>
            ))}
          </div>
        )}

        {diagramType === "network_topology" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-lg border border-dashed bg-background/70 px-3 py-2 text-xs font-mono text-muted-foreground">
              <span>[Untrusted Internet]</span>
              <ArrowRight className="size-3.5" />
              <span className="font-semibold text-foreground">[Perimeter Firewall]</span>
              <ArrowRight className="size-3.5" />
              <span>[DMZ] / [Internal LAN]</span>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {slots.map((slot) => (
                <SlotSelect
                  key={slot.id}
                  slot={slot}
                  value={slotAnswers[slot.id] ?? ""}
                  disabled={disabled}
                  showFeedback={showFeedback}
                  onChange={onChangeSlot}
                />
              ))}
            </div>
          </div>
        )}

        {diagramType === "ad_hierarchy" && (
          <div className="space-y-2.5">
            {slots.map((slot, idx) => (
              <div
                key={slot.id}
                style={{ marginLeft: `${Math.min(idx, 3) * 16}px` }}
                className="relative"
              >
                <SlotSelect
                  slot={slot}
                  value={slotAnswers[slot.id] ?? ""}
                  disabled={disabled}
                  showFeedback={showFeedback}
                  onChange={onChangeSlot}
                />
              </div>
            ))}
          </div>
        )}

        {(diagramType === "active_passive" || diagramType === "risk_response") && (
          <div className="grid gap-3 sm:grid-cols-2">
            {slots.map((slot) => (
              <div key={slot.id} className="space-y-1">
                {diagramType === "active_passive" && (
                  <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <ShieldAlert className="size-3" />
                    <span>Technique Classification</span>
                  </div>
                )}
                <SlotSelect
                  slot={slot}
                  value={slotAnswers[slot.id] ?? ""}
                  disabled={disabled}
                  showFeedback={showFeedback}
                  onChange={onChangeSlot}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
