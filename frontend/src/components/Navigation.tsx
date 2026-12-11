"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import {
  Compass,
  Network,
  BookOpen,
  FlaskConical,
  Layers,
  ShieldAlert,
  History,
  FileCheck2,
  Sparkles,
  Search,
  ShieldCheck,
  X,
  Menu,
  ChevronRight,
  Leaf,
  Bot,
  Scale,
  Play,
} from "lucide-react";
import { API_BASE, apiFetch, DataSourceMode, getDataMode, subscribeDataMode } from "@/lib/api";
import AyurGraphLogo from "@/components/AyurGraphLogo";
import CommandPalette from "@/components/CommandPalette";
import NagoyaEthicsModal from "@/components/NagoyaEthicsModal";
import DemoModeOverlay from "@/components/DemoModeOverlay";

const NAV_ITEMS = [
  { label: "Overview", href: "/", icon: Compass },
  { label: "Digital Twin", href: "/digital-twin", icon: Leaf, badge: "3D Twin" },
  { label: "EthnoGraph", href: "/ethnograph", icon: Network, badge: "Graph" },
  { label: "Knowledge Miner", href: "/miner", icon: BookOpen, badge: "NLP" },
  { label: "PhytoDiscover", href: "/phytodiscover", icon: FlaskConical, badge: "Bioactivity" },
  { label: "FormulaLab", href: "/formulalab", icon: Layers, badge: "Formulations" },
  { label: "BioGuard", href: "/bioguard", icon: ShieldAlert, badge: "IUCN / GBIF" },
  { label: "TimeLens", href: "/timelens", icon: History, badge: "Timeline" },
  { label: "EvidenceTrust", href: "/evidencetrust", icon: FileCheck2, badge: "Audit" },
  { label: "Hypothesis Studio", href: "/hypotheses", icon: Sparkles, badge: "Explainable" },
  { label: "AI Copilot", href: "/copilot", icon: Bot, badge: "Voice & Gaps" },
  { label: "Workspace", href: "/workspace", icon: Scale, badge: "Compare" },
];

interface SearchItem {
  id: string;
  url: string;
  title: string;
  subtitle?: string;
  match_type?: string;
}

interface SearchResponse {
  query: string;
  total_hits: number;
  results: Record<string, SearchItem[]>;
}

