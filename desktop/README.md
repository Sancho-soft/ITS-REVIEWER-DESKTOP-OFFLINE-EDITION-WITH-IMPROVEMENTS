# ITS Cybersecurity Reviewer — Offline Linux Desktop App

100% offline Electron + React desktop edition designed for studying without Wi-Fi or Supabase login. All progress, attempts, and topic accuracy stats are saved locally on your machine (`localStorage`) with optional JSON export/import backup.

## What's Inside

- **All 185 Classic ITS Reviewer MCQs** + **17 Terms & Frameworks** (extracted directly from `../supabase/seed.sql`)
- **64 Interactive Practical Questions** tailored to actual exam formats:
  - **Console Attack Interpretation** (Apache/Nginx SQLi & XSS logs, `/var/log/auth.log` SSH brute force, `arp -a` ARP spoofing, `ss -tunap` reverse shell C2, `tcpdump` SYN flood, PowerShell `-Enc` Event 4688, path traversal, `nslookup` DNS spoofing, ransomware shadow-copy deletion, SUID binaries)
  - **Networking & Subnetting** (CIDR masks, block sizes, usable hosts, network/broadcast/host ranges, RFC 1918 vs public IPs, `ipconfig /all` APIPA, `ip route` gateway troubleshooting, DMZ/LAN topology diagram)
  - **Active & Passive Scanning** (Nmap `-sS`, `-sV`, `-sn`, `open`/`closed`/`filtered`, OSINT/WHOIS/crt.sh vs active probes)
  - **Diamond Model of Intrusion Analysis** (interactive 4-vertex Diamond diagrams + threat intel pivoting)
  - **SOAR & Security Automation** (4-stage playbook pipeline diagrams, YAML config blanks, Tier-0 guardrails, SIEM vs SOAR)
  - **Microsoft Server & Domain Config** (LSDOU GPO precedence, AD structure, `gpupdate /force`, `gpresult /r`, `net user /active:no`, `Add-Computer`, DNS SRV troubleshooting)
  - **Risk Management** (SLE & ALE quantitative math, RTO/RPO, Risk Responses, Control Categories, risk-based prioritization)
  - **Linux Commands (Basics)** (`chmod`, `chown`, `grep -i`, `tail -f`, `ps aux`, `ss -tulnp`, `find`, `kill -9`, `id`)
- **Study Mode** (instant Check Answer + detailed explanation) and **Exam Mode** (timed, graded at submission)
- **Built-in Exam Cheat Sheet & 17-Term Flashcards**

---

## Option 1: Download Prebuilt Linux `.AppImage` or `.deb` (GitHub Actions)

1. Push this repo to GitHub (or trigger **Build Linux Desktop App** manually under the **Actions** tab).
2. Download the `its-cybersecurity-reviewer-linux` artifact containing:
   - `ITS Cybersecurity Reviewer-1.0.0.AppImage` (portable — `chmod +x` and double-click or run `./ITS*.AppImage`)
   - `its-cybersecurity-reviewer-desktop_1.0.0_amd64.deb` (`sudo apt install ./its-cybersecurity-reviewer-desktop_1.0.0_amd64.deb`)

## Option 2: Run or Build Directly on Linux

```bash
cd desktop
npm install
npm start            # builds Vite bundle and launches Electron window immediately
```

To package `.AppImage` and `.deb` locally on Linux:

```bash
cd desktop
npm run dist:linux
# Outputs will appear in desktop/release/
```

To re-sync `src/data/seed-data.json` if `../supabase/seed.sql` changes:

```bash
cd desktop
npm run extract-seed
```
