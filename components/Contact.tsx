"use client";

import { useState } from "react";
import { ArrowUpRight, Mail, ArrowRight, Check } from "lucide-react";
import { playFeedback } from "@/lib/feedback";
import { AnimatedLinkButton, AnimateIcon } from "@/components/animate-ui";
import ThemeSpecularButton from "@/components/ThemeSpecularButton";
import BlurText from "@/components/BlurText";

const SOCIAL_LINKS = [
  { label: "GITHUB", url: "https://github.com/sarathkumarbhasa" },
  { label: "LINKEDIN", url: "https://www.linkedin.com/in/sarathakumarm3001/" },
  { label: "PORTFOLIO", url: "https://sarath-portfolio-delta.vercel.app/" },
];

function EmailScrambler() {
  const originalEmail = "bhasasarathkumar051@gmail.com";
  const [displayText, setDisplayText] = useState(originalEmail);
  const [isScrambling, setIsScrambling] = useState(false);
  const glyphs = "!@#$%^&*()_+~`|}{[]:;?><,./-=";

  const startScramble = () => {
    if (isScrambling) return;
    setIsScrambling(true);
 
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplayText(
        originalEmail
          .split("")
          .map((char, index) => {
            if (index < iteration) {
              return originalEmail[index];
            }
            if (char === "@" || char === ".") return char;
            return glyphs[Math.floor(Math.random() * glyphs.length)];
          })
          .join("")
      );

      iteration += 1.5;
      if (iteration >= originalEmail.length) {
        clearInterval(interval);
        setDisplayText(originalEmail);
        setIsScrambling(false);
      }
    }, 30);
  };

  return (
    <AnimatedLinkButton
      href={`mailto:${originalEmail}`}
      hoverLift={false}
      onMouseEnter={startScramble}
      className="flex items-center gap-2.5 sm:gap-3 font-mono text-xs sm:text-base md:text-lg text-accent tracking-wider uppercase font-semibold relative py-2 group select-all cursor-pointer max-w-full"
    >
      <AnimateIcon animation="bounce">
        <Mail className="w-4 h-4 text-accent shrink-0" />
      </AnimateIcon>
      <span className="break-all relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-right after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100">
        {displayText}
      </span>
      <AnimateIcon animation="nudge-tr">
        <ArrowUpRight className="w-4 h-4 text-accent shrink-0 opacity-60 group-hover:opacity-100 transition-opacity" />
      </AnimateIcon>
    </AnimatedLinkButton>
  );
}

