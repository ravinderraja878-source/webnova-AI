"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Coins, 
  LogOut, 
  Layers, 
  Globe, 
  Database, 
  Check, 
  ArrowRight,
  TrendingUp,
  Settings,
  ChevronDown,
  Loader2
} from "lucide-react";
import { useApp } from "@/components/AppContext";

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const promptParam = searchParams.get("prompt") || "";

  const { 
    user, 
    activeOrg, 
    apiFetch, 
    logout, 
    toast, 
    setActiveOrgById 
  } = useApp();

  const [projects, setProjects] = useState<any[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [creditsInfo, setCreditsInfo] = useState<any>({
    creditsBalance: 0,
    subscriptionPlan: "FREE",
    subscriptionStatus: "ACTIVE"
  });

  // New project form states
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState(promptParam);
  const [projectType, setProjectType] = useState<"WEBSITE" | "FULLSTACK">("WEBSITE");
  const [generating, setGenerating] = useState(false);
  const [billingOpen, setBillingOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchProjects();
      fetchCredits();
    }
  }, [user, activeOrg]);

  // Handle auto-population and focus if prompt is passed
  useEffect(() => {
    if (promptParam) {
      setPrompt(promptParam);
      // Auto-suggest name based on prompt
      const words = promptParam.split(" ");
      if (words.length > 2) {
        setName(words.slice(0, 3).join(" ") + " App");
      } else {
        setName(promptParam + " Project");
      }
    }
  }, [promptParam]);

  const fetchProjects = async () => {
    try {
      const data = await apiFetch("/api/projects");
      setProjects(data);
    } catch (e: any) {
      toast("Failed to load projects list", "error");
    } finally {
      setLoadingProjects(false);
    }
  };

  const fetchCredits = async () => {
    try {
      const data = await apiFetch("/api/billing/credits");
      setCreditsInfo(data);
    } catch (e: any) {
      // Quiet fail or logged
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !prompt.trim()) {
      toast("Please fill in the project name and prompt", "error");
      return;
    }

    setGenerating(true);
    try {
      const newProj = await apiFetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({
          name,
          prompt,
          projectType
        })
      });

      toast(`Generation initiated for "${name}"!`, "success");
      // Add to local projects state
      setProjects([newProj, ...projects]);
      
      // Clear forms
      setName("");
      setPrompt("");
      
      // Poll project status periodically in background
      startPolling(newProj.id);
    } catch (err: any) {
      toast(err.message || "Failed to start generation", "error");
    } finally {
      setGenerating(false);
    }
  };

  const startPolling = (projId: string) => {
    const interval = setInterval(async () => {
      try {
        const updated = await apiFetch(`/api/projects/${projId}`);
        if (updated.status !== "GENERATING") {
          clearInterval(interval);
          fetchProjects(); // Refresh whole list
          fetchCredits();  // Refresh credits
          toast(`Project "${updated.name}" is ready for preview!`, "success");
        }
      } catch (e) {
        clearInterval(interval);
      }
    }, 2000);
  };

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm("Are you sure you want to delete this project?")) return;

    try {
      await apiFetch(`/api/projects/${id}`, { method: "DELETE" });
      setProjects(projects.filter(p => p.id !== id));
      toast("Project deleted successfully", "info");
    } catch (err: any) {
      toast("Failed to delete project", "error");
    }
  };

  // Billing Mock Call
  const handleBuyCredits = async (amount: number) => {
    try {
      const res = await apiFetch("/api/billing/buy-credits", {
        method: "POST",
        body: JSON.stringify({ amount })
      });
      toast(res.message, "success");
      fetchCredits();
      setBillingOpen(false);
    } catch (e: any) {
      toast("Checkout simulation failed", "error");
    }
  };

  const handleUpgradePlan = async (plan: string) => {
    try {
      const res = await apiFetch("/api/billing/upgrade", {
        method: "POST",
        body: JSON.stringify({ plan })
      });
      toast(res.message, "success");
      fetchCredits();
      setBillingOpen(false);
    } catch (e: any) {
      toast("Upgrade simulation failed", "error");
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      {/* Header bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-white">
              <Sparkles className="w-5 h-5 text-violet-500 fill-violet-500/20" />
              <span>webnova <span className="text-xs text-violet-400 border border-violet-500/20 px-1.5 py-0.5 rounded-md uppercase ml-1">SaaS</span></span>
            </Link>
            
            {/* Org Switcher */}
            {user && user.organizations.length > 0 && (
              <div className="relative group">
                <button className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-900/40">
                  <span>Workspace: {activeOrg?.name}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <div className="absolute top-full left-0 mt-1 w-48 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1 hidden group-hover:block z-50">
                  {user.organizations.map((org) => (
                    <button 
                      key={org.id}
                      onClick={() => setActiveOrgById(org.id)}
                      className={`w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-slate-850 flex justify-between items-center ${activeOrg?.id === org.id ? "text-violet-400 bg-slate-850/50" : "text-slate-400"}`}
                    >
                      <span>{org.name}</span>
                      {activeOrg?.id === org.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-5">
            {/* Credit Gauge */}
            <button 
              onClick={() => setBillingOpen(true)}
              className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 text-slate-200 transition-colors"
            >
              <Coins className="w-4 h-4 text-amber-500" />
              <span>{creditsInfo.creditsBalance} Credits</span>
              <span className="px-1.5 py-0.5 bg-slate-800 text-[10px] rounded text-slate-400">{creditsInfo.subscriptionPlan}</span>
            </button>

            <button 
              onClick={logout} 
              className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-rose-400 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content grid */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Build Prompt form */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/20 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <h2 className="text-lg font-bold text-white">Create New Application</h2>
            </div>
            
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Bella Italia Restaurant"
                  className="w-full px-4 h-11 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:border-violet-500 transition-colors text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Build Prompt</label>
                <textarea
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your design and data features (e.g. Woodfired Pizza menu listing, reservation slots, contact logs)..."
                  rows={4}
                  className="w-full p-4 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-700 focus:outline-none focus:border-violet-500 transition-colors text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Architecture Spec</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProjectType("WEBSITE")}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold text-center transition-all ${
                      projectType === "WEBSITE"
                        ? "border-violet-600 bg-violet-600/10 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    Website (15 cr)
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjectType("FULLSTACK")}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold text-center transition-all ${
                      projectType === "FULLSTACK"
                        ? "border-violet-600 bg-violet-600/10 text-white"
                        : "border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    Full-Stack App (30 cr)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={generating}
                className="w-full h-11 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-850 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/10 active:scale-[0.98]"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Scaffolding Workspace...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Generate Repository</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick templates block */}
          <div className="p-6 rounded-2xl border border-slate-900 bg-slate-900/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">Fast Scaffolds</h3>
            <div className="space-y-2">
              <button 
                onClick={() => { setName("Mama Rosa Ristorante"); setPrompt("Woodfired Pizza Italian Menu restaurant website"); setProjectType("WEBSITE"); }}
                className="w-full p-3 rounded-xl border border-slate-900 bg-slate-900/30 hover:bg-slate-900 text-left text-xs text-slate-300 transition-colors flex justify-between items-center"
              >
                <span>Restaurant Pizza & Menu website</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button 
                onClick={() => { setName("Apex Dental Clinic"); setPrompt(" HIPAA Dentist clinic CRM client dashboard scheduler appointments database patients"); setProjectType("FULLSTACK"); }}
                className="w-full p-3 rounded-xl border border-slate-900 bg-slate-900/30 hover:bg-slate-900 text-left text-xs text-slate-300 transition-colors flex justify-between items-center"
              >
                <span>Dentist Clinic Patient CRM + Schema</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <button 
                onClick={() => { setName("Haven Stays Greece"); setPrompt("Luxury Santorini Greece Airbnb bookings hotel listing search filters rating maps"); setProjectType("FULLSTACK"); }}
                className="w-full p-3 rounded-xl border border-slate-900 bg-slate-900/30 hover:bg-slate-900 text-left text-xs text-slate-300 transition-colors flex justify-between items-center"
              >
                <span>Greek Villa Booking Airbnb Clone</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Projects Workspace List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>Project Repositories</span>
            </h2>
            <span className="text-xs text-slate-500 font-medium">{projects.length} Total Generated</span>
          </div>

          {loadingProjects ? (
            <div className="py-20 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-slate-600" />
            </div>
          ) : projects.length === 0 ? (
            <div className="py-20 text-center border border-dashed border-slate-900 rounded-2xl bg-slate-900/5">
              <div className="w-12 h-12 rounded-full bg-slate-900/50 flex items-center justify-center mx-auto mb-4 border border-slate-800">
                <Layers className="w-6 h-6 text-slate-600" />
              </div>
              <h4 className="text-sm font-bold text-slate-400 mb-1">No generated workspaces found</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Type in your build prompt on the left sidebar to generate a fully styled site with custom schemas and REST APIs.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((p) => (
                <div 
                  key={p.id}
                  onClick={() => {
                    if (p.status !== "GENERATING") {
                      router.push(`/editor/${p.id}`);
                    } else {
                      toast("Project is still building by the AI Developer Agents...", "info");
                    }
                  }}
                  className={`p-5 rounded-2xl border bg-slate-900/30 transition-all cursor-pointer relative group ${
                    p.status === "GENERATING" 
                      ? "border-violet-500/25 cursor-default" 
                      : "border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-white group-hover:text-violet-400 transition-colors text-sm md:text-base">{p.name}</h3>
                      <p className="text-slate-500 text-[10px] mt-0.5 font-medium tracking-wide">ID: {p.id.substring(0, 8).toUpperCase()}</p>
                    </div>
                    
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      p.status === "GENERATING"
                        ? "bg-violet-950/80 text-violet-400 border border-violet-800/40"
                        : p.status === "DEPLOYED" || p.status === "ACTIVE"
                        ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800/40"
                        : "bg-slate-900 text-slate-400"
                    }`}>
                      {p.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-5 min-h-[2rem]">
                    {p.prompt}
                  </p>

                  <div className="flex items-center justify-between border-t border-slate-900/60 pt-4 mt-2">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[10px] font-semibold">
                      {p.projectType === "FULLSTACK" ? (
                        <>
                          <Database className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Java & MySQL</span>
                        </>
                      ) : (
                        <>
                          <Globe className="w-3.5 h-3.5 text-violet-400" />
                          <span>Static Site</span>
                        </>
                      )}
                    </div>

                    {p.status === "GENERATING" ? (
                      <div className="w-20 bg-slate-950 h-1 rounded overflow-hidden">
                        <div className="bg-violet-500 h-full animate-pulse w-[60%]" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => handleDeleteProject(p.id, e)}
                          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[10px] font-bold text-violet-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                          <span>Open IDE</span>
                          <ChevronDown className="w-3 h-3 -rotate-90" />
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Stripe & Billing modal mock */}
      {billingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl p-6 relative">
            <button 
              onClick={() => setBillingOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              ✕
            </button>

            <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Coins className="w-6 h-6 text-amber-500" />
              <span>SaaS Credits & Plan billing</span>
            </h3>
            <p className="text-xs text-slate-400 mb-6">Simulated Stripe checkout gateways for credit purchases and upgrades.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column: Credit Packages */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Buy credits package</h4>
                <div className="space-y-2">
                  <button 
                    onClick={() => handleBuyCredits(100)}
                    className="w-full p-4 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 flex justify-between items-center text-left transition-colors"
                  >
                    <div>
                      <div className="font-bold text-white text-sm">100 Credits Pack</div>
                      <div className="text-[10px] text-slate-500">Approx. 6 standard website builds</div>
                    </div>
                    <div className="text-sm font-extrabold text-violet-400">$9</div>
                  </button>
                  <button 
                    onClick={() => handleBuyCredits(500)}
                    className="w-full p-4 rounded-xl border border-slate-800 bg-slate-950 hover:bg-slate-900 flex justify-between items-center text-left transition-colors"
                  >
                    <div>
                      <div className="font-bold text-white text-sm">500 Credits Pack</div>
                      <div className="text-[10px] text-slate-500">Approx. 16 full-stack app builds</div>
                    </div>
                    <div className="text-sm font-extrabold text-violet-400">$39</div>
                  </button>
                </div>
              </div>

              {/* Right Column: Plan Upgrades */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Upgrade Subscription Plan</h4>
                <div className="space-y-2">
                  <button 
                    onClick={() => handleUpgradePlan("PRO")}
                    className="w-full p-4 rounded-xl border border-violet-500/20 bg-violet-950/10 hover:bg-violet-950/20 flex justify-between items-center text-left transition-colors"
                  >
                    <div>
                      <div className="font-bold text-violet-400 text-sm">Pro Membership</div>
                      <div className="text-[10px] text-slate-400">Bonus 500 cr now + monthly drops</div>
                    </div>
                    <div className="text-sm font-extrabold text-white">$49/m</div>
                  </button>
                  <button 
                    onClick={() => handleUpgradePlan("ENTERPRISE")}
                    className="w-full p-4 rounded-xl border border-indigo-500/20 bg-indigo-950/10 hover:bg-indigo-950/20 flex justify-between items-center text-left transition-colors"
                  >
                    <div>
                      <div className="font-bold text-indigo-400 text-sm">Enterprise Tier</div>
                      <div className="text-[10px] text-slate-400">Bonus 2000 cr now + team shares</div>
                    </div>
                    <div className="text-sm font-extrabold text-white">$149/m</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
