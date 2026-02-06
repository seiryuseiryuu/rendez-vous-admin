'use client'

import React, { useEffect, useState } from 'react'
import { supabase, Category } from '@/lib/supabase'

const Icons = {
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Layers: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
        </svg>
    ),
    Globe: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" /><line x1="2" x2="22" y1="12" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
    CheckCircle: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    ),
    Link: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
    )
}

type TabType = 'INTERNAL' | 'AMAZON' | 'DEPRECATED'

export default function CategoriesPage() {
    const [allCategories, setAllCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<TabType>('INTERNAL')
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchCategories()
    }, [])

    async function fetchCategories() {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('category')
                .select('*')
                .order('category_name', { ascending: true })

            if (error) throw error
            setAllCategories(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function triggerAmazonFetch() {
        setLoading(true)
        setMessage({ type: 'success', text: 'Amazonカテゴリの取得ジョブを開始しました' })
        try {
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_WF1_WEBHOOK
            if (webhookUrl) {
                await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'FETCH_CATEGORIES' })
                })
            }
            setTimeout(() => {
                fetchCategories()
                setMessage(null)
            }, 3000)
        } catch (e) {
            console.error(e)
            setMessage({ type: 'error', text: '通信エラーが発生しました' })
            setLoading(false)
        }
    }

    const filteredCategories = React.useMemo(() => {
        const filtered = activeTab === 'DEPRECATED'
            ? allCategories.filter(c => c.is_deprecated)
            : allCategories.filter(c => (c.source_type || 'INTERNAL') === activeTab && !c.is_deprecated)

        // build hierarchy tree
        const map = new Map<number, Category & { children: any[] }>()
        const roots: any[] = []

        filtered.forEach(node => {
            map.set(node.category_id, { ...node, children: [] })
        })

        filtered.forEach(node => {
            if (node.parent_category_id && map.has(node.parent_category_id)) {
                map.get(node.parent_category_id)!.children.push(map.get(node.category_id))
            } else {
                const mapped = map.get(node.category_id)
                if (mapped) roots.push(mapped)
            }
        })

        const flattened: Category[] = []
        const traverse = (items: any[]) => {
            items.sort((a, b) => a.category_name.localeCompare(b.category_name))
            items.forEach(item => {
                flattened.push(item)
                if (item.children && item.children.length > 0) {
                    traverse(item.children)
                }
            })
        }
        traverse(roots)
        return flattened
    }, [allCategories, activeTab])

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">カテゴリ管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Inventory</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Categories</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={triggerAmazonFetch}
                        disabled={loading}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs disabled:opacity-50"
                    >
                        <Icons.Refresh />
                        Amazonから取得
                    </button>
                </div>
            </header>

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs animate-in slide-in-from-top-2 ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                        {message.text}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex p-1.5 bg-slate-100 dark:bg-slate-900/50 backdrop-blur rounded-2xl mb-8 w-fit border border-slate-200 dark:border-slate-800">
                    {[
                        { key: 'INTERNAL', label: '自社カテゴリ' },
                        { key: 'AMAZON', label: 'Amazon' },
                        { key: 'DEPRECATED', label: '廃止済' }
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key as TabType)}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.key
                                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                }`}
                        >
                            {tab.label}
                            <span className="ml-2 opacity-50 font-bold">
                                {allCategories.filter(c => tab.key === 'DEPRECATED' ? c.is_deprecated : ((c.source_type || 'INTERNAL') === tab.key && !c.is_deprecated)).length}
                            </span>
                        </button>
                    ))}
                </div>

                {loading && !allCategories.length ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing categories...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category Name</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Level</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Source ID</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Shopify Link</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCategories.map((cat) => (
                                        <tr key={cat.category_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4" style={{ paddingLeft: `${(cat.level || 0) * 24}px` }}>
                                                    <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:text-indigo-500 transition-colors">
                                                        <Icons.Layers />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                            {cat.category_name}
                                                        </p>
                                                        <span className={`mt-1 inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest ${cat.source_type === 'AMAZON'
                                                            ? 'bg-blue-500/10 text-blue-600'
                                                            : 'bg-indigo-500/10 text-indigo-600'
                                                            }`}>
                                                            {cat.source_type || 'INTERNAL'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg text-xs font-black text-slate-600 dark:text-slate-300">
                                                    Lvl {cat.level || 0}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                {cat.amazon_browse_node_id && (
                                                    <div className="flex items-center gap-2 text-orange-600 bg-orange-500/5 px-2 py-1 rounded-lg w-fit">
                                                        <Icons.Globe />
                                                        <span className="text-xs font-bold">{cat.amazon_browse_node_id}</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                {cat.shopify_category_id ? (
                                                    <div className="flex items-center justify-end gap-2 text-emerald-500 font-black text-[9px] uppercase tracking-wider">
                                                        <Icons.CheckCircle />
                                                        <span>Linked</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest flex items-center justify-end gap-1">
                                                        <Icons.Link /> Unlinked
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredCategories.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="p-10 text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
                                                No categories found in this section.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
