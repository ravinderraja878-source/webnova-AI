"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Sparkles, 
  ArrowRight, 
  Database, 
  Layout, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Globe, 
  ChevronRight, 
  Monitor, 
  Search 
} from "lucide-react";
import { useApp } from "@/components/AppContext";

export default function LandingPage() {
  const [prompt, setPrompt] = useState("");
  const router = useRouter();
  const { token } = useApp();

  const handleBuild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (token) {
      router.push(`/dashboard?prompt=${encodeURIComponent(prompt)}`);
    } else {
      router.push(`/login?prompt=${encodeURIComponent(prompt)}`);
    }
  };

  const templates = [
    "Wood-fired Italian Restaurant Website",
    "Dentist Clinic CRM with Scheduler",
    "Luxury Airbnb Clone with Search Filters",
  ];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-950">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-900 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-white">
            <Sparkles className="w-6 h-6 text-violet-500 fill-violet-500/20" />
            <span>webnova <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span></span>
          </Link>
          
          <div className="flex items-center gap-4">
            {token ? (
              <Link 
                href="/dashboard" 
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-800 transition-colors"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link 
                  href="/login?tab=signup" 
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-slate-950 bg-white rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col justify-center items-center px-6 py-20 text-center max-w-5xl mx-auto z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-violet-500/20 bg-violet-950/20 text-violet-400 text-xs font-semibold tracking-wide uppercase mb-8"
        >
          <Zap className="w-3.5 h-3.5" /> Next-Gen AI Software Agency
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]"
        >
          From Prompt to <br />
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
            Production Application
          </span>
        </motion.h1>

        <motion.p 
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-lg md:text-xl text-slate-400 max-w-2xl mb-12"
        >
          Generate responsive frontends, Java Spring Boot backends, optimized MySQL schemas, Stripe billing, and Cloudinary integrations in seconds.
        </motion.p>

        {/* Prompt Input Form */}
        <motion.form 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          onSubmit={handleBuild}
          className="w-full max-w-3xl bg-slate-900/90 border border-slate-800 p-2.5 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2 mb-6"
        >
          <div className="flex-1 flex items-center gap-3 px-3">
            <Cpu className="w-5 h-5 text-slate-500 shrink-0" />
            <input 
              type="text" 
              placeholder="e.g., Build an Airbnb clone with booking calendar..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-transparent border-0 outline-none text-white placeholder-slate-500 text-sm md:text-base focus:ring-0"
            />
          </div>
          <button 
            type="submit" 
            className="h-12 px-6 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-violet-600/20 active:scale-95"
          >
            <span>Build App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.form>

        {/* Suggestion Badges */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-2 mb-16"
        >
          <span className="text-xs text-slate-500 font-medium">Try prompts:</span>
          {templates.map((tpl, i) => (
            <button 
              key={i} 
              onClick={() => setPrompt(tpl)}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-slate-900 text-slate-400 hover:text-slate-200 transition-colors"
            >
              {tpl}
            </button>
          ))}
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section className="py-20 border-t border-slate-900 bg-slate-950/40 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Autonomous Agent Operations</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
              A specialized assembly of AI developers collaborating to craft enterprise-grade architectures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/25 backdrop-blur-sm group hover:border-violet-500/20 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-violet-950/80 border border-violet-900 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Layout className="w-6 h-6 text-violet-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Visual Editor & UI Agent</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                A drag-and-drop workspace supporting viewport scaling, component duplications, font/spacing editing, and micro-animations.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/25 backdrop-blur-sm group hover:border-indigo-500/20 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-indigo-950/80 border border-indigo-900 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Database className="w-6 h-6 text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">MySQL Schema Designer</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Automatically builds structured DB designs, relational foreign keys, column indices, and seeds dummy records. Includes an interactive ER diagram explorer.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/25 backdrop-blur-sm group hover:border-pink-500/20 transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-pink-950/80 border border-pink-900 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6 text-pink-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">SaaS Billing & Security</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Connected with tenant organization credits control, simulated Stripe checkout setups, Cloudinary CDN delivery, and full JWT encryption wrappers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 border-t border-slate-900 bg-slate-950/20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Choose Your Blueprint</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-sm md:text-base">
              Start for free and scale as your generation requirements grow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/10 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2">Free</h4>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-sm text-slate-500">/ forever</span>
                </div>
                <ul className="space-y-3.5 mb-8 text-sm text-slate-400">
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> 100 Initial Credits</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> Website Generation (15 cr)</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> Local Code Editor Access</li>
                </ul>
              </div>
              <Link href="/login?tab=signup" className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-medium text-sm text-center block transition-colors">
                Sign Up Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="p-8 rounded-2xl border border-violet-500/30 bg-violet-950/10 flex flex-col justify-between relative">
              <div className="absolute top-0 right-6 -translate-y-1/2 px-3 py-1 rounded-full bg-violet-600 text-white text-[10px] font-bold uppercase tracking-widest">
                Recommended
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-violet-400 mb-2">Pro</h4>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">$49</span>
                  <span className="text-sm text-slate-500">/ month</span>
                </div>
                <ul className="space-y-3.5 mb-8 text-sm text-slate-400">
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> 500 Bonus Monthly Credits</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> Full-Stack App Build (30 cr)</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> MySQL Schema provisioning</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-violet-500 shrink-0" /> Cloudinary Asset Storage</li>
                </ul>
              </div>
              <Link href="/login?tab=signup" className="w-full py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-medium text-sm text-center block transition-all shadow-lg shadow-violet-600/20">
                Upgrade to Pro
              </Link>
            </div>

            {/* Enterprise Plan */}
            <div className="p-8 rounded-2xl border border-slate-900 bg-slate-900/10 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-2">Enterprise</h4>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold text-white">$149</span>
                  <span className="text-sm text-slate-500">/ month</span>
                </div>
                <ul className="space-y-3.5 mb-8 text-sm text-slate-400">
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-500 shrink-0" /> 2,000 Bonus Monthly Credits</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-500 shrink-0" /> Unlimited Visual Editing</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-500 shrink-0" /> Multi-Tenant Team Shares</li>
                  <li className="flex items-center gap-2"><ChevronRight className="w-4 h-4 text-indigo-500 shrink-0" /> Custom Deployment Configs</li>
                </ul>
              </div>
              <Link href="/login?tab=signup" className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-medium text-sm text-center block transition-colors">
                Contact Enterprise
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-slate-900 bg-slate-950 text-center text-xs text-slate-600 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 Webnova AI. All rights reserved. Created for Java Spring Boot and MySQL architectures.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Cookie settings</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
