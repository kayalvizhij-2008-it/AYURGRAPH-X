"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
  Mic,
  Bookmark,
  Settings,
  Radar,
  Bell,
  HelpCircle,
  GitBranch,
  UserCircle2,
  FolderKanban,
  AlertTriangle,
} from "lucide-react";
import { API_BASE } from "@/lib/api";
import { ResearchProvider, useResearchContext } from "@/context/ResearchContext";
import AyurVoiceGlobalDock from "@/components/AyurVoiceGlobalDock";

const NAV_GROUPS = [
  {
    title: "Discovery Core",
    items: [
      { label: "Overview", href: "/", icon: Compass },
      { label: "EthnoGraph", href: "/ethnograph", icon: Network, badge: "2D/3D" },
      { label: "Knowledge Miner", href: "/miner", icon: BookOpen, badge: "PubMed" },
      { label: "PhytoDiscover", href: "/phytodiscover", icon: FlaskConical, badge: "ChEMBL" },
      { label: "FormulaLab", href: "/formulalab", icon: Layers, badge: "Synergy" },
      { label: "BioGuard", href: "/bioguard", icon: ShieldAlert, badge: "IUCN" },
      { label: "TimeLens", href: "/timelens", icon: History, badge: "3000y" },
      { label: "EvidenceTrust", href: "/evidencetrust", icon: FileCheck2, badge: "6-Tier" },
      { label: "Hypothesis Studio", href: "/hypotheses", icon: Sparkles, badge: "Dossier" },
    ],
  },
  {
    title: "Intelligence & Voice",
    items: [
      { label: "Pathway Simulator", href: "/pathway", icon: GitBranch, badge: "8-Stage" },
      { label: "Gap & Conflict Radar", href: "/intelligence", icon: Radar, badge: "Radar" },
      { label: "AYURVOICE", href: "/ayurvoice", icon: Mic, badge: "Voice AI" },
      { label: "Research Library", href: "/library", icon: Bookmark, badge: "Saved" },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export default function Navigation({ children }: { children: React.ReactNode }) {
  return (
    <ResearchProvider>
      <NavigationShell>{children}</NavigationShell>
    </ResearchProvider>
  );
}

function NavigationShell({ children }: { children: React.ReactNode }) {
  const { activePlantId, setActivePlantId, setActivePlantName } = useResearchContext();
  const [contextPlants, setContextPlants] = useState<any[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any>(null);
  const [showEthicsModal, setShowEthicsModal] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showChangesMenu, setShowChangesMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);
  const [voiceReady, setVoiceReady] = useState<boolean>(false);
  const [recentChanges, setRecentChanges] = useState<any[]>([]);
  const [workspaceCount, setWorkspaceCount] = useState<number>(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const changesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileSearchOpen(false);
    setShowChangesMenu(false);
  }, [pathname]);

  // Independent lightweight status probes
  useEffect(() => {
    fetch(`${API_BASE}/analytics/overview`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setApiHealthy(true);
          setWorkspaceCount(d.metrics?.workspace_saved || 0);
          setVoiceReady(d.data_sources?.elevenlabs === "Active");
        } else {
          setApiHealthy(false);
        }
      })
      .catch(() => setApiHealthy(false));

    fetch(`${API_BASE}/analytics/changes`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.changes) setRecentChanges(d.changes.slice(0, 5));
      })
      .catch(() => {});

    if (contextPlants.length === 0) {
      fetch(`${API_BASE}/plants`)
        .then((r) => (r.ok ? r.json() : []))
        .then((list) => {
          if (Array.isArray(list) && list.length > 0) setContextPlants(list);
        })
        .catch(() => {});
    }
  }, [pathname, contextPlants.length]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchResults(null);
      }
      if (changesRef.current && !changesRef.current.contains(event.target as Node)) {
        setShowChangesMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setSearchResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.error("Search error:", err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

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

  const activeRouteLabel =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.href === pathname)?.label ||
    (pathname.startsWith("/plants/") ? "Plant Specimen Profile" : pathname.startsWith("/targets/") ? "Biological Target Profile" : "Research Workspace");

  return (
    <div className="min-h-screen flex flex-col bg-botanical-parchment text-botanical-charcoal font-sans">
      {/* Top Scientific Navigation Header */}
      <header className="sticky top-0 z-40 bg-botanical-forest-deep text-botanical-parchment border-b border-botanical-forest-mid shadow-botanical px-4 lg:px-6 py-2.5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-1.5 rounded-md md:hidden text-botanical-sage-light hover:text-botanical-parchment hover:bg-botanical-forest border border-botanical-forest-mid"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-md bg-botanical-amber/20 border border-botanical-amber/40 flex items-center justify-center text-botanical-amber group-hover:scale-105 transition-transform">
                <span className="font-serif font-bold text-lg leading-none">AX</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-base sm:text-lg font-semibold tracking-wide text-botanical-parchment">
                    AYURGRAPH<span className="text-botanical-amber">-X</span>
                  </span>
                  <span className="hidden xl:inline-block text-[10px] tracking-wider uppercase px-1.5 py-0.5 rounded bg-botanical-forest-light/60 text-botanical-sage-light border border-botanical-forest-light">
                    BioCultural Intel
                  </span>
                </div>
                <p className="text-[10px] text-botanical-sage-light/70 hidden sm:block">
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
                placeholder="Search plants, Tamil/Sanskrit names, compounds, targets... (Enter)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full bg-botanical-forest/90 border border-botanical-forest-mid focus:border-botanical-amber text-xs text-botanical-parchment pl-9 pr-8 py-2 rounded-md outline-none placeholder-botanical-sage-light/45 transition-colors"
              />
              {searchQuery && (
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
              )}
            </div>

            {searchResults && searchResults.total_hits > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-botanical-forest border border-botanical-forest-mid rounded-md shadow-2xl p-3 z-50 max-h-96 overflow-y-auto">
                <div className="text-[10px] uppercase tracking-wider text-botanical-amber font-mono mb-2 flex justify-between items-center">
                  <span>Found {searchResults.total_hits} results for &quot;{searchResults.query}&quot;</span>
                  <span className="text-[9px] text-botanical-sage-light/60">Enter for top hit</span>
                </div>
                {Object.entries(searchResults.results as Record<string, any[]>).map(([category, items]) => {
                  if (!items || items.length === 0) return null;
                  return (
                    <div key={category} className="mb-3">
                      <div className="text-[11px] font-semibold text-botanical-sage-light uppercase tracking-wider mb-1">
                        {category} ({items.length})
                      </div>
                      <div className="space-y-1">
                        {items.slice(0, 3).map((item: any) => (
                          <Link
                            key={item.id}
                            href={item.url}
                            onClick={() => {
                              setSearchQuery("");
                              setSearchResults(null);
                            }}
                            className="block px-2.5 py-1.5 rounded bg-botanical-forest-deep/70 hover:bg-botanical-forest-light text-xs text-botanical-parchment transition-colors"
                          >
                            <div className="font-medium flex items-center justify-between">
                              <span>{item.title}</span>
                              <span className="text-[10px] font-mono text-botanical-amber/80">{item.match_type}</span>
                            </div>
                            <div className="text-[11px] text-botanical-sage-light/70 truncate">{item.subtitle}</div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Top Controls: Workspace, Source Status, Notifications, AYURVOICE, Help, Ethics */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="p-1.5 rounded-md md:hidden text-botanical-sage-light hover:text-botanical-parchment hover:bg-botanical-forest border border-botanical-forest-mid"
              aria-label="Toggle search bar"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/library"
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded bg-botanical-forest border border-botanical-forest-mid text-[11px] text-botanical-sage-light hover:border-botanical-amber/50"
              title="Open Research Workspace"
            >
              <FolderKanban className="w-3.5 h-3.5 text-botanical-amber" />
              <span>Workspace ({workspaceCount})</span>
            </Link>

            <Link
              href="/settings"
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-botanical-forest border border-botanical-forest-mid text-[11px]"
              title="Data Sources & Verification Status"
            >
              <span className={`w-2 h-2 rounded-full ${apiHealthy === false ? "bg-rose-400" : "bg-emerald-400 animate-pulse"}`} />
              <span className="text-botanical-sage-light">
                {apiHealthy === false ? "Backend Offline" : "Verified Store"}
              </span>
            </Link>

            <Link
              href="/ayurvoice"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-botanical-amber/20 border border-botanical-amber/40 text-botanical-amber hover:bg-botanical-amber hover:text-botanical-forest-deep text-xs font-medium transition-colors"
              title="Open AYURVOICE Assistant"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AYURVOICE</span>
              <span className={`w-1.5 h-1.5 rounded-full ${voiceReady ? "bg-emerald-400" : "bg-amber-300"}`} />
            </Link>

            {/* Notifications / Change Tracker */}
            <div ref={changesRef} className="relative">
              <button
                onClick={() => setShowChangesMenu((v) => !v)}
                className="p-1.5 rounded border border-botanical-forest-mid text-botanical-sage-light hover:text-botanical-parchment hover:border-botanical-amber/50 relative"
                title="Knowledge Change Tracker & Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {recentChanges.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-botanical-amber" />
                )}
              </button>
              {showChangesMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-botanical-forest border border-botanical-forest-mid rounded-lg shadow-2xl p-3 z-50 text-xs">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-botanical-forest-mid">
                    <span className="font-mono text-[10px] uppercase text-botanical-amber font-semibold">
                      Knowledge Change Tracker
                    </span>
                    <Link href="/intelligence" className="text-[10px] text-botanical-sage-light hover:underline">
                      View Radar →
                    </Link>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {recentChanges.map((chg) => (
                      <div key={chg.id} className="p-2 rounded bg-botanical-forest-deep/70 border border-botanical-forest-mid/60">
                        <div className="flex justify-between text-[10px] font-mono text-botanical-amber">
                          <span>{chg.source_name}</span>
                          <span>{chg.record_type}</span>
                        </div>
                        <p className="text-[11px] text-botanical-parchment/90 mt-0.5">{chg.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowGuideModal(true)}
              className="p-1.5 rounded border border-botanical-forest-mid text-botanical-sage-light hover:text-botanical-parchment hover:border-botanical-amber/50"
              title="Guided Research Tour & Help"
              aria-label="Help and tour"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowEthicsModal(true)}
              className="flex items-center gap-1.5 text-xs text-botanical-sage-light hover:text-botanical-parchment px-2 py-1 rounded border border-botanical-forest-mid hover:border-botanical-amber/50 transition-colors"
              title="Nagoya Ethics & Researcher Profile"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-botanical-amber" />
              <span className="hidden md:inline">Ethics</span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isMobileSearchOpen && (
          <div className="mt-3 pt-3 border-t border-botanical-forest-mid md:hidden">
            <div className="relative">
              <Search className="w-4 h-4 text-botanical-sage-light/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                placeholder="Search plants, compounds, targets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-full bg-botanical-forest border border-botanical-forest-mid focus:border-botanical-amber text-xs text-botanical-parchment pl-9 pr-8 py-2 rounded-md outline-none"
              />
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/60 backdrop-blur-sm flex">
          <div className="w-72 bg-botanical-parchment h-full shadow-2xl flex flex-col justify-between p-4 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-botanical-parchment-border mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded bg-botanical-forest text-botanical-amber flex items-center justify-center font-serif font-bold text-sm">
                    AX
                  </div>
                  <span className="font-serif font-bold text-sm text-botanical-forest">AYURGRAPH-X</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-botanical-charcoal-muted">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {NAV_GROUPS.map((group) => (
                <div key={group.title} className="mb-4">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-botanical-charcoal-muted px-2 py-1 font-semibold">
                    {group.title}
                  </div>
                  <nav className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium ${
                            isActive
                              ? "bg-botanical-forest text-botanical-parchment shadow-sm"
                              : "text-botanical-charcoal hover:bg-botanical-parchment-surface"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className={`w-4 h-4 ${isActive ? "text-botanical-amber" : "text-botanical-sage"}`} />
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
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setShowEthicsModal(true);
              }}
              className="w-full flex items-center justify-between p-2 rounded bg-botanical-parchment-surface text-botanical-forest font-medium text-xs"
            >
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-botanical-amber" />
                <span>Nagoya Ethics Governance</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1" onClick={() => setIsMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main App Shell: Left Sidebar + Workspace */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside className="w-64 shrink-0 border-r border-botanical-parchment-border bg-botanical-parchment-card/70 p-4 hidden md:flex flex-col justify-between">
          <div className="space-y-5">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <div className="text-[10px] font-mono uppercase tracking-wider text-botanical-charcoal-muted px-3 py-1 font-semibold">
                  {group.title}
                </div>
                <nav className="mt-1 space-y-1">
                  {group.items.map((item) => {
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
                          <Icon className={`w-4 h-4 ${isActive ? "text-botanical-amber" : "text-botanical-sage"}`} />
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
              </div>
            ))}
          </div>

          <div className="pt-4 mt-4 border-t border-botanical-parchment-border text-[11px] text-botanical-charcoal-muted space-y-2">
            <div className="flex items-center gap-2 text-botanical-forest font-medium">
              <UserCircle2 className="w-4 h-4 text-botanical-amber" />
              <span>Researcher Session</span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono">
              <span>Platform</span>
              <span className="text-botanical-charcoal">v2.0.0</span>
            </div>
          </div>
        </aside>

        {/* Main Content + Breadcrumb + Connected Plant Context */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-botanical-parchment">
          {apiHealthy === false && (
            <div className="max-w-6xl mx-auto mb-4 p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Backend API (<code className="font-mono">{API_BASE}</code>) is currently unreachable or not deployed. Verify backend status in{" "}
                  <Link href="/settings" className="underline font-semibold">Settings</Link>.
                </span>
              </div>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-2.5 py-1 rounded bg-botanical-forest text-botanical-parchment font-medium"
              >
                Retry
              </button>
            </div>
          )}

          <div className="max-w-6xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-botanical-charcoal-muted pb-2.5 border-b border-botanical-parchment-border/70">
            <div className="flex items-center gap-1.5">
              <Link href="/" className="hover:text-botanical-forest">AYURGRAPH-X</Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-botanical-forest font-semibold">{activeRouteLabel}</span>
            </div>
            <div className="flex items-center gap-3">
              {contextPlants.length > 0 && (
                <label className="flex items-center gap-1.5 text-[10px]">
                  <span>Focus Plant:</span>
                  <select
                    aria-label="Global Focus Plant"
                    value={activePlantId}
                    onChange={(e) => {
                      const pid = e.target.value;
                      setActivePlantId(pid);
                      const found = contextPlants.find((p) => p.id === pid);
                      if (found) setActivePlantName(found.scientific_name);
                    }}
                    className="bg-botanical-parchment-card border border-botanical-parchment-border rounded px-2 py-0.5 text-botanical-forest font-sans font-medium"
                  >
                    {contextPlants.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.scientific_name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <span className="hidden sm:inline text-[10px] text-botanical-amber-deep">
                Preclinical Research Intelligence
              </span>
            </div>
          </div>
          {children}
        </main>
      </div>
      <AyurVoiceGlobalDock />

      {/* Nagoya Ethics Modal */}
      {showEthicsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-botanical-parchment max-w-xl w-full rounded-xl border border-botanical-parchment-border shadow-2xl p-6 relative">
            <button
              onClick={() => setShowEthicsModal(false)}
              className="absolute top-4 right-4 text-botanical-charcoal-muted hover:text-botanical-charcoal"
              aria-label="Close ethics modal"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-botanical-amber/10 border border-botanical-amber/30 flex items-center justify-center text-botanical-amber">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-botanical-forest">
                  BioCultural Ethics & Traditional Knowledge Governance
                </h3>
                <p className="text-xs text-botanical-charcoal-muted">
                  Compliance with Nagoya Protocol ABS & Anti-Biopiracy Safeguards
                </p>
              </div>
            </div>
            <div className="space-y-3 text-xs text-botanical-charcoal leading-relaxed">
              <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
                <span className="font-semibold text-botanical-forest block mb-1">1. Community Attribution & Heritage Protection</span>
                Traditional medicinal knowledge is preserved from classical pharmacopeias (Ayurveda, Siddha, Unani, Folk systems) with explicit attribution. AYURGRAPH-X disclaims exclusive patents over traditional indigenous practices.
              </div>
              <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
                <span className="font-semibold text-botanical-forest block mb-1">2. Vulnerable Species Coordinate Masking</span>
                Exact geospatial coordinates for threatened taxa (VU/EN/CR) are rounded/fuzzed to regional boundaries to prevent facilitating illicit wild harvesting.
              </div>
              <div className="p-3 bg-botanical-parchment-surface rounded-md border border-botanical-parchment-border">
                <span className="font-semibold text-botanical-forest block mb-1">3. Non-Clinical Preclinical Boundary</span>
                All scores, binding records, and hypotheses represent scientific exploration only — never medical diagnosis or clinical prescriptions.
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowEthicsModal(false)}
                className="px-4 py-2 bg-botanical-forest text-botanical-parchment rounded text-xs font-medium hover:bg-botanical-forest-mid"
              >
                Acknowledge & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Guided First-Time Research Tour Modal */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-botanical-parchment max-w-2xl w-full rounded-xl border border-botanical-parchment-border shadow-2xl p-6 relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setShowGuideModal(false)}
              className="absolute top-4 right-4 text-botanical-charcoal-muted hover:text-botanical-charcoal"
              aria-label="Close guide modal"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-xl font-bold text-botanical-forest">
              AYURGRAPH-X Guided Scientific Workflow
            </h3>
            <p className="text-xs text-botanical-charcoal-muted mt-1">
              Follow the 8-stage Evidence-to-Discovery pathway across all specialized modules:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs">
              {[
                { name: "1. EthnoGraph", desc: "Explore 2D Cytoscape & 3D constellation networks with edge provenance." },
                { name: "2. Knowledge Miner", desc: "Search PubMed & review NLP-extracted entity candidates with human-in-the-loop controls." },
                { name: "3. PhytoDiscover", desc: "Inspect 3D/2D structures, PubChem properties, and ChEMBL IC50/Ki assays." },
                { name: "4. FormulaLab", desc: "Deconstruct Triphala, Trikatu, and Ashwagandhadi Lehyam with remove-one perturbations." },
                { name: "5. BioGuard", desc: "Check IUCN status, Kew POWO taxonomy, and masked GBIF occurrence globes." },
                { name: "6. TimeLens", desc: "Trace 3,000 years from Charaka Samhita to modern receptor pharmacology." },
                { name: "7. EvidenceTrust", desc: "Audit the 6 evidence tiers, PAINS contradictions, and open data licences." },
                { name: "8. Hypothesis Studio", desc: "Build, compare, and export explainable research dossiers (JSON & Print/PDF)." },
              ].map((m) => (
                <div key={m.name} className="p-3 rounded-lg bg-botanical-parchment-surface border border-botanical-parchment-border">
                  <div className="font-serif font-bold text-botanical-forest">{m.name}</div>
                  <p className="text-botanical-charcoal-muted mt-1">{m.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-lg bg-botanical-forest text-botanical-parchment text-xs flex items-center justify-between">
              <span>Use <strong>AYURVOICE</strong> for Tamil & English speech-to-text queries and narrated scientific summaries.</span>
              <Link
                href="/ayurvoice"
                onClick={() => setShowGuideModal(false)}
                className="px-3 py-1.5 rounded bg-botanical-amber text-botanical-forest-deep font-semibold shrink-0 ml-3"
              >
                Open AYURVOICE
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
