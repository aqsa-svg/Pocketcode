"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* ---------- config: update these once your repo / app exist ---------- */
const GITHUB_URL = "https://github.com/your-username/Pocketcode"; // TODO: your repo URL
const WEB_APP_URL = "#get"; // TODO: your deployed web-app URL (placeholder jumps to Get Started)

/* ---------- data ---------- */

type PhoneMsg =
  | { kind: "user" | "ai" | "tool"; text: string }
  | { kind: "approve"; q: string; cmd: string };

const PHONE_SCRIPT: PhoneMsg[] = [
  { kind: "user", text: "add a /health endpoint" },
  { kind: "ai", text: "On it. Adding a health check route to the Express app." },
  { kind: "tool", text: "✚ edit  src/routes/health.js" },
  { kind: "approve", q: "Claude wants to run:", cmd: "npm test" },
  { kind: "ai", text: "Tests pass ✓ — /health returns 200 with uptime." },
];

type TermLine = { text: string; cls: "prompt" | "ai" | "ok" | "dim"; cursor?: boolean };

type DemoStep = { t: string; cls: "ai" | "ok" | "dim"; d: number };

const RESPONSES: Record<string, DemoStep[]> = {
  default: [
    { t: "Analyzing request…", cls: "dim", d: 500 },
    { t: "✚ Editing src/index.js", cls: "ai", d: 700 },
    { t: "✚ Updated 2 files", cls: "ai", d: 600 },
    { t: "✓ Done. Changes applied and verified.", cls: "ok", d: 600 },
  ],
  health: [
    { t: "Reading src/app.js…", cls: "dim", d: 500 },
    { t: "✚ Created src/routes/health.js", cls: "ai", d: 700 },
    { t: "✚ Registered route in app.js", cls: "ai", d: 600 },
    { t: "$ npm test  →  12 passing", cls: "ok", d: 800 },
    { t: '✓ GET /health returns { status: "ok", uptime }', cls: "ok", d: 500 },
  ],
  test: [
    { t: "Running test suite…", cls: "dim", d: 600 },
    { t: "✗ auth.test.js — expected 401, got 500", cls: "ai", d: 700 },
    { t: "✚ Fixed null check in authMiddleware.js", cls: "ai", d: 700 },
    { t: "$ npm test  →  all 18 passing ✓", cls: "ok", d: 700 },
  ],
};

function pickResponse(q: string): DemoStep[] {
  const s = q.toLowerCase();
  if (s.includes("health")) return RESPONSES.health;
  if (s.includes("test") || s.includes("fail")) return RESPONSES.test;
  return RESPONSES.default;
}

const FAQS = [
  {
    q: "Does my laptop need to stay on?",
    a: "Yes — PocketCode remote-controls Claude Code running on your machine. We have an optional cloud-runner add-on if you want sessions to survive a closed lid.",
  },
  {
    q: "Can the server read my code?",
    a: "No. Everything is encrypted on your devices before it's sent. The relay only ever handles ciphertext, and you can self-host it.",
  },
  {
    q: "Is it really free?",
    a: "The client and relay are open source and free. You bring your own Claude account, so you pay Anthropic directly for usage — nothing to us.",
  },
  {
    q: "How do I pair my phone?",
    a: "Run npx pocketcode on your machine, open the app, and scan the QR code. That one scan establishes the shared encryption key.",
  },
];

const FEATURES = [
  { ico: "🔔", h: "Approve from anywhere", p: "Get a push when the agent needs permission. Tap approve — it keeps working." },
  { ico: "⚡", h: "Real-time sync", p: "Type on your phone, it lands in the terminal instantly. Both stay in lockstep." },
  { ico: "🗂️", h: "Multiple sessions", p: "Run several Claude Code sessions at once, each with its own context. Switch freely." },
  { ico: "🔐", h: "End-to-end encrypted", p: "libsodium crypto. The relay is blind. Self-host it if you want total control." },
  { ico: "🎙️", h: "Voice input", p: "Dictate prompts on the go. Hands-free steering for long-running tasks." },
  { ico: "💸", h: "Free & BYO key", p: "No subscription. Runs on your hardware, uses your existing Claude account." },
];

/* ---------- component ---------- */

