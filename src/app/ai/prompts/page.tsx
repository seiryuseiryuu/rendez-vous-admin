'use client'

import { useEffect, useState, useMemo } from 'react'
import { supabase, Prompt, AIModel } from '@/lib/supabase'

// Icons component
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
    Copy: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <rect height="13" rx="2" ry="2" width="13" x="9" y="9" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
    ),
    Trash: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" />
        </svg>
    ),
    Terminal: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <polyline points="4 17 10 11 4 5" /><line x1="12" x2="20" y1="19" y2="19" />
        </svg>
    ),
    Search: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" />
        </svg>
    ),
    Refresh: () => (
        <svg fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    )
}

export default function PromptsPage() {
    const [prompts, setPrompts] = useState<any[]>([])
    const [models, setModels] = useState<AIModel[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<string>('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [editingPrompt, setEditingPrompt] = useState<any | null>(null)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const [{ data: promptData }, { data: modelData }] = await Promise.all([
                supabase.from('prompt').select('*').order('created_at', { ascending: false }),
                supabase.from('aimodel').select('*').eq('is_active', true)
            ])
            setPrompts(promptData || [])
            setModels(modelData || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!editingPrompt || (!editingPrompt.description && !editingPrompt.prompt_name)) return
        setLoading(true)
        try {
            const isUpdate = !!editingPrompt.prompt_id
            const { prompt_id, created_at, updated_at, ...payload } = editingPrompt

            // Normalize payload for DB (ensure both old/new names are sent if they might exist)
            const dbPayload = {
                ...payload,
                description: payload.description || payload.prompt_name,
                prompt_text: payload.prompt_text || payload.prompt_template,
                updated_at: new Date().toISOString()
            }

            const { error } = isUpdate
                ? await supabase.from('prompt').update(dbPayload).eq('prompt_id', prompt_id)
                : await supabase.from('prompt').insert([dbPayload])

            if (error) throw error
            setMessage({ type: 'success', text: isUpdate ? '更新しました' : '作成しました' })
            setEditingPrompt(null)
            fetchData()
        } catch (err) {
            console.error(err)
            setMessage({ type: 'error', text: '保存に失敗しました' })
        } finally {
            setLoading(false)
            setTimeout(() => setMessage(null), 3000)
        }
    }

    async function handleDelete(id: number) {
        if (!confirm('本当に削除しますか？')) return
        setLoading(true)
        try {
            const { error } = await supabase.from('prompt').delete().eq('prompt_id', id)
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

    const handleDuplicate = (prompt: any) => {
        const { prompt_id, created_at, updated_at, ...rest } = prompt
        setEditingPrompt({
            ...rest,
            description: `${prompt.description || prompt.prompt_name} (コピー)`
        })
    }

    const languages = useMemo(() => {
        return [...new Set(prompts.map(p => p.lang_code).filter(Boolean))] as string[]
    }, [prompts])

    const filteredPrompts = useMemo(() => {
        return prompts.filter(p => {
            const name = p.description || p.prompt_name || ''
            const template = p.prompt_text || p.prompt_template || ''
            const purpose = p.purpose || ''

            const matchesFilter = filter === 'all' || p.lang_code === filter
            const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                template.toLowerCase().includes(searchQuery.toLowerCase()) ||
                purpose.toLowerCase().includes(searchQuery.toLowerCase())
            return matchesFilter && matchesSearch
        })
    }, [prompts, filter, searchQuery])

    const getPurposeColor = (purpose: string | null) => {
        switch (purpose?.toLowerCase()) {
            case 'translation': return 'text-blue-600 bg-blue-500/10 border-blue-500/20'
            case 'summary': return 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20'
            case 'seo': return 'text-purple-600 bg-purple-500/10 border-purple-500/20'
            default: return 'text-slate-600 bg-slate-500/10 border-slate-500/20'
        }
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">プロンプトマスタ</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>AI & Content</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Prompts</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                            <Icons.Search />
                        </div>
                        <input
                            type="text"
                            placeholder="名前や内容で検索..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl pl-12 pr-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 w-64 focus:ring-2 ring-indigo-500/20 transition-all shadow-inner"
                        />
                    </div>
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="bg-slate-100 dark:bg-slate-900 border-none rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 focus:ring-2 ring-indigo-500/20 transition-all shadow-inner"
                    >
                        <option value="all">すべての言語</option>
                        {languages.map(lang => (
                            <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => setEditingPrompt({ lang_code: 'ja', purpose: 'translation' })}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                    >
                        <Icons.Plus />
                        新規作成
                    </button>
                    <button
                        onClick={fetchData}
                        className="p-2.5 text-slate-500 hover:text-indigo-600 bg-slate-100 dark:bg-slate-900 rounded-xl transition-all"
                        title="再読み込み"
                    >
                        <Icons.Refresh />
                    </button>
                </div>
            </header>

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'} animate-in slide-in-from-top duration-300`}>
                        {message.text}
                    </div>
                )}

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                    <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest w-1/4">Prompt Name</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Lang</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Purpose</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Template Preview</th>
                                    <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPrompts.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center">
                                            <div className="flex flex-col items-center gap-4 text-slate-400">
                                                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full">
                                                    <Icons.Terminal />
                                                </div>
                                                <p className="text-sm font-bold tracking-tight">プロンプトが見つかりませんでした</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredPrompts.map((p) => (
                                        <tr key={p.prompt_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group">
                                            <td className="p-5 pl-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-600 group-hover:scale-110 transition-transform">
                                                        <Icons.Terminal />
                                                    </div>
                                                    <div>
                                                        <h3 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{p.description || p.prompt_name}</h3>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {p.prompt_id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 border border-indigo-500/10 px-3 py-1.5 rounded-xl uppercase tracking-tighter">
                                                    {p.lang_code || '-'}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border uppercase tracking-widest inline-block ${getPurposeColor(p.purpose)}`}>
                                                    {p.purpose || 'general'}
                                                </span>
                                            </td>
                                            <td className="p-5">
                                                <div className="relative group/preview max-w-xs">
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 font-medium leading-relaxed font-mono">
                                                        {p.prompt_text || p.prompt_template}
                                                    </p>
                                                    {/* Hover tool-tip style preview */}
                                                    <div className="absolute left-0 bottom-full mb-2 w-64 p-4 bg-slate-900 text-white text-[10px] rounded-2xl shadow-2xl opacity-0 group-hover/preview:opacity-100 pointer-events-none transition-all z-30 whitespace-pre-wrap leading-normal font-mono">
                                                        {p.prompt_text || p.prompt_template}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5 pr-8 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleDuplicate(p)}
                                                        className="p-2.5 bg-white dark:bg-slate-800 text-slate-500 hover:text-indigo-600 border border-slate-200 dark:border-slate-700 rounded-xl transition-all shadow-sm"
                                                        title="複製"
                                                    >
                                                        <Icons.Copy />
                                                    </button>
                                                    <button
                                                        onClick={() => setEditingPrompt(p)}
                                                        className="p-2.5 bg-white dark:bg-slate-800 text-slate-500 hover:text-indigo-600 border border-slate-200 dark:border-slate-700 rounded-xl transition-all shadow-sm"
                                                        title="編集"
                                                    >
                                                        <Icons.Edit />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(p.prompt_id)}
                                                        className="p-2.5 bg-white dark:bg-slate-800 text-slate-500 hover:text-red-600 border border-slate-200 dark:border-slate-700 rounded-xl transition-all shadow-sm"
                                                        title="削除"
                                                    >
                                                        <Icons.Trash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {editingPrompt && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 w-full max-w-4xl shadow-2xl transition-all border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                                    {editingPrompt.prompt_id ? 'プロンプトの編集' : '新規プロンプトの登録'}
                                </h2>
                                <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest">
                                    {editingPrompt.prompt_id ? `Editing Prompt ID: ${editingPrompt.prompt_id}` : 'Create a new AI template'}
                                </p>
                            </div>
                            <button
                                onClick={() => setEditingPrompt(null)}
                                className="p-3 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                            >
                                <svg fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><line x1="18" x2="6" y1="6" /><line x1="6" x2="18" y1="6" y2="18" /></svg>
                            </button>
                        </div>

                        <div className="space-y-8">
                            <div className="grid grid-cols-3 gap-6">
                                <div className="col-span-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Lang Code</label>
                                    <input
                                        value={editingPrompt.lang_code || ''}
                                        placeholder="ja / en-GB / fr-FR"
                                        onChange={(e) => setEditingPrompt({ ...editingPrompt, lang_code: e.target.value })}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all shadow-inner"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Purpose</label>
                                    <input
                                        value={editingPrompt.purpose || ''}
                                        placeholder="translation / summary / seo"
                                        onChange={(e) => setEditingPrompt({ ...editingPrompt, purpose: e.target.value })}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all shadow-inner"
                                    />
                                </div>
                                <div className="col-span-1">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Model (Optional)</label>
                                    <select
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all shadow-inner appearance-none"
                                        defaultValue=""
                                    >
                                        <option value="">gpt-4o-mini (Default)</option>
                                        {models.map(m => (
                                            <option key={m.model_id} value={m.model_id}>{m.model_name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Display Name</label>
                                <input
                                    value={editingPrompt.description || editingPrompt.prompt_name || ''}
                                    placeholder="例: 商品翻訳_高級トーン"
                                    onChange={(e) => setEditingPrompt({ ...editingPrompt, description: e.target.value, prompt_name: e.target.value })}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-6 py-5 text-base font-black text-slate-900 dark:text-white focus:ring-2 ring-indigo-500/20 transition-all shadow-inner"
                                />
                            </div>

                            <div className="relative">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1 items-center flex justify-between">
                                    Template Content
                                    <span className="text-[9px] lowercase font-medium opacity-50 italic">Supports markdown and JSON structure</span>
                                </label>
                                <textarea
                                    value={editingPrompt.prompt_text || editingPrompt.prompt_template || ''}
                                    onChange={(e) => setEditingPrompt({ ...editingPrompt, prompt_text: e.target.value, prompt_template: e.target.value })}
                                    rows={12}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-[2.5rem] px-8 py-8 text-sm font-medium text-slate-900 dark:text-white leading-relaxed font-mono focus:ring-2 ring-indigo-500/20 transition-all shadow-inner resize-none"
                                    placeholder="Enter prompt instructions here..."
                                />

                                <div className="mt-4 p-5 bg-indigo-50 dark:bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                                    <h4 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-2">利用可能な変数</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {['{{lang_code}}', '{{language}}', '{{source_title}}', '{{source_description}}'].map(tag => (
                                            <code key={tag} className="px-2 py-1 bg-white dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold border border-indigo-500/10 shadow-sm">
                                                {tag}
                                            </code>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-12 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <button
                                onClick={() => setEditingPrompt(null)}
                                className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-black rounded-3xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all text-xs uppercase tracking-widest"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="flex-1 py-5 bg-indigo-600 text-white font-black rounded-3xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/40 transition-all text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {loading && (
                                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                )}
                                Save Prompt Template
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
