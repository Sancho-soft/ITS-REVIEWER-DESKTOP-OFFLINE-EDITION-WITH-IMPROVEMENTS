import { Terminal } from "lucide-react";
import type { ConsoleMockupData } from "../lib/types";
import { cn } from "../lib/utils";

const SHELL_BADGE: Record<ConsoleMockupData["shell"], string> = {
  linux: "BASH / LINUX",
  windows: "WINDOWS CLI / PS",
  network: "PACKET / NET",
  log: "LOG / TELEMETRY",
};

export function ConsoleMockup({ data }: { data: ConsoleMockupData }) {
  const highlights = new Set(data.highlightLines ?? []);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0c111d] text-slate-100 shadow-md">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-[#131b2e] px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex items-center gap-1.5 shrink-0">
            <span className="size-2.5 rounded-full bg-rose-500/90" />
            <span className="size-2.5 rounded-full bg-amber-400/90" />
            <span className="size-2.5 rounded-full bg-emerald-400/90" />
          </span>
          <Terminal className="ml-1 size-3.5 shrink-0 text-slate-400" />
          <span className="truncate font-mono text-xs font-medium text-slate-200">
            {data.title}
          </span>
        </div>
        <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-sky-300">
          {SHELL_BADGE[data.shell]}
        </span>
      </div>

      <div className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed sm:text-[13px]">
        {data.lines.map((line, idx) => {
          const lineNumber = idx + 1;
          const isHighlighted = highlights.has(lineNumber);
          return (
            <div
              key={idx}
              className={cn(
                "flex gap-3 rounded px-1.5 py-0.5",
                isHighlighted && "bg-amber-500/15 ring-1 ring-amber-400/35"
              )}
            >
              <span className="w-5 shrink-0 select-none text-right text-slate-500">
                {lineNumber}
              </span>
              <span
                className={cn(
                  "whitespace-pre-wrap break-all",
                  isHighlighted ? "font-semibold text-amber-200" : "text-slate-200"
                )}
              >
                {line || " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
