'use client'

import React from 'react'
import Link from 'next/link'

const Icons = {
  Package: () => (
    <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" />
    </svg>
  ),
  Settings: () => (
    <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  ExternalLink: () => (
    <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" />
    </svg>
  ),
  ArrowRight: () => (
    <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
      <line x1="5" x2="19" y1="12" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Zap: () => (
    <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

export default function Home() {
  return (
    <div className="flex flex-col flex-1 min-h-0">
      <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Dashboard</h2>
          <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
            <span>System Overview</span>
            <span>/</span>
            <span className="text-slate-900 dark:text-slate-200 font-bold">Main Console</span>
          </div>
        </div>
      </header>

      <div className="p-8 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Summary Cards */}
          <div className="lg:col-span-2 bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-600/20 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 transform scale-150 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
              <Icons.Zap />
            </div>
            <h3 className="text-4xl font-black tracking-tight mb-4">Welcome back, Admin</h3>
            <p className="text-indigo-100 font-bold text-sm max-w-md leading-relaxed opacity-80 mb-8">
              Manage your product catalog, synchronize with Shopify, and fine-tune your AI prompts from this central command center.
            </p>
            <div className="flex gap-4">
              <Link href="/products" className="bg-white text-indigo-600 font-black px-8 py-4 rounded-2xl text-xs uppercase tracking-widest hover:scale-105 transition-all">Go to Products</Link>
              <a href="https://n8n.srv1135803.hstgr.cloud" target="_blank" rel="noopener noreferrer" className="bg-indigo-500 text-white font-black px-8 py-4 rounded-2xl text-xs uppercase tracking-widest hover:bg-indigo-400 transition-all flex items-center gap-2">n8n Console <Icons.ExternalLink /></a>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col justify-between">
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Quick Stats</h4>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Total Products</span>
                  <span className="text-2xl font-black text-slate-900 dark:text-white">...</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Pending Approvals</span>
                  <span className="text-2xl font-black text-emerald-500">...</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">Shopify Synced</span>
                  <span className="text-2xl font-black text-indigo-600">...</span>
                </div>
              </div>
            </div>
            <Link href="/approvals" className="mt-8 flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl group">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Review Approvals</span>
              <div className="text-slate-400 group-hover:text-indigo-600 transition-colors"><Icons.ArrowRight /></div>
            </Link>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Feature Sections */}
          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Shopify Operations</h4>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Collections', href: '/shopify/collections', icon: <Icons.Package /> },
                { label: 'Products', href: '/shopify/products', icon: <Icons.Package /> },
                { label: 'Images', href: '/shopify/images', icon: <Icons.Package /> },
                { label: 'Tags', href: '/shopify/tags', icon: <Icons.Package /> }
              ].map(item => (
                <Link key={item.label} href={item.href} className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] hover:border-indigo-600 transition-all group">
                  <div className="text-slate-400 group-hover:text-indigo-600 mb-4 transition-colors">{item.icon}</div>
                  <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">{item.label}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Master Data & AI</h4>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'AI Models', href: '/ai/models', icon: <Icons.Zap /> },
                { label: 'Prompts', href: '/ai/prompts', icon: <Icons.Zap /> },
                { label: 'Categories', href: '/categories', icon: <Icons.Settings /> },
                { label: 'Brands', href: '/brands', icon: <Icons.Settings /> }
              ].map(item => (
                <Link key={item.label} href={item.href} className="p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2rem] hover:border-indigo-600 transition-all group">
                  <div className="text-slate-400 group-hover:text-indigo-600 mb-4 transition-colors">{item.icon}</div>
                  <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest">{item.label}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <footer className="mt-auto p-8 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
        <p>© 2025 Rendez-vous Ecosystem</p>
        <div className="flex gap-6">
          <span>Docs</span>
          <span>API Status</span>
          <span>v2.1.0-alpha</span>
        </div>
      </footer>
    </div>
  )
}
