"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Search, ArrowUpRight, ShieldCheck } from "lucide-react";
import AyurGraphLogo from "@/components/AyurGraphLogo";

function GitHubMark({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const SECTION_LINKS = [
  { label: "Discover", href: "#discover", id: "discover" },
  { label: "Methodology", href: "#methodology", id: "methodology" },
  { label: "Research Modules", href: "#modules", id: "modules" },
  { label: "Data Sources", href: "#data-sources", id: "data-sources" },
  { label: "About", href: "#about", id: "about" },
];

const MODULE_LINKS = [
  { label: "Botanical Digital Twin", href: "/digital-twin" },
  { label: "AI Research Copilot", href: "/copilot" },
  { label: "Comparative Workspace", href: "/workspace" },
  { label: "EthnoGraph", href: "/ethnograph" },
  { label: "Knowledge Miner", href: "/miner" },
  { label: "PhytoDiscover", href: "/phytodiscover" },
  { label: "FormulaLab", href: "/formulalab" },
  { label: "BioGuard", href: "/bioguard" },
  { label: "TimeLens", href: "/timelens" },
  { label: "EvidenceTrust", href: "/evidencetrust" },
  { label: "Hypothesis Studio", href: "/hypotheses" },
];

export default function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("discover");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = SECTION_LINKS.map((s) => s.id);
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent("ayurgraph:open-search"));
  };

  const openEthics = () => {
    window.dispatchEvent(new CustomEvent("ayurgraph:open-ethics"));
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-[background-color,border-color,backdrop-filter,box-shadow] duration-300 ${
          scrolled
            ? "bg-[#091A13]/95 backdrop-blur-md border-b border-[#8BA794]/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="Primary Landing Navigation"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 xl:gap-4"
        >
          {/* Left: Wordmark + Minimal Botanical Molecular Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E] rounded-md pr-2 shrink-0 whitespace-nowrap"
          >
            <AyurGraphLogo size={32} className="transition-transform duration-300 group-hover:scale-105 shrink-0" />
            <div className="flex flex-col">
              <span className="font-serif text-lg sm:text-xl font-semibold tracking-wide text-[#F7F5EE] leading-none whitespace-nowrap">
                AYURGRAPH<span className="text-[#C8833E]">-X</span>
              </span>
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#A7B5AA] uppercase mt-0.5 hidden sm:block whitespace-nowrap">
                BioCultural Intelligence
              </span>
            </div>
          </Link>

          {/* Centre: Smooth Scroll Section Links */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
            {SECTION_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors relative focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E] ${
                    isActive ? "text-[#F7F5EE]" : "text-[#A7B5AA] hover:text-[#F7F5EE]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 -bottom-0.5 h-[1.5px] bg-[#C8833E] rounded-full"
                    />
                  )}
                </a>
              );
            })}
          </div>

          {/* Right: Search Palette + Explore Platform + GitHub */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0E281D]/80 border border-[#8BA794]/20 hover:border-[#C8833E]/50 text-xs text-[#A7B5AA] hover:text-[#F7F5EE] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
              aria-label="Open global scientific search (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5 text-[#C8833E] shrink-0" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="font-mono text-[10px] px-1 py-0.5 rounded bg-[#091A13] border border-[#8BA794]/20 text-[#8BA794]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("ayurgraph:start-demo"))}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#C8833E]/40 bg-[#C8833E]/10 hover:bg-[#C8833E]/20 text-xs text-[#C8833E] font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
            >
              <span>3-Min Demo</span>
            </button>

            <button
              type="button"
              onClick={openEthics}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#8BA794]/20 hover:border-[#C8833E]/50 text-xs text-[#A7B5AA] hover:text-[#F7F5EE] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
              aria-label="Nagoya Protocol Ethics Governance"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C8833E] shrink-0" />
              <span className="hidden xl:inline">Ethics</span>
            </button>

            <a
              href="https://github.com/kayalvizhij-2008-it/AYURGRAPH-X"
              target="_blank"
              rel="noreferrer"
              aria-label="AYURGRAPH-X GitHub Repository"
              className="p-2 rounded-lg border border-[#8BA794]/20 hover:border-[#C8833E]/50 text-[#A7B5AA] hover:text-[#F7F5EE] shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
            >
              <GitHubMark className="w-4 h-4" />
            </a>

            <Link
              href="/pathway"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C8833E] hover:bg-[#D9924C] text-[#091A13] text-xs font-semibold tracking-wide whitespace-nowrap transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F5EE]"
            >
              <span>Explore Platform</span>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#8BA794]/25 text-[#F7F5EE] hover:bg-[#153A2A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8833E]"
              aria-label="Open mobile navigation drawer"
              aria-expanded={mobileOpen}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
          <div className="w-80 max-w-[88vw] h-full bg-[#091A13] border-l border-[#8BA794]/20 p-6 flex flex-col justify-between overflow-y-auto text-[#F7F5EE]">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#8BA794]/15">
                <div className="flex items-center gap-2.5">
                  <AyurGraphLogo size={28} />
                  <span className="font-serif text-base font-semibold tracking-wide">
                    AYURGRAPH<span className="text-[#C8833E]">-X</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-md text-[#A7B5AA] hover:text-[#F7F5EE] hover:bg-[#153A2A]"
                  aria-label="Close mobile menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openSearch();
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#0E281D] border border-[#8BA794]/25 text-xs text-[#A7B5AA]"
              >
                <span className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-[#C8833E]" />
                  <span>Search Scientific Index...</span>
                </span>
                <kbd className="font-mono text-[10px] text-[#8BA794]">⌘K</kbd>
              </button>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8BA794] mb-2">
                  Sections
                </div>
                <div className="space-y-1">
                  {SECTION_LINKS.map((link) => (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 rounded-lg text-sm text-[#F7F5EE] hover:bg-[#153A2A] transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8BA794] mb-2">
                  Platform Modules
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {MODULE_LINKS.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-[#A7B5AA] hover:text-[#F7F5EE] hover:bg-[#153A2A] transition-colors"
                    >
                      <span>{m.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#C8833E]" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#8BA794]/15 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  window.dispatchEvent(new CustomEvent("ayurgraph:start-demo"));
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#C8833E]/45 bg-[#C8833E]/15 text-xs text-[#C8833E] font-medium"
              >
                <span>Launch 3-Min Judge Demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openEthics();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#8BA794]/25 text-xs text-[#F7F5EE] hover:bg-[#153A2A]"
              >
                <ShieldCheck className="w-4 h-4 text-[#C8833E]" />
                <span>Nagoya Ethics Governance</span>
              </button>
              <Link
                href="/pathway"
                onClick={() => setMobileOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C8833E] text-[#091A13] text-xs font-semibold"
              >
                <span>Explore Platform</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
