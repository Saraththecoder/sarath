"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Terminal as TerminalIcon,
  Command,
  FileText,
  FolderGit2,
  Cpu,
  Mail,
  User,
} from "lucide-react";
import { playFeedback } from "@/lib/feedback";
import { AnimatedButton } from "@/components/animate-ui";
import BlurText from "@/components/BlurText";
import PromptBar, {
  type PromptCommand,
  type PromptModel,
  type PromptSendMeta,
  type PromptSource,
} from "@/components/PromptBar";
import { useThemeColors } from "@/lib/useThemeColors";

interface HistoryItem {
  command: string;
  meta?: string;
  output: React.ReactNode;
}

const CONSOLE_SOURCES: PromptSource[] = [
  { key: "about", name: "About", description: "Academic & leadership profile", icon: User },
  { key: "skills", name: "Skills", description: "Frontend, AI/ML & cloud stack", icon: Cpu },
  { key: "projects", name: "Projects", description: "Featured builds & hackathons", icon: FolderGit2 },
  { key: "contact", name: "Contact", description: "Email, LinkedIn & GitHub", icon: Mail },
  { key: "resume", name: "Resume", description: "Sarath Kumar Bhasa CV (.docx)", icon: FileText },
];

const CONSOLE_COMMANDS: PromptCommand[] = [
  { key: "help", name: "/help", description: "List all available console commands" },
  { key: "about", name: "/about", description: "Statement of purpose & focus" },
  { key: "skills", name: "/skills", description: "Overview of technical toolchain" },
  { key: "projects", name: "/projects", description: "Top-tier digital releases" },
  { key: "contact", name: "/contact", description: "Get in touch & social connections" },
  { key: "secret", name: "/secret", description: "Encrypted internship report" },
  { key: "clear", name: "/clear", description: "Purge console history" },
];

const CONSOLE_MODELS: PromptModel[] = [
  { key: "skb-os", name: "SKB-OS v1", tag: "Console" },
  { key: "ml-core", name: "ML-Core", tag: "Neural" },
];