export default function Contact() {
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setStatus("sending");
    playFeedback("send");

    const whatsappNum = "91807244332";
    const textMessage = `Hello Sarath,\n\nName: ${formData.name}\nEmail: ${formData.email}\nMessage: ${formData.message}`;
    const encodedText = encodeURIComponent(textMessage);
    const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodedText}`;

    setTimeout(() => {
      window.open(whatsappUrl, "_blank");
      setStatus("success");
      playFeedback("success");
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setStatus("idle"), 5000);
    }, 1200);
  };

  return (
    <section
      id="contact"
      className="relative w-full pt-20 md:pt-32 pb-24 sm:pb-12 px-4 sm:px-6 md:px-16 border-t border-borderDark z-10 bg-background"
    >
      <div className="max-w-7xl mx-auto flex flex-col gap-16">
        
        {/* Top Header */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm tracking-widest text-mutedGray">06 //</span>
          <span className="font-mono text-xs uppercase tracking-widest text-foreground font-semibold">
            CONTACT
          </span>
        </div>

        {/* Main content grid */}
        <div
          data-curtain-reveal
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start"
        >
          
          {/* Left Column: Header CTAs and Resume Shortcut */}
          <div className="lg:col-span-6 flex flex-col justify-between lg:min-h-[420px] gap-10">
            <div className="w-full flex flex-col items-start gap-6">
              <h2
                data-velocity-skew
                className="text-4xl sm:text-5xl md:text-7xl font-syne font-extrabold uppercase leading-none tracking-tight select-none flex flex-col will-change-transform"
              >
                <BlurText
                  as="span"
                  text="LET'S BUILD"
                  animateBy="words"
                  direction="bottom"
                  delay={80}
                  stepDuration={0.3}
                  blur={10}
                  distance={28}
                  className="text-stroke"
                />
                <BlurText
                  as="span"
                  text="SOMETHING"
                  animateBy="words"
                  direction="bottom"
                  delay={140}
                  stepDuration={0.32}
                  blur={10}
                  distance={28}
                  className="text-foreground"
                />
              </h2>
              
              <div className="mt-4 flex flex-col gap-4">
                <p className="font-mono text-xs uppercase tracking-widest text-mutedGray">
                  Drop an email or get in touch directly
                </p>
                <EmailScrambler />
              </div>
            </div>

            {/* Resume CV Download Card (Hiring Manager Value Add) */}
            <div className="flex flex-col gap-4 border border-borderDark bg-cardBg p-6 max-w-md relative group hover:border-accent/40 transition-colors">
              <div className="absolute top-2 right-4 font-mono text-[8px] text-mutedGray/40">CREDENTIAL_FILE</div>
              <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-foreground">
                Credentials &amp; CV
              </h4>
              <p className="font-mono text-[10px] text-mutedGray uppercase tracking-wider leading-relaxed">
                Looking for a quick summary of Sarath&apos;s academic standing and hackathon details? Download his CV here.
              </p>
              <ThemeSpecularButton
                variant="glass"
                size="sm"
                onClick={() => {
                  window.open("/Sarath Kumar Bhasa.docx", "_blank", "noopener,noreferrer");
                }}
                className="w-max mt-2 font-mono text-[10px] uppercase tracking-widest"
                style={{ padding: "10px 18px" }}
              >
                <span>[Download CV]</span>
                <AnimateIcon animation="nudge-r">
                  <ArrowRight className="w-3.5 h-3.5" />
                </AnimateIcon>
              </ThemeSpecularButton>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div className="lg:col-span-6 border border-borderDark bg-cardBg p-5 sm:p-8 relative shadow-xl">
            <div className="absolute top-2.5 right-4 font-mono text-[8px] text-mutedGray/50 select-none">
              SECURE_MAIL_v1.0
            </div>
            
            <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-accent mb-6">
              {"// SEND DIRECT MESSAGE"}
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="font-mono text-[9px] uppercase tracking-widest text-mutedGray font-semibold">
                  YOUR NAME
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={status === "sending"}
                  placeholder="E.G. JOHN DOE"
                  className="bg-background border border-borderDark focus:border-accent text-foreground font-mono text-xs p-3 outline-none transition-colors w-full rounded-none placeholder-mutedGray/40"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="email" className="font-mono text-[9px] uppercase tracking-widest text-mutedGray font-semibold">
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={status === "sending"}
                  placeholder="E.G. JOHN@EXAMPLE.COM"
                  className="bg-background border border-borderDark focus:border-accent text-foreground font-mono text-xs p-3 outline-none transition-colors w-full rounded-none placeholder-mutedGray/40"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="font-mono text-[9px] uppercase tracking-widest text-mutedGray font-semibold">
                  MESSAGE / BRIEF
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  required
                  disabled={status === "sending"}
                  placeholder="DESCRIBE THE ENGAGEMENT OPPORTUNITY..."
                  className="bg-background border border-borderDark focus:border-accent text-foreground font-mono text-xs p-3 outline-none transition-colors w-full rounded-none resize-none placeholder-mutedGray/40"
                />
              </div>

              <ThemeSpecularButton
                type="submit"
                variant={status === "success" ? "accent" : "glass"}
                size="md"
                autoAnimate={status === "idle"}
                disabled={status === "sending" || status === "success"}
                className="mt-2 w-full font-mono text-xs uppercase tracking-widest font-bold"
                style={{ padding: "16px 24px" }}
              >
                {status === "sending" ? (
                  <span>TRANSMITTING...</span>
                ) : status === "success" ? (
                  <>
                    <AnimateIcon animation="bounce">
                      <Check className="w-4 h-4" />
                    </AnimateIcon>
                    <span>MESSAGE TRANSMITTED SUCCESSFULLY!</span>
                  </>
                ) : (
                  <>
                    <span>TRANSMIT MESSAGE</span>
                    <AnimateIcon animation="nudge-r">
                      <ArrowRight className="w-4 h-4" />
                    </AnimateIcon>
                  </>
                )}
              </ThemeSpecularButton>
            </form>
          </div>

        </div>

        {/* Monospace links & Footer details */}
        <div className="flex flex-col gap-12 mt-12">
          {/* Socials */}
          <div className="flex flex-wrap gap-8 sm:gap-12 pb-8 border-b border-borderDark">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-xs md:text-sm tracking-widest uppercase font-semibold text-foreground hover:text-accent relative transition-colors py-1 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-full after:origin-right after:scale-x-0 after:bg-accent after:transition-transform after:duration-300 hover:after:origin-left hover:after:scale-x-100"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Bottom Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-mutedGray font-mono text-[10px] uppercase tracking-widest">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span>&copy; 2026 SARATH KUMAR BHASA</span>
              <span className="hidden sm:inline text-borderDark">&bull;</span>
              <span>TIRUPATI, INDIA</span>
            </div>
            
            <span>
              Designed &amp; Developed by{" "}
              <span className="text-foreground hover:text-accent cursor-default transition-colors">
                Sarath
              </span>
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
