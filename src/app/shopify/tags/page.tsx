'use client'

import React, { useEffect, useState } from 'react'
import { supabase, ShopifyTag } from '@/lib/supabase'

const Icons = {
    Tag: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.2 2h4.8c.6 0 1.2.2 1.6.6l7.4 7.4c.8.8.8 2.1 0 2.8l-4.8 4.8c-.8.8-2.1.8-2.8 0L6 10.2c-.4-.4-.6-1-.6-1.6V4c0-1.1.9-2 1.8-2z" /><path d="M9 9h.01" />
        </svg>
    ),
    Refresh: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    )
}

export default function ShopifyTagsPage() {
    const [tags, setTags] = useState<ShopifyTag[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<string>('all')

    useEffect(() => {
        fetchTags()
    }, [])

    async function fetchTags() {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('shopifytag')
                .select('*')
                .order('tag_name', { ascending: true })

            if (error) throw error
            setTags(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const tagTypes = [...new Set(tags.map(t => t.tag_type).filter(Boolean))]
    const filteredTags = filter === 'all' ? tags : tags.filter(t => t.tag_type === filter)

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">タグ管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>Shopify Sync</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Tags</span>
                    </div>
                </div>

                <button
                    onClick={fetchTags}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Refresh />
                    同期更新
                </button>
            </header>

            <div className="p-8 overflow-auto">
                <div className="flex p-1.5 bg-slate-100 dark:bg-slate-900/50 backdrop-blur rounded-2xl mb-8 w-fit border border-slate-200 dark:border-slate-800">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === 'all'
                            ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                            }`}
                    >
                        All ({tags.length})
                    </button>
                    {tagTypes.map(type => (
                        <button
                            key={type}
                            onClick={() => setFilter(type!)}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === type
                                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                }`}
                        >
                            {type} ({tags.filter(t => t.tag_type === type).length})
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Loading tags...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tag Name</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Shop Domain</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Registered</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredTags.map((tag) => (
                                        <tr key={tag.tag_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-400">
                                                        <Icons.Tag />
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-tight">{tag.tag_name}</span>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${tag.tag_type === 'brand'
                                                    ? 'bg-blue-500/10 border-blue-500/20 text-blue-500'
                                                    : tag.tag_type === 'category'
                                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                                                        : 'bg-slate-500/10 border-slate-500/20 text-slate-500'
                                                    }`}>
                                                    {tag.tag_type || 'Uncategorized'}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-[10px] font-bold text-slate-400 tracking-wider">
                                                    {tag.shop_id || 'System Default'}
                                                </span>
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                                    {new Date(tag.created_at).toLocaleDateString()}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