export default function TerminalConsole() {
  const colors = useThemeColors();
  const [history, setHistory] = useState<HistoryItem[]>([
    {
      command: "welcome",
      output: (
        <div className="font-mono text-xs uppercase tracking-wider text-mutedGray">
          <p className="text-accent font-bold mb-1 flex items-center gap-2">
            <TerminalIcon className="w-4 h-4" />
            SARATH KUMAR BHASA -- INTERACTIVE CONSOLE v1.0.0
          </p>
          <p>TYPE A COMMAND, USE / FOR COMMANDS, @ FOR CONTEXT, OR CLICK A TAG BELOW.</p>
          <p className="mt-1">TYPE <span className="text-foreground underline">help</span> FOR A LIST OF VALID COMMANDS.</p>
        </div>
      ),
    },
  ]);

  const consoleBodyRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (consoleBodyRef.current) {
      consoleBodyRef.current.scrollTo({
        top: consoleBodyRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleCommand = (cmdText: string, meta?: PromptSendMeta) => {
    const raw = cmdText.trim();
    if (!raw) return;

    const normalized = raw.toLowerCase();
    const firstToken = normalized.replace(/^[/@]+/, "").split(/\s+/)[0];
    const resolvedCmd =
      firstToken === "resume" || normalized.includes("@resume")
        ? "resume"
        : ["help", "about", "skills", "projects", "contact", "secret", "clear"].includes(firstToken)
        ? firstToken
        : normalized.includes("@about")
        ? "about"
        : normalized.includes("@skills")
        ? "skills"
        : normalized.includes("@projects")
        ? "projects"
        : normalized.includes("@contact")
        ? "contact"
        : firstToken;

    let output: React.ReactNode = "";

    switch (resolvedCmd) {
      case "help":
        output = (
          <div className="flex flex-col gap-1 font-mono text-[11px] text-mutedGray uppercase">
            <p className="text-foreground font-semibold">VALID COMMANDS (OR TYPE /):</p>
            <p className="pl-4"><span className="text-accent">about</span>     - STATEMENT OF PURPOSE & FOCUS</p>
            <p className="pl-4"><span className="text-accent">skills</span>    - OVERVIEW OF TECHNICAL TOOLCHAIN</p>
            <p className="pl-4"><span className="text-accent">projects</span>  - TOP-TIER DIGITAL RELEASES</p>
            <p className="pl-4"><span className="text-accent">contact</span>   - GET IN TOUCH & SOCIAL CONNECTIONS</p>
            <p className="pl-4"><span className="text-accent">resume</span>    - CREDENTIALS & CV LINK</p>
            <p className="pl-4"><span className="text-accent">secret</span>    - ENCRYPTED INTERNSHIP REPORT</p>
            <p className="pl-4"><span className="text-accent">clear</span>     - PURGE CONSOLE HISTORY</p>
          </div>
        );
        break;

      case "about":
        output = (
          <div className="font-mono text-[11px] text-mutedGray uppercase leading-relaxed">
            <p className="text-foreground font-semibold mb-1">ABOUT SARATH:</p>
            <p>B.Tech Artificial Intelligence and Machine Learning student at AITS Tirupati.</p>
            <p>GPA: 9.03 / 10 &middot; Google Student Ambassador &middot; GSSoC Contributor.</p>
            <p className="mt-2">I design and develop responsive, high-performance web products that leverage ML backends and feature rich visual interactions.</p>
          </div>
        );
        break;

      case "skills":
        output = (
          <div className="font-mono text-[11px] text-mutedGray uppercase flex flex-col gap-2">
            <p className="text-foreground font-semibold">TECHNICAL CAPABILITIES:</p>
            <div>
              <p className="text-accent font-semibold">[FRONTEND]</p>
              <p>REACT &bull; NEXT.JS &bull; TYPESCRIPT &bull; TAILWIND CSS &bull; HTML/CSS</p>
            </div>
            <div>
              <p className="text-accent font-semibold">[AI & BACKEND]</p>
              <p>PYTHON &bull; FASTAPI &bull; FLASK &bull; OPENCV &bull; GEMINI AI</p>
            </div>
            <div>
              <p className="text-accent font-semibold">[DATABASE & PLATFORMS]</p>
              <p>MONGODB &bull; FIREBASE &bull; GITHUB &bull; VERCEL &bull; GCLOUD</p>
            </div>
          </div>
        );
        break;

      case "projects":
        output = (
          <div className="font-mono text-[11px] text-mutedGray uppercase flex flex-col gap-2">
            <p className="text-foreground font-semibold">SELECTED RELEASES:</p>
            <div>
              <p className="text-accent font-semibold">01 // AITS CANTEEN</p>
              <p>COLLEGE ORDERING PLATFORM INTEGRATING FIREBASE & GEMINI ADMIN SUITE.</p>
            </div>
            <div>
              <p className="text-accent font-semibold">02 // FITSTREAK</p>
              <p>GAMIFIED FITNESS TRACKING PLATFORM BUILT WITH NEXT.JS 14 & MONGODB.</p>
            </div>
            <div>
              <p className="text-accent font-semibold">03 // FRAUDSHIELD AI</p>
              <p>AI GRAPH TRAVERSAL FRAUD DETECTION SYSTEM PITCHED TO AP POLICE DEPT.</p>
            </div>
          </div>
        );
        break;

      case "contact":
        output = (
          <div className="font-mono text-[11px] text-mutedGray uppercase leading-relaxed">
            <p className="text-foreground font-semibold mb-1">COMMUNICATION PATHWAYS:</p>
            <p>EMAIL    : bhasasarathkumar051@gmail.com</p>
            <p>LINKEDIN : linkedin.com/in/sarathakumarm3001</p>
            <p>GITHUB   : github.com/sarathkumarbhasa</p>
          </div>
        );
        break;

      case "resume":
        output = (
          <div className="font-mono text-[11px] text-mutedGray uppercase leading-relaxed">
            <p className="text-foreground font-semibold mb-1">CURRICULUM VITAE:</p>
            <p>FILE: Sarath Kumar Bhasa.docx</p>
            <a
              href="/Sarath Kumar Bhasa.docx"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-1.5 text-accent underline hover:text-foreground transition-colors"
            >
              [OPEN / DOWNLOAD CV]
            </a>
          </div>
        );
        break;

      case "secret":
        output = (
          <div className="font-mono text-[11px] border border-accent/40 bg-accent/5 p-4 uppercase leading-relaxed text-foreground">
            <p className="text-accent font-extrabold text-sm mb-1">[ACCESS GRANTED -- SECRET ENVELOPE]</p>
            <p className="font-semibold text-xs mt-2">LOOKING FOR A HIGH-PERFORMANCE INTERN?</p>
            <p className="text-mutedGray mt-1">SARATH HAS THE SYSTEM CAPACITY FOR IMMEDIATE DEPLOYMENT:</p>
            <ul className="list-disc pl-4 mt-2 text-mutedGray flex flex-col gap-1">
              <li>9.03 CGPA IN ARTIFICIAL INTELLIGENCE & ML</li>
              <li>GOOGLE STUDENT AMBASSADOR 2026 (LEADERSHIP)</li>
              <li>PROVEN HACKATHON TACTICIAN (2X FINALIST)</li>
              <li>MERGED PRs IN GSSOC (OPEN-SOURCE CODEBASES)</li>
            </ul>
            <p className="text-accent font-semibold mt-3">CONTACT DIRECTLY: bhasasarathkumar051@gmail.com</p>
          </div>
        );
        break;

      case "clear":
        setHistory([]);
        return;

      default:
        playFeedback("error");
        output = (
          <p className="font-mono text-xs text-red-500 uppercase">
            COMMAND NOT FOUND: &quot;{normalized}&quot;. TYPE &quot;help&quot; OR &quot;/&quot; FOR OPTIONS.
          </p>
        );
    }

    if (
      resolvedCmd === "help" ||
      resolvedCmd === "about" ||
      resolvedCmd === "skills" ||
      resolvedCmd === "projects" ||
      resolvedCmd === "contact" ||
      resolvedCmd === "resume" ||
      resolvedCmd === "secret"
    ) {
      playFeedback(resolvedCmd === "secret" ? "success" : "send");
    }

    const metaLabel = meta?.model
      ? `${meta.model.name} · ${meta.effort}`
      : undefined;

    setHistory((prev) => [...prev, { command: raw, meta: metaLabel, output }]);
  };

  return (
    <section
      id="console"
      className="relative w-full py-16 md:py-24 px-4 sm:px-6 md:px-16 border-t border-borderDark z-10 bg-background"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Section Header */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm tracking-widest text-mutedGray">05.5 //</span>
          <BlurText
            as="span"
            text="INTERACTIVE SYSTEM CONSOLE"
            animateBy="words"
            direction="bottom"
            delay={55}
            stepDuration={0.25}
            blur={6}
            distance={16}
            className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold"
          />
        </div>

        {/* Terminal Window */}
        <div
          data-curtain-reveal
          className="w-full max-w-4xl mx-auto border border-borderDark bg-cardBg shadow-lg rounded-none overflow-visible"
        >
          {/* macOS-style Header */}
          <div className="w-full bg-cardElevated border-b border-borderDark px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-accent opacity-80" />
              <div className="w-2.5 h-2.5 rounded-full bg-mutedGray/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-borderDark" />
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px] text-mutedGray uppercase tracking-wider">
              <Command className="w-3 h-3" />
              <span>guest-session@skb-portfolio:~</span>
            </div>

            <div className="w-10" />
          </div>

          {/* Terminal Console Output area */}
          <div
            ref={consoleBodyRef}
            className="w-full h-64 sm:h-80 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4"
          >
            {history.map((item, idx) => (
              <div key={idx} className="flex flex-col gap-1.5">
                {item.command !== "welcome" && (
                  <div className="flex items-center justify-between gap-2 font-mono text-xs flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-accent font-semibold">guest@skb-portfolio:~$</span>
                      <span className="text-foreground font-medium break-all">{item.command}</span>
                    </div>
                    {item.meta && (
                      <span className="text-[9px] text-mutedGray/70 uppercase tracking-widest">
                        [{item.meta}]
                      </span>
                    )}
                  </div>
                )}
                <div>{item.output}</div>
              </div>
            ))}
          </div>

          {/* React Bits PromptBar Composer */}
          <div className="w-full bg-cardElevated border-t border-borderDark p-2.5 sm:p-3">
            <PromptBar
              width="100%"
              radius={6}
              maxRows={3}
              placeholder="Type a command, / for slash menu, or @ for sections..."
              sources={CONSOLE_SOURCES}
              commands={CONSOLE_COMMANDS}
              models={CONSOLE_MODELS}
              defaultModel="skb-os"
              efforts={["Fast", "Std", "Deep", "Max"]}
              defaultEffort="Std"
              background={colors.background}
              color={colors.foreground}
              menuBackground={colors.cardBg}
              sparkColor={colors.accent}
              onSend={(text, meta) => handleCommand(text, meta)}
            />
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="w-full flex flex-col items-center gap-4">
          <span className="font-mono text-[10px] text-mutedGray uppercase tracking-widest font-semibold">
            QUICK ACTION TAGS (FOR MOBILE / FAST ACCESS)
          </span>
          <div className="flex flex-wrap justify-center gap-3">
            {["about", "skills", "projects", "contact", "secret", "clear"].map((cmd) => (
              <AnimatedButton
                key={cmd}
                hoverLift
                onClick={() => handleCommand(cmd)}
                className="px-4 py-2 border border-borderDark bg-cardBg text-foreground font-mono text-xs uppercase hover:bg-accent hover:border-accent hover:text-background transition-colors duration-200"
              >
                [{cmd}]
              </AnimatedButton>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