export default function Home() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [phoneMsgs, setPhoneMsgs] = useState<PhoneMsg[]>([]);
  const [termLines, setTermLines] = useState<TermLine[]>([
    { text: "PocketCode v1.0 — connected to phone · E2E encrypted ✓", cls: "dim" },
    { text: "", cls: "prompt", cursor: true },
  ]);
  const [input, setInput] = useState("");
  const busyRef = useRef(false);
  const termBodyRef = useRef<HTMLDivElement>(null);

  /* sync theme attribute */
  useEffect(() => {
    const stored = (typeof window !== "undefined" && localStorage.getItem("theme")) as
      | "dark"
      | "light"
      | null;
    if (stored) setTheme(stored);
    else if (window.matchMedia?.("(prefers-color-scheme: light)").matches) setTheme("light");
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      try {
        localStorage.setItem("theme", next);
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  /* phone looping conversation */
  useEffect(() => {
    let i = 0;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const step = () => {
      if (i >= PHONE_SCRIPT.length) {
        timers.push(
          setTimeout(() => {
            setPhoneMsgs([]);
            i = 0;
            step();
          }, 2600)
        );
        return;
      }
      const m = PHONE_SCRIPT[i++];
      setPhoneMsgs((prev) => [...prev, m]);
      timers.push(setTimeout(step, m.kind === "approve" ? 1700 : 1300));
    };
    step();
    return () => timers.forEach(clearTimeout);
  }, []);

  /* auto-scroll terminal */
  useEffect(() => {
    if (termBodyRef.current) termBodyRef.current.scrollTop = termBodyRef.current.scrollHeight;
  }, [termLines]);

  const runDemo = useCallback((query: string) => {
    if (busyRef.current || !query.trim()) return;
    busyRef.current = true;

    setTermLines((prev) => {
      // drop trailing cursor line, append the typed query
      const withoutCursor = prev.filter((l) => !l.cursor);
      return [...withoutCursor, { text: query, cls: "ai" }];
    });

    const seq = pickResponse(query);
    let t = 300;
    seq.forEach((stepItem) => {
      t += stepItem.d;
      setTimeout(() => {
        setTermLines((prev) => [...prev, { text: stepItem.t, cls: stepItem.cls }]);
      }, t);
    });
    setTimeout(() => {
      setTermLines((prev) => [...prev, { text: "", cls: "prompt", cursor: true }]);
      busyRef.current = false;
    }, t + 400);
  }, []);

  const submit = () => {
    runDemo(input);
    setInput("");
  };

  const copyCmd = () => {
    navigator.clipboard?.writeText("npx pocketcode");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <div className="bg-glow" />

      {/* NAV */}
      <nav>
        <div className="wrap nav-inner">
          <a href="#top" className="logo">
            <span className="logo-mark">⬡</span> PocketCode
          </a>
          <div className="nav-links">
            <a href="#demo">Live Demo</a>
            <a href="#how">How it works</a>
            <a href="#features">Features</a>
            <a href="#faq">FAQ</a>
            <button className="theme-btn" onClick={toggleTheme} title="Toggle theme" aria-label="Toggle theme">
              {theme === "dark" ? "☀" : "☾"}
            </button>
            <a href="#get" className="btn btn-primary btn-sm">
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <header id="top">
        <div className="wrap hero-grid">
          <div>
            <div className="badge-row">
              <span className="pill">
                <span className="dot" /> End-to-end encrypted
              </span>
              <span className="pill">Open source · Self-hostable</span>
            </div>
            <h1>
              Your AI coding agent,
              <br />
              <span className="grad">in your pocket.</span>
            </h1>
            <p className="sub">
              Run Claude Code on your machine, drive it from your phone. Approve actions, monitor
              progress, and steer long agentic runs from anywhere — fully end-to-end encrypted.
            </p>
            <div className="cta-row">
              <a href="#get" className="btn btn-primary">
                Get Started — it&apos;s free →
              </a>
              <a href="#demo" className="btn btn-ghost">
                ▶ Try live demo
              </a>
            </div>
            <p className="cta-note" style={{ marginTop: 14 }}>
              Already have it? <span className="mono">npx pocketcode</span> and scan the QR.
            </p>

            <div className="stats">
              <div className="stat">
                <div className="num">100%</div>
                <div className="lbl">open source</div>
              </div>
              <div className="stat">
                <div className="num">
                  <span className="grad2">E2E</span>
                </div>
                <div className="lbl">encrypted, always</div>
              </div>
              <div className="stat">
                <div className="num">$0</div>
                <div className="lbl">free · bring your own key</div>
              </div>
            </div>
          </div>

          {/* APP MOCKUP */}
          <div className="phone-stage">
            <div className="phone">
              <div className="notch" />
              <div className="phone-screen">
                <div className="app-top">
                  <div className="app-avatar">⬡</div>
                  <div>
                    <div className="t1">api-server · main</div>
                    <div className="t2">
                      <span className="dot" /> Claude Code · live
                    </div>
                  </div>
                </div>
                <div className="chat">
                  {phoneMsgs.map((m, idx) =>
                    m.kind === "approve" ? (
                      <div className="approve-card" key={idx}>
                        <div className="q">{m.q}</div>
                        <div className="cmd">$ {m.cmd}</div>
                        <div className="approve-btns">
                          <button className="ap-yes">Approve</button>
                          <button className="ap-no">Deny</button>
                        </div>
                      </div>
                    ) : (
                      <div className={`msg ${m.kind}`} key={idx}>
                        {m.text}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* LIVE DEMO */}
      <section id="demo">
        <div className="wrap center">
          <div className="eyebrow">Live Demo</div>
          <h2>Try it without installing anything</h2>
          <p className="section-sub">
            This is a simulated session — type a request or tap a suggestion and watch the agent
            respond, just like the real thing.
          </p>
        </div>
        <div className="wrap">
          <div className="demo-wrap">
            <div className="term-bar">
              <div className="dots">
                <span />
                <span />
                <span />
              </div>
              <span className="title mono">pocketcode — ~/projects/api-server</span>
              <span className="live-tag">
                <span className="dot" /> LIVE
              </span>
            </div>
            <div className="term-body" ref={termBodyRef}>
              {termLines.map((l, idx) => (
                <div className="term-line" key={idx}>
                  {l.cls === "prompt" ? (
                    <>
                      <span className="prompt">›</span>{" "}
                      {l.cursor ? <span className="cursor" /> : <span className="ai">{l.text}</span>}
                    </>
                  ) : (
                    <span className={l.cls}>{l.text}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="demo-input">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit();
                }}
                placeholder="Ask the agent something… e.g. 'add a health check endpoint'"
                autoComplete="off"
                aria-label="Demo prompt"
              />
              <button className="btn btn-primary btn-sm" onClick={submit}>
                Send
              </button>
            </div>
          </div>
          <div className="demo-chips">
            {["Add a /health endpoint", "Fix the failing test", "Refactor auth middleware", "Run the test suite"].map(
              (c) => (
                <button className="chip" key={c} onClick={() => runDemo(c)}>
                  {c}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ background: "var(--bg-2)" }}>
        <div className="wrap center">
          <div className="eyebrow">How it works</div>
          <h2>Three pieces. Zero trust in the middle.</h2>
          <p className="section-sub">
            The relay only ever sees encrypted blobs. Your code never leaves your machine in the
            clear.
          </p>
        </div>
        <div className="wrap">
          <div className="arch">
            <div className="arch-node">
              <span className="tag">runs on your laptop</span>
              <div className="ico">💻</div>
              <h4>PocketCode CLI</h4>
              <p>Wraps Claude Code, captures its stream, encrypts everything locally.</p>
            </div>
            <div className="arrow">
              →<div className="lbl mono">encrypted</div>
            </div>
            <div className="arch-node">
              <span className="tag">can&apos;t read a thing</span>
              <div className="ico">📡</div>
              <h4>Relay Server</h4>
              <p>A dumb post office. Forwards ciphertext between devices. Self-hostable.</p>
            </div>
            <div className="arrow">
              →<div className="lbl mono">encrypted</div>
            </div>
            <div className="arch-node">
              <span className="tag">in your pocket</span>
              <div className="ico">📱</div>
              <h4>Mobile / Web App</h4>
              <p>Decrypts locally, shows the session, sends your prompts &amp; approvals back.</p>
            </div>
          </div>
          <p className="arch-note">
            🔒 Keys are derived from a one-time QR scan. The server stores only blobs it can never
            decrypt — <span className="mono">crypto_box</span> end-to-end.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div className="wrap center">
          <div className="eyebrow">Features</div>
          <h2>Built for real agentic workflows</h2>
        </div>
        <div className="wrap">
          <div className="feat-grid">
            {FEATURES.map((f) => (
              <div className="feat" key={f.h}>
                <div className="ico">{f.ico}</div>
                <h4>{f.h}</h4>
                <p>{f.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" style={{ background: "var(--bg-2)" }}>
        <div className="wrap center">
          <div className="eyebrow">FAQ</div>
          <h2>Quick answers</h2>
        </div>
        <div className="wrap">
          <div className="faq-list">
            {FAQS.map((f, idx) => (
              <div className={`faq-item ${openFaq === idx ? "open" : ""}`} key={idx}>
                <button
                  className="faq-q"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                >
                  {f.q} <span className="plus">+</span>
                </button>
                <div className="faq-a">
                  <div className="faq-a-inner">{f.a}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section id="get">
        <div className="wrap">
          <div className="final">
            <div className="eyebrow" style={{ justifyContent: "center" }}>
              Get started
            </div>
            <h2>Put Claude Code in your pocket</h2>
            <p className="section-sub center" style={{ marginBottom: 30 }}>
              One command on your machine. One QR scan on your phone. That&apos;s it.
            </p>
            <div className="cmd-box">
              <span className="mono">$ npx pocketcode</span>
              <button className="copy-btn" onClick={copyCmd}>
                {copied ? "copied!" : "copy"}
              </button>
            </div>
            <div className="cta-row" style={{ justifyContent: "center" }}>
              <a href={WEB_APP_URL} className="btn btn-primary">
                Open Web App →
              </a>
              <a
                href={GITHUB_URL}
                className="btn btn-ghost"
                target="_blank"
                rel="noopener noreferrer"
              >
                ★ Star on GitHub
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap foot-inner">
          <div className="logo">
            <span className="logo-mark">⬡</span> PocketCode
          </div>
          <div className="foot-links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
          <div className="muted">© 2026 PocketCode · Not affiliated with Anthropic</div>
        </div>
      </footer>
    </>
  );
}