export default function Navigation({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLandingPage = pathname === "/";

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showEthicsModal, setShowEthicsModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [dataMode, setDataMode] = useState<DataSourceMode>("live");
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDataMode(getDataMode());
    return subscribeDataMode(setDataMode);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileSearchOpen(false);
  }, [pathname]);

  // Global keyboard shortcut (Ctrl+K / Cmd+K) and custom events from landing page
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    };
    const handleOpenSearch = () => setShowCommandPalette(true);
    const handleOpenEthics = () => setShowEthicsModal(true);

    window.addEventListener("keydown", handleGlobalKeys);
    window.addEventListener("ayurgraph:open-search", handleOpenSearch);
    window.addEventListener("ayurgraph:open-ethics", handleOpenEthics);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeys);
      window.removeEventListener("ayurgraph:open-search", handleOpenSearch);
      window.removeEventListener("ayurgraph:open-ethics", handleOpenEthics);
    };
  }, []);

  // Click outside search container to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchResults(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search query for module workspace header
  useEffect(() => {
    if (isLandingPage || !searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await apiFetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery, isLandingPage]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (searchResults && searchResults.total_hits > 0) {
        for (const cat of ["plants", "compounds", "targets", "pathways", "diseases", "formulations"]) {
          const items = searchResults.results[cat];
          if (items && items.length > 0) {
            router.push(items[0].url);
            setSearchQuery("");
            setSearchResults(null);
            setIsMobileSearchOpen(false);
            return;
          }
        }
      }
    } else if (e.key === "Escape") {
      setSearchQuery("");
      setSearchResults(null);
    }
  };

  if (isLandingPage) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen bg-[#091A13] text-[#F7F5EE]">
          {children}
          <CommandPalette open={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
          <NagoyaEthicsModal open={showEthicsModal} onClose={() => setShowEthicsModal(false)} />
          <DemoModeOverlay />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-botanical-parchment text-botanical-charcoal font-sans">
        {/* Top Research Header */}
        <header className="sticky top-0 z-40 bg-botanical-forest-deep text-botanical-parchment border-b border-botanical-forest-mid shadow-botanical px-4 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-1.5 rounded-md md:hidden text-botanical-sage-light hover:text-botanical-parchment hover:bg-botanical-forest border border-botanical-forest-mid"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link href="/" className="flex items-center gap-3 group">
                <AyurGraphLogo size={34} className="group-hover:scale-105 transition-transform" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-lg font-semibold tracking-wide text-botanical-parchment">
                      AYURGRAPH<span className="text-botanical-amber">-X</span>
                    </span>
                    <span className="text-[10px] tracking-wider uppercase px-1.5 py-0.5 rounded bg-botanical-forest-light/60 text-botanical-sage-light border border-botanical-forest-light">
                      Preclinical Intel
                    </span>
                  </div>
                  <p className="text-[11px] text-botanical-sage-light/70 hidden sm:block">
                    Connecting Traditional Knowledge with Molecular Science
                  </p>
                </div>
              </Link>
            </div>

            {/* Global Scientific Search Bar (Desktop) */}
            <div ref={searchRef} className="relative flex-1 max-w-md hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-botanical-sage-light/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search plants, compounds, targets... (or Ctrl+K)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full bg-botanical-forest-deep/90 border border-botanical-forest-mid focus:border-botanical-amber text-xs text-botanical-parchment pl-9 pr-14 py-2 rounded-md outline-none placeholder-botanical-sage-light/40 transition-colors"
                />
                {searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults(null);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-botanical-sage-light/60 hover:text-botanical-parchment"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowCommandPalette(true)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-botanical-forest border border-botanical-forest-mid text-botanical-sage-light/80 hover:border-botanical-amber"
                    aria-label="Open command palette"
                  >
                    ⌘K
                  </button>
                )}
              </div>

              {/* Live Search Results Dropdown */}
              {searchResults && searchResults.total_hits > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-botanical-forest border border-botanical-forest-mid rounded-md shadow-2xl p-3 z-50 max-h-96 overflow-y-auto">
                  <div className="text-[10px] uppercase tracking-wider text-botanical-amber font-mono mb-2 flex justify-between items-center">
                    <span>
                      Found {searchResults.total_hits} results for &quot;{searchResults.query}&quot;
                    </span>
                    <span className="text-[9px] text-botanical-sage-light/60">
                      {isSearching ? "Searching..." : "Press Enter for top result"}
                    </span>
                  </div>
                  {Object.entries(searchResults.results).map(([category, items]) => {
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={category} className="mb-3">
                        <div className="text-[11px] font-semibold text-botanical-sage-light uppercase tracking-wider mb-1">
                          {category} ({items.length})
                        </div>
                        <div className="space-y-1">
                          {items.slice(0, 3).map((item) => (
                            <Link
                              key={item.id}
                              href={item.url}
                              onClick={() => {
                                setSearchQuery("");
                                setSearchResults(null);
                              }}
                              className="block px-2.5 py-1.5 rounded bg-botanical-forest-deep/60 hover:bg-botanical-forest-light text-xs text-botanical-parchment transition-colors"
                            >
                              <div className="font-medium text-botanical-parchment flex items-center justify-between">
                                <span>{item.title}</span>
                                <span className="text-[10px] font-mono text-botanical-amber/80">
                                  {item.match_type}
                                </span>
                              </div>
                              <div className="text-[11px] text-botanical-sage-light/70 truncate">
                                {item.subtitle}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Top Status & Ethics Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Search Icon Toggle */}
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className="p-1.5 rounded-md md:hidden text-botanical-sage-light hover:text-botanical-parchment hover:bg-botanical-forest border border-botanical-forest-mid"
                aria-label="Toggle search bar"
              >
                <Search className="w-4 h-4" />
              </button>

              <div
                className={`hidden lg:flex items-center gap-2 px-2.5 py-1 rounded border text-[11px] ${
                  dataMode === "demo"
                    ? "bg-[#241D11] border-[#C8833E]/40"
                    : "bg-botanical-forest border-botanical-forest-mid"
                }`}
                title={
                  dataMode === "demo"
                    ? "FastAPI backend unreachable — showing labeled DEMO DATA snapshot"
                    : "Connected to FastAPI backend adapters"
                }
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    dataMode === "demo" ? "bg-[#C8833E]" : "bg-emerald-400"
                  }`}
                />
                <span className="text-botanical-sage-light">
                  {dataMode === "demo" ? "Mode:" : "Adapters:"}
                </span>
                <span className="font-mono text-botanical-amber">
                  {dataMode === "demo" ? "DEMO DATA (Connected Fallback)" : "ChEMBL • PubChem • GBIF"}
                </span>
              </div>

              <button
                onClick={() => window.dispatchEvent(new CustomEvent("ayurgraph:start-demo"))}
                className="flex items-center gap-1.5 text-xs bg-botanical-amber/15 text-botanical-amber hover:bg-botanical-amber/25 px-2.5 py-1 rounded border border-botanical-amber/40 transition-colors"
                title="Launch 3-Minute Guided Judge Demo"
              >
                <Play className="w-3 h-3" />
                <span className="hidden sm:inline">3-Min Demo</span>
              </button>

              <button
                onClick={() => setShowEthicsModal(true)}
                className="flex items-center gap-1.5 text-xs text-botanical-sage-light hover:text-botanical-parchment px-2.5 py-1 rounded border border-botanical-forest-mid hover:border-botanical-amber/50 transition-colors"
                title="Traditional Knowledge & Research Ethics"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-botanical-amber" />
                <span className="hidden sm:inline">Nagoya Ethics</span>
              </button>
            </div>
          </div>

          {/* Mobile Search Dropdown Bar */}
          {isMobileSearchOpen && (
            <div className="mt-3 pt-3 border-t border-botanical-forest-mid md:hidden">
              <div className="relative">
                <Search className="w-4 h-4 text-botanical-sage-light/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  placeholder="Search plants, compounds, targets... (Enter to go)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  className="w-full bg-botanical-forest-deep border border-botanical-forest-mid focus:border-botanical-amber text-xs text-botanical-parchment pl-9 pr-8 py-2 rounded-md outline-none"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults(null);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-botanical-sage-light/60 hover:text-botanical-parchment"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchResults && searchResults.total_hits > 0 && (
                <div className="mt-2 bg-botanical-forest border border-botanical-forest-mid rounded-md p-3 max-h-64 overflow-y-auto">
                  <div className="text-[10px] uppercase tracking-wider text-botanical-amber font-mono mb-2">
                    Found {searchResults.total_hits} results
                  </div>
                  {Object.entries(searchResults.results).map(([category, items]) => {
                    if (!items || items.length === 0) return null;
                    return (
                      <div key={category} className="mb-2">
                        <div className="text-[10px] font-semibold text-botanical-sage-light uppercase tracking-wider mb-1">
                          {category}
                        </div>
                        <div className="space-y-1">
                          {items.slice(0, 2).map((item) => (
                            <Link
                              key={item.id}
                              href={item.url}
                              onClick={() => {
                                setSearchQuery("");
                                setSearchResults(null);
                                setIsMobileSearchOpen(false);
                              }}
                              className="block px-2 py-1 rounded bg-botanical-forest-deep text-xs text-botanical-parchment"
                            >
                              <div className="font-medium flex justify-between">
                                <span>{item.title}</span>
                                <span className="text-[9px] font-mono text-botanical-amber">
                                  {item.match_type}
                                </span>
                              </div>
                              <div className="text-[10px] text-botanical-sage-light/70 truncate">
                                {item.subtitle}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </header>

        {/* Mobile Off-Canvas Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-sm flex">
            <div className="w-72 bg-botanical-parchment h-full shadow-2xl flex flex-col justify-between p-4 overflow-y-auto">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border mb-3">
                  <div className="flex items-center gap-2">
                    <AyurGraphLogo size={28} />
                    <span className="font-serif font-bold text-sm text-botanical-forest">AYURGRAPH-X</span>
                  </div>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1 rounded text-botanical-charcoal-muted hover:text-botanical-charcoal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-[10px] font-mono uppercase tracking-wider text-botanical-charcoal-muted px-2 py-1 font-semibold">
                  Research Modules
                </div>
                <nav className="mt-1 space-y-1">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all ${
                          isActive
                            ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                            : "text-botanical-charcoal hover:bg-botanical-parchment-surface"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${isActive ? "text-botanical-amber" : "text-botanical-sage"}`}
                          />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-botanical-parchment-surface text-botanical-charcoal-muted border border-botanical-parchment-border">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>

                <div className="mt-4 p-3 rounded-lg border border-botanical-amber/30 bg-botanical-amber-light/30">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-botanical-amber-deep">
                    <Sparkles className="w-3.5 h-3.5 text-botanical-amber" />
                    <span>Signature Pathway</span>
                  </div>
                  <p className="text-[11px] text-botanical-charcoal-muted mt-1 leading-snug">
                    8-stage traceable Evidence-to-Discovery chain.
                  </p>
                  <Link
                    href="/pathway"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="mt-2 inline-flex items-center justify-center w-full py-1.5 px-2 bg-botanical-forest text-botanical-parchment text-xs font-medium rounded hover:bg-botanical-forest-mid transition-colors shadow-sm"
                  >
                    Launch Pathway Explorer →
                  </Link>
                </div>
              </div>

              <div className="pt-3 border-t border-botanical-parchment-border text-[11px] text-botanical-charcoal-muted space-y-1">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setShowEthicsModal(true);
                  }}
                  className="w-full flex items-center justify-between p-2 rounded bg-botanical-parchment-surface text-botanical-forest font-medium text-xs mb-2"
                >
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-botanical-amber" />
                    <span>Nagoya Ethics Governance</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <div className="flex justify-between">
                  <span>Platform Version</span>
                  <span className="font-mono text-botanical-charcoal">v1.0.0</span>
                </div>
              </div>
            </div>
            <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
          </div>
        )}

        {/* Main App Layout: Sidebar + Workspace */}
        <div className="flex-1 flex max-w-7xl w-full mx-auto">
          <aside className="w-64 shrink-0 border-r border-botanical-parchment-border bg-botanical-parchment-card/60 p-4 hidden md:flex flex-col justify-between">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-botanical-charcoal-muted px-3 py-1 font-semibold">
                Research Modules
              </div>
              <nav className="mt-2 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all ${
                        isActive
                          ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                          : "text-botanical-charcoal hover:bg-botanical-parchment-surface hover:text-botanical-forest"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={`w-4 h-4 ${isActive ? "text-botanical-amber" : "text-botanical-sage"}`}
                        />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                            isActive
                              ? "bg-botanical-forest-light text-botanical-amber"
                              : "bg-botanical-parchment-surface text-botanical-charcoal-muted border border-botanical-parchment-border"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-6 p-3 rounded-lg border border-botanical-amber/30 bg-botanical-amber-light/40">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-botanical-amber-deep">
                  <Sparkles className="w-3.5 h-3.5 text-botanical-amber" />
                  <span>Signature Feature</span>
                </div>
                <p className="text-[11px] text-botanical-charcoal-muted mt-1 leading-relaxed">
                  Explore the 8-stage traceable Evidence-to-Discovery chain from traditional text to molecular target.
                </p>
                <Link
                  href="/pathway"
                  className="mt-2.5 inline-flex items-center justify-center w-full py-1.5 px-2 bg-botanical-forest text-botanical-parchment text-xs font-medium rounded hover:bg-botanical-forest-mid transition-colors shadow-sm"
                >
                  Launch Pathway Explorer →
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-botanical-parchment-border text-[11px] text-botanical-charcoal-muted space-y-1">
              <div className="flex items-center justify-between">
                <span>Platform Version</span>
                <span className="font-mono text-botanical-charcoal">v1.0.0</span>
              </div>
              <div className="flex items-center justify-between">
                <span>EthnoHack Edition</span>
                <span className="text-botanical-amber font-medium">2026</span>
              </div>
            </div>
          </aside>

          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-botanical-parchment">
            {children}
          </main>
        </div>

        <CommandPalette open={showCommandPalette} onClose={() => setShowCommandPalette(false)} />
        <NagoyaEthicsModal open={showEthicsModal} onClose={() => setShowEthicsModal(false)} />
        <DemoModeOverlay />
      </div>
    </MotionConfig>
  );
}
