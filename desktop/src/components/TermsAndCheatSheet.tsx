import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Terminal,
} from "lucide-react";
import { SEED_TERMS } from "../lib/generator";
import { cn } from "../lib/utils";

const CIDR_CHEAT_SHEET = [
  { cidr: "/24", mask: "255.255.255.0", block: "256", usable: "254" },
  { cidr: "/25", mask: "255.255.255.128", block: "128", usable: "126" },
  { cidr: "/26", mask: "255.255.255.192", block: "64", usable: "62" },
  { cidr: "/27", mask: "255.255.255.224", block: "32", usable: "30" },
  { cidr: "/28", mask: "255.255.255.240", block: "16", usable: "14" },
  { cidr: "/29", mask: "255.255.255.248", block: "8", usable: "6" },
  { cidr: "/30", mask: "255.255.255.252", block: "4", usable: "2" },
];

export function TermsAndCheatSheet() {
  const [tab, setTab] = useState<"flashcards" | "cheatsheet">("cheatsheet");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState("");

  const filteredTerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SEED_TERMS;
    return SEED_TERMS.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.fullName.toLowerCase().includes(q) ||
        t.purpose.toLowerCase().includes(q)
    );
  }, [search]);

  const activeTerm = SEED_TERMS[cardIndex];

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Offline Exam Reference &amp; Terms Studio
          </h1>
          <p className="text-sm text-muted-foreground">
            Quick cheat sheets for practical scenarios + flashcards for all {SEED_TERMS.length} frameworks &amp; laws.
          </p>
        </div>

        <div className="inline-flex rounded-lg border bg-card p-1">
          <button
            type="button"
            onClick={() => setTab("cheatsheet")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold",
              tab === "cheatsheet"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Terminal className="size-3.5" />
            Exam Cheat Sheet
          </button>
          <button
            type="button"
            onClick={() => setTab("flashcards")}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold",
              tab === "flashcards"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <BookOpen className="size-3.5" />
            17 Terms Flashcards
          </button>
        </div>
      </div>

      {tab === "cheatsheet" ? (
        <div className="grid gap-5 md:grid-cols-2">
          {/* Subnetting Cheat Sheet */}
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">IPv4 Subnetting &amp; RFC 1918</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="py-1.5 pr-3">CIDR</th>
                    <th className="py-1.5 pr-3">Subnet Mask</th>
                    <th className="py-1.5 pr-3">Block</th>
                    <th className="py-1.5">Usable Hosts</th>
                  </tr>
                </thead>
                <tbody>
                  {CIDR_CHEAT_SHEET.map((row) => (
                    <tr key={row.cidr} className="border-b border-border/50">
                      <td className="py-1.5 pr-3 font-bold text-primary">{row.cidr}</td>
                      <td className="py-1.5 pr-3">{row.mask}</td>
                      <td className="py-1.5 pr-3">{row.block}</td>
                      <td className="py-1.5">{row.usable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-lg bg-muted/60 p-3 text-xs space-y-1">
              <p className="font-semibold">RFC 1918 Private IP Ranges:</p>
              <p className="font-mono">• 10.0.0.0/8 (10.0.0.0 – 10.255.255.255)</p>
              <p className="font-mono">• 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)</p>
              <p className="font-mono">• 192.168.0.0/16 (192.168.0.0 – 192.168.255.255)</p>
              <p className="font-mono text-amber-600 dark:text-amber-400">
                • APIPA (No DHCP): 169.254.0.0/16
              </p>
            </div>
          </div>

          {/* Diamond Model & SOAR */}
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Diamond Model &amp; SOAR</h2>
            <div className="rounded-lg border bg-muted/40 p-3 text-xs space-y-1.5">
              <p className="font-bold text-primary">Diamond Model Core Vertices:</p>
              <p><strong>Adversary:</strong> Who is attacking (APT group, threat actor)</p>
              <p><strong>Capability:</strong> Tools &amp; TTPs (malware, phishing, exploit)</p>
              <p><strong>Infrastructure:</strong> Delivery/C2 assets (IPs, domains, VPS)</p>
              <p><strong>Victim:</strong> Target asset/org (workstation, EHR, database)</p>
            </div>
            <div className="rounded-lg border bg-muted/40 p-3 text-xs space-y-1.5">
              <p className="font-bold text-primary">SOAR Playbook Pipeline:</p>
              <p><strong>1. Ingest/Trigger:</strong> Alert from SIEM / EDR / Mailbox</p>
              <p><strong>2. Enrich:</strong> Query Threat Intel (VT), extract hashes/IPs/logs</p>
              <p><strong>3. Decide:</strong> Confidence score + Tier-0 asset guardrails</p>
              <p><strong>4. Respond:</strong> Quarantine email, block IP, isolate host</p>
            </div>
          </div>

          {/* Linux & Nmap */}
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Essential Linux &amp; Scanning Commands</h2>
            <div className="space-y-1.5 font-mono text-xs">
              <p><span className="text-primary font-semibold">chmod 600 id_rsa</span> — owner rw only</p>
              <p><span className="text-primary font-semibold">chmod +x script.sh</span> — make executable</p>
              <p><span className="text-primary font-semibold">chown user:group file</span> — change owner/group</p>
              <p><span className="text-primary font-semibold">grep -i failed /var/log/auth.log</span> — case-insensitive log search</p>
              <p><span className="text-primary font-semibold">tail -f /var/log/syslog</span> — live log stream</p>
              <p><span className="text-primary font-semibold">ps aux</span> / <span className="text-primary font-semibold">top</span> — inspect running processes</p>
              <p><span className="text-primary font-semibold">ss -tulnp</span> — listening TCP/UDP sockets + PID</p>
              <p><span className="text-primary font-semibold">nmap -sS -sV target</span> — active SYN + version scan</p>
              <p><span className="text-primary font-semibold">nmap -sn 192.168.1.0/24</span> — ping/host sweep</p>
            </div>
          </div>

          {/* Windows Server & Risk Math */}
          <div className="rounded-xl border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Windows Server / AD &amp; Risk Math</h2>
            <div className="space-y-1.5 font-mono text-xs">
              <p><span className="text-primary font-semibold">gpupdate /force</span> — force immediate GPO refresh</p>
              <p><span className="text-primary font-semibold">gpresult /r</span> — view applied GPOs (RSoP)</p>
              <p><span className="text-primary font-semibold">net user jdoe /active:no /domain</span> — disable AD account</p>
              <p><span className="text-primary font-semibold">Add-Computer -DomainName corp.local</span> — join AD</p>
              <p><span className="text-primary font-semibold">LSDOU</span> — Local → Site → Domain → OU (OU wins)</p>
            </div>
            <div className="rounded-lg bg-muted/60 p-3 text-xs space-y-1">
              <p className="font-semibold">Risk Management Formulas:</p>
              <p className="font-mono">SLE = Asset Value (AV) × Exposure Factor (EF)</p>
              <p className="font-mono">ALE = SLE × Annualized Rate of Occurrence (ARO)</p>
              <p><strong>RTO:</strong> Max tolerable downtime • <strong>RPO:</strong> Max data loss window</p>
              <p><strong>Responses:</strong> Avoid • Mitigate • Transfer • Accept</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Flashcard */}
          <div className="mx-auto max-w-xl space-y-4">
            <div
              role="button"
              tabIndex={0}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-2xl border bg-card p-8 text-center shadow-sm transition-colors hover:border-primary/50"
            >
              <span className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Card {cardIndex + 1} of {SEED_TERMS.length} • Click to flip
              </span>
              {!flipped ? (
                <div className="space-y-2">
                  <div className="text-3xl font-extrabold tracking-tight">
                    {activeTerm.term}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Click to reveal full name &amp; purpose
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-lg font-bold text-primary">
                    {activeTerm.fullName}
                  </div>
                  <p className="text-sm text-muted-foreground">{activeTerm.purpose}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i - 1 + SEED_TERMS.length) % SEED_TERMS.length);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                <ChevronLeft className="size-4" /> Prev
              </button>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                <RotateCw className="size-3.5" /> Flip
              </button>
              <button
                type="button"
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => (i + 1) % SEED_TERMS.length);
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent"
              >
                Next <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          {/* Searchable Glossary */}
          <div className="space-y-3">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter terms, laws, frameworks..."
                className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTerms.map((t) => (
                <div key={t.id} className="rounded-xl border bg-card p-4 space-y-1">
                  <div className="text-sm font-bold text-primary">{t.term}</div>
                  <div className="text-xs font-semibold">{t.fullName}</div>
                  <p className="text-xs text-muted-foreground">{t.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
