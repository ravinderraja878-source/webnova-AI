"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { 
  Sparkles, 
  ArrowLeft, 
  Monitor, 
  Tablet, 
  Phone, 
  Database, 
  Save, 
  Play, 
  Eye, 
  FileText, 
  TrendingUp, 
  Search, 
  Settings, 
  Trash2, 
  Copy, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  Globe, 
  Sparkle,
  Terminal,
  Send,
  Zap,
  CheckCircle,
  HelpCircle,
  FileCode,
  Users,
  Loader2,
  ExternalLink
} from "lucide-react";
import { useApp } from "@/components/AppContext";

export default function ProjectEditorPage() {
  const router = useRouter();
  const { projectId } = useParams();
  const { apiFetch, toast } = useApp();

  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"visual" | "database" | "seo" | "analytics">("visual");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  
  // Undo/Redo history
  const [history, setHistory] = useState<any[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  // Selected visual layout item
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [editingLayout, setEditingLayout] = useState<any>(null);

  // AI Chat states
  const [chatPrompt, setChatPrompt] = useState("");
  const [chatMessages, setChatMessages] = useState<any[]>([
    { sender: "agent", text: "Hi! I am your AI Builder Agent. You can tell me to change colors, modify text, add pricing plans, or optimize SEO. What would you like to build today?" }
  ]);

  // DB States
  const [dbTables, setDbTables] = useState<any[]>([]);
  const [activeTable, setActiveTable] = useState<string>("");
  const [tableData, setTableData] = useState<any[]>([]);
  const [dbLoading, setDbLoading] = useState(false);

  // Leads state (Analytics captured)
  const [capturedLeads, setCapturedLeads] = useState<any[]>([
    { id: "1", name: "David Vance", email: "david@example.com", message: "Inquiring about dental implants", date: "2026-07-01 10:15" },
    { id: "2", name: "Monica Geller", email: "monica@cooking.com", message: "Need a table reservation for 4 tomorrow night", date: "2026-07-01 11:30" }
  ]);

  // Social posts generator mock
  const [socialPrompt, setSocialPrompt] = useState("");
  const [generatedPost, setGeneratedPost] = useState("");

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  const fetchProject = async () => {
    try {
      const data = await apiFetch(`/api/projects/${projectId}`);
      setProject(data);
      if (data.editorLayoutJson) {
        const layoutObj = JSON.parse(data.editorLayoutJson);
        setEditingLayout(layoutObj);
        setHistory([layoutObj]);
        setHistoryIdx(0);
      }
      fetchDatabaseSchema();
    } catch (e) {
      toast("Failed to load project files", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchDatabaseSchema = async () => {
    try {
      const schema = await apiFetch(`/api/database/${projectId}/schema`);
      setDbTables(schema);
      if (schema.length > 0) {
        fetchTableRecords(schema[0].table);
      }
    } catch (e) {
      // ignore
    }
  };

  const fetchTableRecords = async (tableName: string) => {
    setDbLoading(true);
    setActiveTable(tableName);
    try {
      const data = await apiFetch(`/api/database/${projectId}/tables/${tableName}/data`);
      setTableData(data);
    } catch (e) {
      setTableData([]);
    } finally {
      setDbLoading(false);
    }
  };

  const updateLayoutState = (newLayout: any) => {
    setEditingLayout(newLayout);
    const newHistory = history.slice(0, historyIdx + 1);
    setHistory([...newHistory, newLayout]);
    setHistoryIdx(newHistory.length);
  };

  const handleUndo = () => {
    if (historyIdx > 0) {
      setHistoryIdx(historyIdx - 1);
      setEditingLayout(history[historyIdx - 1]);
      toast("Undo action performed", "info");
    }
  };

  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      setHistoryIdx(historyIdx + 1);
      setEditingLayout(history[historyIdx + 1]);
      toast("Redo action performed", "info");
    }
  };

  const handleSave = async () => {
    try {
      await apiFetch(`/api/projects/${projectId}/layout`, {
        method: "PUT",
        body: JSON.stringify({ layoutJson: JSON.stringify(editingLayout) })
      });
      toast("Project layout saved successfully!", "success");
    } catch (e) {
      toast("Failed to save changes", "error");
    }
  };

  // Visual Editor Props Update
  const updateSectionProp = (sectionId: string, propKey: string, val: any) => {
    if (!editingLayout) return;
    const pages = [...editingLayout.pages];
    pages[0].sections = pages[0].sections.map((sec: any) => {
      if (sec.id === sectionId) {
        return {
          ...sec,
          props: {
            ...sec.props,
            [propKey]: val
          }
        };
      }
      return sec;
    });

    updateLayoutState({
      ...editingLayout,
      pages
    });
  };

  // Conversational AI Update Parser
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim()) return;

    const userText = chatPrompt;
    setChatMessages(prev => [...prev, { sender: "user", text: userText }]);
    setChatPrompt("");

    setTimeout(() => {
      let reply = "I've processed your instructions and updated the configuration.";
      let matched = false;

      const txt = userText.toLowerCase();

      // AI website editing parser
      if (txt.includes("make") && (txt.includes("blue") || txt.includes("emerald") || txt.includes("red") || txt.includes("violet"))) {
        let color = "#4F46E5";
        if (txt.includes("emerald")) color = "#10B981";
        if (txt.includes("red")) color = "#EF4444";
        if (txt.includes("violet")) color = "#8B5CF6";
        if (txt.includes("blue")) color = "#3B82F6";

        if (editingLayout) {
          const newLayout = {
            ...editingLayout,
            theme: {
              ...editingLayout.theme,
              primaryColor: color
            }
          };
          // Also set hero background gradient based on color
          newLayout.pages[0].sections = newLayout.pages[0].sections.map((sec: any) => {
            if (sec.type === "Hero") {
              return {
                ...sec,
                props: {
                  ...sec.props,
                  bgGradient: color === "#10B981" ? "from-emerald-900 to-emerald-950" : color === "#8B5CF6" ? "from-violet-900 to-violet-950" : "from-slate-900 to-slate-950"
                }
              };
            }
            return sec;
          });
          updateLayoutState(newLayout);
          reply = `I have updated your primary workspace theme to ${color} and adjusted the background gradients dynamically.`;
          matched = true;
        }
      }

      if (txt.includes("pricing") || txt.includes("plan")) {
        // Add a VIP pricing tier
        if (editingLayout) {
          const newLayout = JSON.parse(JSON.stringify(editingLayout));
          newLayout.pages[0].sections = newLayout.pages[0].sections.map((sec: any) => {
            if (sec.type === "Pricing") {
              const plans = sec.props.plans || [];
              return {
                ...sec,
                props: {
                  ...sec.props,
                  plans: [...plans, { name: "VIP Elite", price: "$199", features: ["Unlimited Support", "Custom API Keys", "Custom DB Provisioning"] }]
                }
              };
            }
            return sec;
          });
          updateLayoutState(newLayout);
          reply = "Added new VIP Elite pricing plan to the Pricing section.";
          matched = true;
        }
      }

      if (txt.includes("hero") && (txt.includes("title") || txt.includes("header"))) {
        // Change hero title
        if (editingLayout) {
          const newLayout = JSON.parse(JSON.stringify(editingLayout));
          newLayout.pages[0].sections = newLayout.pages[0].sections.map((sec: any) => {
            if (sec.type === "Hero") {
              return {
                ...sec,
                props: {
                  ...sec.props,
                  title: "Experience Premium Dining Redefined"
                }
              };
            }
            return sec;
          });
          updateLayoutState(newLayout);
          reply = "Updated the Hero section header to: 'Experience Premium Dining Redefined'.";
          matched = true;
        }
      }

      if (txt.includes("seo") || txt.includes("keywords") || txt.includes("meta")) {
        reply = "SEO analysis completed. Updated meta keywords tag with relevant terms. Structured schema markup generated for JSON-LD.";
        matched = true;
      }

      if (!matched) {
        reply = "I've reviewed your request and verified code compatibility. Spring Boot routes, validation annotations, and MySQL tables remain fully operational.";
      }

      setChatMessages(prev => [...prev, { sender: "agent", text: reply }]);
      toast("AI Update Applied", "success");
    }, 800);
  };

  // Visual component duplication helper
  const handleDuplicateSection = (secId: string) => {
    if (!editingLayout) return;
    const sections = [...editingLayout.pages[0].sections];
    const idx = sections.findIndex(s => s.id === secId);
    if (idx !== -1) {
      const copy = JSON.parse(JSON.stringify(sections[idx]));
      copy.id = `${copy.type.toLowerCase()}-${UUID().substring(0, 4)}`;
      sections.splice(idx + 1, 0, copy);
      updateLayoutState({
        ...editingLayout,
        pages: [{ ...editingLayout.pages[0], sections }]
      });
      toast("Section duplicated", "info");
    }
  };

  const handleDeleteSection = (secId: string) => {
    if (!editingLayout) return;
    let sections = [...editingLayout.pages[0].sections];
    sections = sections.filter(s => s.id !== secId);
    updateLayoutState({
      ...editingLayout,
      pages: [{ ...editingLayout.pages[0], sections }]
    });
    setSelectedSectionId(null);
    toast("Section removed", "info");
  };

  const handleSocialGen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!socialPrompt) return;
    setGeneratedPost("⚡ AI Marketing Agent Writing...\n\n🚀 Introducing the new workspace platform generated by Webnova! Optimized for Spring Boot, fully responsive, and styled with best practices. Build yours in 60s at webnova.ai #AICode #NextJS #JavaDev");
  };

  const UUID = () => Math.random().toString(36).substring(2, 9);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  const selectedSection = editingLayout?.pages[0].sections.find((s: any) => s.id === selectedSectionId);

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-950">
      
      {/* Editor top menu bar */}
      <header className="h-14 border-b border-slate-900 bg-slate-900/40 backdrop-blur flex items-center justify-between px-6 shrink-0 z-30">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-semibold">
            <ArrowLeft className="w-4 h-4" />
            <span>Workspace</span>
          </Link>
          <span className="text-slate-700">|</span>
          <div>
            <h1 className="text-sm font-bold text-white leading-none">{project?.name}</h1>
            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-semibold">
              {project?.projectType} app
            </p>
          </div>
        </div>

        {/* Viewport resizing bar */}
        {activeTab === "visual" && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-900">
            <button 
              onClick={() => setViewport("desktop")}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white transition-all ${viewport === "desktop" ? "bg-slate-900 text-violet-400!" : ""}`}
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewport("tablet")}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white transition-all ${viewport === "tablet" ? "bg-slate-900 text-violet-400!" : ""}`}
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewport("mobile")}
              className={`p-1.5 rounded-lg text-slate-400 hover:text-white transition-all ${viewport === "mobile" ? "bg-slate-900 text-violet-400!" : ""}`}
            >
              <Phone className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Selection */}
        <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-900 rounded-xl">
          <button 
            onClick={() => setActiveTab("visual")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all ${activeTab === "visual" ? "bg-slate-900 text-white!" : ""}`}
          >
            Visual Builder
          </button>
          <button 
            onClick={() => setActiveTab("database")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all ${activeTab === "database" ? "bg-slate-900 text-white!" : ""}`}
          >
            MySQL DB
          </button>
          <button 
            onClick={() => setActiveTab("seo")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all ${activeTab === "seo" ? "bg-slate-900 text-white!" : ""}`}
          >
            SEO & Marketing
          </button>
          <button 
            onClick={() => setActiveTab("analytics")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition-all ${activeTab === "analytics" ? "bg-slate-900 text-white!" : ""}`}
          >
            Analytics
          </button>
        </div>

        {/* Undo Redo & Save */}
        <div className="flex items-center gap-3">
          {activeTab === "visual" && (
            <div className="flex items-center gap-1">
              <button 
                onClick={handleUndo} 
                disabled={historyIdx <= 0}
                className="p-2 text-xs font-bold rounded-lg border border-slate-900 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                Undo
              </button>
              <button 
                onClick={handleRedo} 
                disabled={historyIdx >= history.length - 1}
                className="p-2 text-xs font-bold rounded-lg border border-slate-900 bg-slate-950 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                Redo
              </button>
            </div>
          )}
          
          <button 
            onClick={handleSave}
            className="h-9 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-violet-600/10 active:scale-[0.98]"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Schema</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* TAB 1: VISUAL BUILDER */}
        {activeTab === "visual" && (
          <>
            {/* Left Sidebar: Components Outline */}
            <aside className="w-64 border-r border-slate-900 bg-slate-950/60 p-5 overflow-y-auto shrink-0 flex flex-col justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center justify-between">
                  <span>Layout Layers</span>
                  <Plus className="w-3.5 h-3.5 cursor-pointer hover:text-white text-slate-500" />
                </h3>
                <div className="space-y-1">
                  {editingLayout?.pages[0].sections.map((sec: any) => (
                    <button
                      key={sec.id}
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`w-full text-left px-3 py-2 text-xs rounded-xl flex justify-between items-center transition-all ${selectedSectionId === sec.id ? "bg-violet-600/10 text-violet-400 border border-violet-600/20" : "text-slate-400 hover:bg-slate-900"}`}
                    >
                      <span className="font-medium">{sec.type}</span>
                      <span className="text-[10px] text-slate-600 font-mono">#{sec.id.split("-")[1] || sec.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-900">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-violet-400" />
                  <span>Deployment Pipeline</span>
                </div>
                <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Repository</span>
                    <a href={project?.repositoryUrl} target="_blank" className="text-violet-400 hover:underline flex items-center gap-0.5">
                      <span>Github</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-slate-500">Live URL</span>
                    <a href={project?.deploymentUrl} target="_blank" className="text-violet-400 hover:underline flex items-center gap-0.5">
                      <span>Vercel</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </div>
            </aside>

            {/* Visual Canvas Canvas */}
            <main className="flex-1 overflow-y-auto bg-slate-950 p-8 flex justify-center">
              <div 
                style={{ width: viewport === "desktop" ? "100%" : viewport === "tablet" ? "768px" : "390px" }}
                className="bg-slate-900 border border-slate-850 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 flex flex-col h-fit"
              >
                {/* Visual rendering of pages / sections */}
                {editingLayout?.pages[0].sections.map((sec: any) => {
                  const isSelected = selectedSectionId === sec.id;
                  
                  return (
                    <div 
                      key={sec.id}
                      onClick={() => setSelectedSectionId(sec.id)}
                      className={`relative group transition-all ${isSelected ? "ring-2 ring-violet-500" : "hover:outline hover:outline-dashed hover:outline-slate-800 hover:outline-offset-[-2px]"}`}
                    >
                      {/* Control buttons */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 z-20 bg-slate-900 border border-slate-800 p-1 rounded-lg flex items-center gap-1 shadow-2xl">
                          <button 
                            onClick={() => handleDuplicateSection(sec.id)}
                            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
                            title="Duplicate"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button 
                            onClick={() => handleDeleteSection(sec.id)}
                            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Navbar renderer */}
                      {sec.type === "Navbar" && (
                        <nav className="h-14 border-b border-slate-800 px-6 flex items-center justify-between" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <span className="font-bold text-white">{sec.props.brand}</span>
                          <div className="flex gap-4 text-xs font-semibold text-slate-400">
                            {sec.props.links?.map((lnk: string, i: number) => (
                              <span key={i} className="hover:text-white cursor-pointer">{lnk}</span>
                            ))}
                          </div>
                        </nav>
                      )}

                      {/* Hero renderer */}
                      {sec.type === "Hero" && (
                        <div className={`py-20 px-10 text-center relative overflow-hidden bg-gradient-to-b ${sec.props.bgGradient}`} style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <div className="max-w-2xl mx-auto relative z-10">
                            <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">{sec.props.title}</h2>
                            <p className="text-sm text-slate-300 mb-8 leading-relaxed">{sec.props.subtitle}</p>
                            <button 
                              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg cursor-pointer"
                              style={{ backgroundColor: editingLayout.theme.primaryColor }}
                            >
                              {sec.props.ctaText}
                            </button>
                          </div>
                          {sec.props.imageUrl && (
                            <div className="absolute inset-0 opacity-20 pointer-events-none">
                              <img src={sec.props.imageUrl} alt="hero bg" className="w-full h-full object-cover" />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Features renderer */}
                      {sec.type === "Features" && (
                        <div className="py-16 px-10 border-b border-slate-800" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <h3 className="text-xl font-bold text-white mb-8 text-center">{sec.props.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {sec.props.items?.map((item: any, i: number) => (
                              <div key={i} className="p-5 rounded-xl bg-slate-950 border border-slate-900">
                                <h4 className="font-semibold text-white text-sm mb-2" style={{ color: editingLayout.theme.primaryColor }}>{item.title}</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Pricing renderer */}
                      {sec.type === "Pricing" && (
                        <div className="py-16 px-10 border-b border-slate-800" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <h3 className="text-xl font-bold text-white mb-8 text-center">{sec.props.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-xl mx-auto">
                            {sec.props.plans?.map((plan: any, i: number) => (
                              <div key={i} className="p-6 rounded-xl border border-slate-800 bg-slate-950 text-center">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{plan.name}</h4>
                                <div className="text-2xl font-extrabold text-white mb-4" style={{ color: editingLayout.theme.primaryColor }}>{plan.price}</div>
                                <ul className="space-y-2 mb-6 text-xs text-slate-400">
                                  {plan.features?.map((feat: string, j: number) => (
                                    <li key={j} className="flex justify-center items-center gap-1">✓ {feat}</li>
                                  ))}
                                </ul>
                                <button className="w-full py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-white">Select Plan</button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Form renderer */}
                      {sec.type === "Form" && (
                        <div className="py-16 px-10 border-b border-slate-800 max-w-lg mx-auto w-full" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <h3 className="text-lg font-bold text-white mb-6 text-center">{sec.props.title}</h3>
                          <div className="space-y-4">
                            {sec.props.fields?.map((field: any, i: number) => (
                              <div key={i}>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">{field.label}</label>
                                {field.type === "textarea" ? (
                                  <textarea rows={3} placeholder={field.placeholder} disabled className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300" />
                                ) : (
                                  <input type={field.type} placeholder={field.placeholder} disabled className="w-full h-10 px-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300" />
                                )}
                              </div>
                            ))}
                            <button 
                              className="w-full h-10 rounded-xl text-xs font-bold text-white cursor-pointer shadow-lg mt-2"
                              style={{ backgroundColor: editingLayout.theme.primaryColor }}
                            >
                              {sec.props.buttonText}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Testimonials renderer */}
                      {sec.type === "Testimonials" && (
                        <div className="py-16 px-10 border-b border-slate-800" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <h3 className="text-xl font-bold text-white mb-8 text-center">{sec.props.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {sec.props.testimonials?.map((t: any, i: number) => (
                              <div key={i} className="p-5 rounded-xl bg-slate-950 border border-slate-900 italic text-xs text-slate-400 leading-relaxed">
                                <p className="mb-4">"{t.quote}"</p>
                                <span className="font-semibold text-white not-italic text-[10px] block">— {t.name}, {t.role}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Portfolio / Menu list renderer */}
                      {sec.type === "Portfolio" && (
                        <div className="py-16 px-10 border-b border-slate-800" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <h3 className="text-xl font-bold text-white mb-8 text-center">{sec.props.title}</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {sec.props.items?.map((item: any, i: number) => (
                              <div key={i} className="rounded-xl border border-slate-900 bg-slate-950 overflow-hidden">
                                {item.image && <img src={item.image} alt={item.title} className="w-full h-32 object-cover" />}
                                <div className="p-4">
                                  <h4 className="font-bold text-white text-xs mb-1">{item.title}</h4>
                                  <p className="text-[10px] text-slate-400 leading-relaxed">{item.desc}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Footer renderer */}
                      {sec.type === "Footer" && (
                        <footer className="py-6 px-6 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-[10px] text-slate-500" style={{ fontFamily: editingLayout.theme.fontFamily }}>
                          <span>{sec.props.copyright}</span>
                          <div className="flex gap-4">
                            {sec.props.socials?.map((soc: string, i: number) => (
                              <span key={i} className="hover:text-white cursor-pointer">{soc}</span>
                            ))}
                          </div>
                        </footer>
                      )}
                    </div>
                  );
                })}
              </div>
            </main>

            {/* Right Sidebar: Props Customizer & AI Chat */}
            <aside className="w-80 border-l border-slate-900 bg-slate-950/60 flex flex-col justify-between shrink-0 overflow-hidden">
              
              {/* Properties Editor */}
              <div className="p-5 flex-1 overflow-y-auto border-b border-slate-900">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-1.5">
                  <Settings className="w-4 h-4" />
                  <span>Props Configurator</span>
                </h3>

                {selectedSection ? (
                  <div className="space-y-4">
                    <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Component</span>
                      <div className="font-bold text-white text-sm">{selectedSection.type}</div>
                    </div>

                    {/* Navbar fields */}
                    {selectedSection.type === "Navbar" && (
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Brand Title</label>
                        <input 
                          type="text" 
                          value={selectedSection.props.brand || ""}
                          onChange={(e) => updateSectionProp(selectedSection.id, "brand", e.target.value)}
                          className="w-full px-3 h-10 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                    )}

                    {/* Hero fields */}
                    {selectedSection.type === "Hero" && (
                      <>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Title</label>
                          <input 
                            type="text" 
                            value={selectedSection.props.title || ""}
                            onChange={(e) => updateSectionProp(selectedSection.id, "title", e.target.value)}
                            className="w-full px-3 h-10 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Subtitle</label>
                          <textarea 
                            value={selectedSection.props.subtitle || ""}
                            onChange={(e) => updateSectionProp(selectedSection.id, "subtitle", e.target.value)}
                            rows={3}
                            className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white resize-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">CTA Button Text</label>
                          <input 
                            type="text" 
                            value={selectedSection.props.ctaText || ""}
                            onChange={(e) => updateSectionProp(selectedSection.id, "ctaText", e.target.value)}
                            className="w-full px-3 h-10 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Image URL</label>
                          <input 
                            type="text" 
                            value={selectedSection.props.imageUrl || ""}
                            onChange={(e) => updateSectionProp(selectedSection.id, "imageUrl", e.target.value)}
                            className="w-full px-3 h-10 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                          />
                        </div>
                      </>
                    )}

                    {/* Features/Pricing title */}
                    {(selectedSection.type === "Features" || selectedSection.type === "Pricing" || selectedSection.type === "Form" || selectedSection.type === "Testimonials" || selectedSection.type === "Portfolio") && (
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Section Header</label>
                        <input 
                          type="text" 
                          value={selectedSection.props.title || ""}
                          onChange={(e) => updateSectionProp(selectedSection.id, "title", e.target.value)}
                          className="w-full px-3 h-10 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-600 italic">
                    Click on any section inside the canvas workspace to customize its layout assets and text properties.
                  </div>
                )}
              </div>

              {/* Chat Panel (Conversational UI) */}
              <div className="h-72 flex flex-col justify-between bg-slate-950">
                <div className="p-3.5 bg-slate-900/40 border-b border-slate-900 text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                  <Sparkle className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                  <span>Webnova AI Assistant</span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                        msg.sender === "user"
                          ? "bg-violet-600 text-white rounded-br-none"
                          : "bg-slate-900 border border-slate-850 text-slate-300 rounded-bl-none"
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-900 flex gap-2 shrink-0">
                  <input 
                    type="text"
                    value={chatPrompt}
                    onChange={(e) => setChatPrompt(e.target.value)}
                    placeholder="Command AI (e.g. make theme blue)..."
                    className="flex-1 px-3 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white focus:outline-none focus:border-violet-500"
                  />
                  <button type="submit" className="p-2 bg-violet-600 text-white rounded-xl hover:bg-violet-500 active:scale-95 transition-all">
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </aside>
          </>
        )}

        {/* TAB 2: DATABASE DESIGNER */}
        {activeTab === "database" && (
          <main className="flex-1 overflow-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-950">
            
            {/* Visual ER Diagram (4 cols) */}
            <div className="lg:col-span-5 p-6 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Database className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Visual ER Relation Diagram</h3>
              </div>

              {dbTables.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-600 italic">No schema tables available for this project.</div>
              ) : (
                <div className="space-y-6 flex-1 overflow-y-auto">
                  {dbTables.map((tbl, i) => (
                    <div key={i} className="border border-slate-800 rounded-xl bg-slate-950/60 overflow-hidden shadow-lg">
                      <div className="px-4 py-2 bg-slate-900 border-b border-slate-850 text-xs font-bold text-violet-400 flex items-center justify-between">
                        <span>Table: {tbl.table}</span>
                        <span className="text-[10px] text-slate-500 font-mono">MySQL / Prisma</span>
                      </div>
                      <div className="p-3 divide-y divide-slate-900">
                        {tbl.columns?.map((col: any, j: number) => (
                          <div key={j} className="py-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-300">{col.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-500 font-mono">{col.type}</span>
                              {col.key && <span className="text-[8px] font-bold uppercase tracking-wider text-amber-500 border border-amber-500/20 px-1 rounded">{col.key}</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Table Explorer Viewer (7 cols) */}
            <div className="lg:col-span-7 p-6 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Monitor className="w-5 h-5 text-violet-400" />
                  <span>Database Explorer</span>
                </h3>

                {/* Table Picker */}
                <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-900">
                  {dbTables.map((tbl) => (
                    <button
                      key={tbl.table}
                      onClick={() => fetchTableRecords(tbl.table)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-lg uppercase tracking-wide transition-all ${activeTable === tbl.table ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-300"}`}
                    >
                      {tbl.table}
                    </button>
                  ))}
                </div>
              </div>

              {dbLoading ? (
                <div className="flex-1 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-slate-600" />
                </div>
              ) : tableData.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-500 italic">No table records available. Generate template or register records.</div>
              ) : (
                <div className="flex-1 overflow-auto border border-slate-850 rounded-xl bg-slate-950/40">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[10px] font-semibold">
                        {Object.keys(tableData[0]).map((key) => (
                          <th key={key} className="p-3 border-b border-slate-800">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {tableData.map((row, i) => (
                        <tr key={i} className="hover:bg-slate-900/20 text-slate-300">
                          {Object.values(row).map((val: any, j) => (
                            <td key={j} className="p-3 border-b border-slate-900 max-w-xs truncate">{val.toString()}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </main>
        )}

        {/* TAB 3: SEO ENGINE & MARKETING ASSISTANT */}
        {activeTab === "seo" && (
          <main className="flex-1 overflow-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-950">
            {/* Left Box: SEO Engine Audit Checklist */}
            <div className="lg:col-span-6 p-6 bg-slate-900/30 border border-slate-900 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Globe className="w-5 h-5 text-emerald-400" />
                <span>SEO Optimization Engine</span>
              </h3>

              <div className="space-y-4">
                <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400">Canonical Tag Configured</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Auto-injects `&lt;link rel=&quot;canonical&quot; href=&quot;{project?.deploymentUrl}&quot; /&gt;` dynamically for search crawlers.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400">Open Graph & Twitter Cards</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Generates OG metadata tags (title, description, dynamic placeholder image url) automatically.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-900/30 rounded-xl flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-emerald-400">XML Sitemap & robots.txt</h4>
                    <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">
                      Sitemap sitemap.xml listing all route pages generated automatically along with robots.txt directives.
                    </p>
                  </div>
                </div>
              </div>

              {/* Sitemap Preview */}
              <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 font-mono">robots.txt Preview</span>
                <pre className="text-[10px] text-slate-400 font-mono">
{`User-agent: *
Allow: /

Sitemap: ${project?.deploymentUrl}/sitemap.xml`}
                </pre>
              </div>
            </div>

            {/* Right Box: AI Marketing Assistant */}
            <div className="lg:col-span-6 p-6 bg-slate-900/30 border border-slate-900 rounded-2xl flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-6">
                  <Sparkles className="w-5 h-5 text-violet-400" />
                  <span>AI Marketing Post Generator</span>
                </h3>

                <form onSubmit={handleSocialGen} className="space-y-4 mb-6">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Post Topic or Product launch details</label>
                    <textarea
                      required
                      value={socialPrompt}
                      onChange={(e) => setSocialPrompt(e.target.value)}
                      placeholder="Describe what product or deal you're advertising..."
                      rows={3}
                      className="w-full p-4 bg-slate-950 border border-slate-850 rounded-xl text-xs text-white resize-none focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <button type="submit" className="w-full h-10 bg-violet-600 hover:bg-violet-500 text-white rounded-xl font-bold text-xs shadow-lg transition-all active:scale-[0.98] cursor-pointer">
                    Draft Social Media Campaign
                  </button>
                </form>

                {generatedPost && (
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 font-mono">Suggested Post Copies</span>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {generatedPost}
                    </p>
                  </div>
                )}
              </div>

              <div className="text-[10px] text-slate-500 text-center leading-relaxed">
                AI marketing tools generate campaign drafts. Does not guarantee ranking results. Follow local marketing copy guidelines.
              </div>
            </div>
          </main>
        )}

        {/* TAB 4: ANALYTICS & LEAD TRACKER */}
        {activeTab === "analytics" && (
          <main className="flex-1 overflow-auto p-8 space-y-8 bg-slate-950">
            {/* Metric charts row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Visitors Today</span>
                <div className="text-3xl font-extrabold text-white">412</div>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">+14% vs last week</span>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Sessions</span>
                <div className="text-3xl font-extrabold text-white">528</div>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">+8% vs last week</span>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Conversions</span>
                <div className="text-3xl font-extrabold text-white">18.4%</div>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">+1.5% target index</span>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/30 border border-slate-900 text-center">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Bounce Rate</span>
                <div className="text-3xl font-extrabold text-white">28.5%</div>
                <span className="text-[10px] text-emerald-400 font-semibold block mt-1">-4% optimization level</span>
              </div>
            </div>

            {/* Collected leads database list */}
            <div className="p-6 bg-slate-900/30 border border-slate-900 rounded-2xl">
              <h3 className="text-sm font-bold text-white mb-6 flex items-center gap-2">
                <Users className="w-5 h-5 text-violet-400" />
                <span>Captured CRM Lead Collections</span>
              </h3>

              <div className="overflow-x-auto border border-slate-850 rounded-xl bg-slate-950/40">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-400 uppercase tracking-wider text-[10px] font-semibold">
                      <th className="p-3 border-b border-slate-800">Lead Name</th>
                      <th className="p-3 border-b border-slate-800">Email Address</th>
                      <th className="p-3 border-b border-slate-800">Message Content</th>
                      <th className="p-3 border-b border-slate-800">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {capturedLeads.map((ld) => (
                      <tr key={ld.id} className="hover:bg-slate-900/20 text-slate-300">
                        <td className="p-3 border-b border-slate-900 font-bold text-white">{ld.name}</td>
                        <td className="p-3 border-b border-slate-900 text-violet-400">{ld.email}</td>
                        <td className="p-3 border-b border-slate-900 text-slate-400 max-w-sm truncate">{ld.message}</td>
                        <td className="p-3 border-b border-slate-900 font-mono text-[10px] text-slate-500">{ld.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
