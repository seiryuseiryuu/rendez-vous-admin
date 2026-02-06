'use client'

import React, { useEffect, useState } from 'react'
import { supabase, SearchCondition } from '@/lib/supabase'

const Icons = {
    Plus: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <line x1="12" x2="12" y1="5" y2="19" /><line x1="5" x2="19" y1="12" y2="12" />
        </svg>
    ),
    Edit: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
        </svg>
    ),
    Trash: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
    ),
    Play: () => (
        <svg fill="none" height="11" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="11" xmlns="http://www.w3.org/2000/svg">
            <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
    ),
    Search: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" />
        </svg>
    ),
    Globe: () => (
        <svg fill="none" height="14" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" /><line x1="2" x2="22" y1="12" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    )
}

interface Language {
    lang_code: string
    lang_name: string
    is_active: boolean
}

export default function SearchConditionsPage() {
    const [conditions, setConditions] = useState<SearchCondition[]>([])
    const [languages, setLanguages] = useState<Language[]>([])
    const [loading, setLoading] = useState(true)
    const [editingModal, setEditingModal] = useState<Partial<SearchCondition> | null>(null)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const [condRes, langRes] = await Promise.all([
                supabase.from('searchcondition').select('*').order('priority', { ascending: false }),
                supabase.from('language').select('lang_code, lang_name, is_active').eq('is_active', true)
            ])

            if (condRes.error) throw condRes.error
            if (langRes.error) throw langRes.error

            setConditions(condRes.data || [])
            setLanguages(langRes.data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!editingModal) return
        setLoading(true)
        try {
            const isUpdate = !!editingModal.search_id
            const payload = {
                ...editingModal,
                updated_at: new Date().toISOString(),
                is_active: editingModal.is_active ?? true,
                priority: editingModal.priority ?? 0,
                // Ensure target_languages is array or null
                target_languages: editingModal.target_languages || []
            }

            let error
            if (isUpdate) {
                const { error: err } = await supabase
                    .from('searchcondition')
                    .update(payload)
                    .eq('search_id', editingModal.search_id)
                error = err
            } else {
                const { error: err } = await supabase
                    .from('searchcondition')
                    .insert([{ ...payload, search_id: crypto.randomUUID(), created_at: new Date().toISOString() }])
                error = err
            }

            if (error) throw error
            setMessage({ type: 'success', text: isUpdate ? '更新しました' : '作成しました' })
            setEditingModal(null)
            fetchData()
        } catch (err) {
            setMessage({ type: 'error', text: '保存に失敗しました' })
        } finally {
            setLoading(false)
            setTimeout(() => setMessage(null), 3000)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('本当に削除しますか？')) return
        setLoading(true)
        try {
            const { error } = await supabase.from('searchcondition').delete().eq('search_id', id)
            if (error) throw error
            setMessage({ type: 'success', text: '削除しました' })
            fetchData()
        } catch (err) {
            setMessage({ type: 'error', text: '削除に失敗しました' })
        } finally {
            setLoading(false)
            setTimeout(() => setMessage(null), 3000)
        }
    }

    async function triggerWorkflow(condition: SearchCondition) {
        setMessage({ type: 'success', text: `取込ジョブを開始しました: ${condition.sub_category}` })
        try {
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_WF1_WEBHOOK
            if (webhookUrl) {
                await fetch(webhookUrl, {
                    method: 'POST',
                    body: JSON.stringify({
                        action: 'IMPORT',
                        search_id: condition.search_id,
                        keyword: condition.sub_category
                    })
                })
            }
        } catch (e) {
            console.error(e)
            setMessage({ type: 'error', text: 'ジョブの開始に失敗しました' })
        } finally {
            setTimeout(() => setMessage(null), 3000)
        }
    }

    const toggleLanguage = (langCode: string) => {
        if (!editingModal) return
        const current = editingModal.target_languages || []
        const next = current.includes(langCode)
            ? current.filter(c => c !== langCode)
            : [...current, langCode]
        setEditingModal({ ...editingModal, target_languages: next })
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">検索条件管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>System Settings</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Search Conditions</span>
                    </div>
                </div>

                <button
                    onClick={() => setEditingModal({ is_active: true, target_languages: ['ja-JP'] })}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Plus />
                    新規条件追加
                </button>
            </header>

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                        {message.text}
                    </div>
                )}

                {loading && !conditions.length ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing conditions...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                        <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Keyword</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Languages</th>
                                        <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Settings</th>
                                        <th className="p-5 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Workflow</th>
                                        <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {conditions.map((item) => (
                                        <tr key={item.search_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-2 h-2 rounded-full ${item.is_active ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-slate-300 dark:bg-slate-700'}`} />
                                                    <div>
                                                        <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight block">{item.sub_category}</span>
                                                        <span className="text-[10px] font-bold text-slate-400">{item.main_category}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <div className="flex flex-wrap gap-1">
                                                    {item.target_languages?.map(lang => (
                                                        <span key={lang} className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-[9px] font-black rounded-lg uppercase">
                                                            {lang}
                                                        </span>
                                                    ))}
                                                    {!item.target_languages?.length && <span className="text-slate-400 text-[10px] font-bold">-</span>}
                                                </div>
                                            </td>
                                            <td className="p-5 text-right">
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">¥{item.price_min_jpy?.toLocaleString()} min</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase">Priority: {item.priority}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-center">
                                                <button
                                                    onClick={() => triggerWorkflow(item)}
                                                    className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-600 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all inline-flex items-center gap-2 border border-indigo-600/20"
                                                >
                                                    <Icons.Play />
                                                    Run
                                                </button>
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => setEditingModal(item)} className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 rounded-xl transition-all"><Icons.Edit /></button>
                                                    <button onClick={() => handleDelete(item.search_id)} className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-red-600 hover:text-white dark:hover:bg-red-600 rounded-xl transition-all"><Icons.Trash /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingModal && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl transition-all border border-slate-200 dark:border-slate-800 overflow-y-auto max-h-[90vh]">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-8">条件の{editingModal.search_id ? '編集' : '新規登録'}</h2>
                        <div className="space-y-8">
                            {/* Basic Info */}
                            <div>
                                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-4 h-px bg-indigo-600"></span> Basic Information
                                </h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Domain (.co.jp, .com etc)</label>
                                        <input value={editingModal.domain || ''} onChange={(e) => setEditingModal({ ...editingModal, domain: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Priority</label>
                                        <input type="number" value={editingModal.priority || 0} onChange={(e) => setEditingModal({ ...editingModal, priority: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Main Category</label>
                                        <input value={editingModal.main_category || ''} onChange={(e) => setEditingModal({ ...editingModal, main_category: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Sub Category</label>
                                        <input value={editingModal.sub_category || ''} onChange={(e) => setEditingModal({ ...editingModal, sub_category: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                </div>
                            </div>

                            {/* Search Parameters */}
                            <div>
                                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-4 h-px bg-indigo-600"></span> Search Parameters
                                </h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Search Type (keyword, asin etc)</label>
                                        <input value={editingModal.search_type || ''} onChange={(e) => setEditingModal({ ...editingModal, search_type: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Search Value</label>
                                        <input value={editingModal.search_value || ''} onChange={(e) => setEditingModal({ ...editingModal, search_value: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Product Type Filter</label>
                                        <input value={editingModal.product_type || ''} onChange={(e) => setEditingModal({ ...editingModal, product_type: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Brand Filter (Keyword)</label>
                                        <input value={editingModal.brand_filter || ''} onChange={(e) => setEditingModal({ ...editingModal, brand_filter: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Sort By</label>
                                        <input value={editingModal.sort_by || ''} onChange={(e) => setEditingModal({ ...editingModal, sort_by: e.target.value })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Max Items Per Import</label>
                                        <input type="number" value={editingModal.max_items || 0} onChange={(e) => setEditingModal({ ...editingModal, max_items: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                </div>
                            </div>

                            {/* Thresholds */}
                            <div>
                                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-4 h-px bg-indigo-600"></span> Filters & Thresholds
                                </h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Price Min (JPY)</label>
                                        <input type="number" value={editingModal.price_min_jpy || 0} onChange={(e) => setEditingModal({ ...editingModal, price_min_jpy: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Price Max (JPY)</label>
                                        <input type="number" value={editingModal.price_max_jpy || 0} onChange={(e) => setEditingModal({ ...editingModal, price_max_jpy: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Weight Min (g)</label>
                                        <input type="number" value={editingModal.weight_min_g || 0} onChange={(e) => setEditingModal({ ...editingModal, weight_min_g: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Weight Max (g)</label>
                                        <input type="number" value={editingModal.weight_max_g || 0} onChange={(e) => setEditingModal({ ...editingModal, weight_max_g: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Sales Rank Max</label>
                                        <input type="number" value={editingModal.sales_rank_max || 0} onChange={(e) => setEditingModal({ ...editingModal, sales_rank_max: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Review Count Min</label>
                                        <input type="number" value={editingModal.review_count_min || 0} onChange={(e) => setEditingModal({ ...editingModal, review_count_min: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Brand ID (Internal)</label>
                                        <input type="number" value={editingModal.brand_id || 0} onChange={(e) => setEditingModal({ ...editingModal, brand_id: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Category ID (Internal)</label>
                                        <input type="number" value={editingModal.category_id || 0} onChange={(e) => setEditingModal({ ...editingModal, category_id: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                </div>
                            </div>

                            {/* Item Counts */}
                            <div>
                                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-4 h-px bg-indigo-600"></span> Item Counts & Saving
                                </h3>
                                <div className="grid grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Item Count Min</label>
                                        <input type="number" value={editingModal.item_count_min || 0} onChange={(e) => setEditingModal({ ...editingModal, item_count_min: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Item Count Max</label>
                                        <input type="number" value={editingModal.item_count_max || 0} onChange={(e) => setEditingModal({ ...editingModal, item_count_max: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Max Save Count</label>
                                        <input type="number" value={editingModal.max_save_count || 0} onChange={(e) => setEditingModal({ ...editingModal, max_save_count: Number(e.target.value) })} className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white" />
                                    </div>
                                </div>
                            </div>

                            {/* Target Languages */}
                            <div>
                                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <span className="w-4 h-px bg-indigo-600"></span> Target Languages
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                    {languages.map(lang => (
                                        <button
                                            key={lang.lang_code}
                                            onClick={() => toggleLanguage(lang.lang_code)}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all text-left ${(editingModal.target_languages || []).includes(lang.lang_code)
                                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
                                                }`}
                                        >
                                            <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${(editingModal.target_languages || []).includes(lang.lang_code)
                                                ? 'bg-white border-white text-indigo-600'
                                                : 'border-slate-300'
                                                }`}>
                                                {(editingModal.target_languages || []).includes(lang.lang_code) && (
                                                    <svg fill="none" viewBox="0 0 24 24" strokeWidth={4} stroke="currentColor" className="w-3 h-3">
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                )}
                                            </div>
                                            <div>
                                                <span className="block text-xs font-black uppercase tracking-wide">{lang.lang_name}</span>
                                                <span className="block text-[9px] font-bold opacity-70">{lang.lang_code}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Options */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex items-center gap-4 p-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-3xl">
                                    <input type="checkbox" checked={editingModal.exclude_amazon_offers ?? false} onChange={(e) => setEditingModal({ ...editingModal, exclude_amazon_offers: e.target.checked })} className="w-6 h-6 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                    <div>
                                        <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">Exclude Amazon</p>
                                        <p className="text-[9px] font-bold text-slate-500">Only 3rd party sellers</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-3xl">
                                    <input type="checkbox" checked={editingModal.amazon_in_stock ?? false} onChange={(e) => setEditingModal({ ...editingModal, amazon_in_stock: e.target.checked })} className="w-6 h-6 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                    <div>
                                        <p className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-tight">Amazon In Stock</p>
                                        <p className="text-[9px] font-bold text-slate-500">Require Amazon stock</p>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="flex items-center gap-4 p-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-3xl">
                                <input type="checkbox" checked={editingModal.is_active ?? true} onChange={(e) => setEditingModal({ ...editingModal, is_active: e.target.checked })} className="w-6 h-6 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                <div>
                                    <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Active Schedule</p>
                                    <p className="text-[10px] font-bold text-slate-500">Enable automatic import for this condition</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={() => setEditingModal(null)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">Cancel</button>
                            <button onClick={handleSave} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all text-xs uppercase tracking-widest">Save Settings</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
