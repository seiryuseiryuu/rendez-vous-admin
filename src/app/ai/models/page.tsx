'use client'

import { useEffect, useState } from 'react'
import { supabase, AIModel } from '@/lib/supabase'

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
    Cpu: () => (
        <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
            <rect height="16" rx="2" ry="2" width="16" x="4" y="4" /><rect height="6" rx="1" ry="1" width="6" x="9" y="9" /><path d="M15 2v2" /><path d="M15 20v2" /><path d="M2 15h2" /><path d="M20 15h2" /><path d="M9 2v2" /><path d="M9 20v2" /><path d="M2 9h2" /><path d="M20 9h2" />
        </svg>
    )
}

export default function AIModelsPage() {
    const [models, setModels] = useState<AIModel[]>([])
    const [loading, setLoading] = useState(true)
    const [editingModel, setEditingModel] = useState<Partial<AIModel> | null>(null)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const { data, error } = await supabase.from('aimodel').select('*').order('model_id', { ascending: true })
            if (error) throw error
            setModels(data || [])
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!editingModel) return
        setLoading(true)
        try {
            const isUpdate = !!editingModel.model_id
            const payload = { ...editingModel, updated_at: new Date().toISOString() }

            const { error } = isUpdate
                ? await supabase.from('aimodel').update(payload).eq('model_id', editingModel.model_id)
                : await supabase.from('aimodel').insert([payload])

            if (error) throw error
            setMessage({ type: 'success', text: isUpdate ? '更新しました' : '作成しました' })
            setEditingModel(null)
            fetchData()
        } catch (err) {
            setMessage({ type: 'error', text: '保存に失敗しました' })
        } finally {
            setLoading(false)
            setTimeout(() => setMessage(null), 3000)
        }
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">AIマスタ</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>AI & Content</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Model Settings</span>
                    </div>
                </div>

                <button
                    onClick={() => setEditingModel({ provider: 'OpenAI', is_active: true, max_tokens: 4096 })}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs"
                >
                    <Icons.Plus />
                    新規モデル
                </button>
            </header>

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'
                        }`}>
                        {message.text}
                    </div>
                )}

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                                    <th className="p-5 pl-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Model Info</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Provider</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Model Code</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Max Tokens</th>
                                    <th className="p-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="p-5 pr-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {models.map((model) => (
                                    <tr key={model.model_id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group">
                                        <td className="p-5 pl-8">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600">
                                                    <Icons.Cpu />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{model.model_name}</h3>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID: {model.model_id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                                                {model.provider}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                                {model.model_code || '-'}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            <span className="text-sm font-black text-slate-900 dark:text-white">
                                                {model.max_tokens.toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                                                <div className={`w-2 h-2 rounded-full ${model.is_active ? 'bg-emerald-500 shadow-sm shadow-emerald-500' : 'bg-slate-300'}`} />
                                                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                                                    {model.is_active ? 'Online' : 'Offline'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-5 pr-8 text-right">
                                            <button
                                                onClick={() => setEditingModel(model)}
                                                className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white rounded-xl transition-all"
                                            >
                                                <Icons.Edit />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {editingModel && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-lg shadow-2xl transition-all border border-slate-200 dark:border-slate-800">
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight mb-8">モデルの{editingModel.model_id ? '編集' : '登録'}</h2>
                        <div className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Model Name</label>
                                <input
                                    value={editingModel.model_name || ''}
                                    onChange={(e) => setEditingModel({ ...editingModel, model_name: e.target.value })}
                                    className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-4 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Provider</label>
                                    <input
                                        value={editingModel.provider || ''}
                                        onChange={(e) => setEditingModel({ ...editingModel, provider: e.target.value })}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-4 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Model Code</label>
                                    <input
                                        value={editingModel.model_code || ''}
                                        onChange={(e) => setEditingModel({ ...editingModel, model_code: e.target.value })}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-4 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4 flex items-end">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Max Tokens</label>
                                    <input
                                        type="number"
                                        value={editingModel.max_tokens || 0}
                                        onChange={(e) => setEditingModel({ ...editingModel, max_tokens: parseInt(e.target.value) })}
                                        className="w-full bg-slate-100 dark:bg-slate-800 border-none rounded-2xl px-4 py-4 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>
                                <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 h-[60px]">
                                    <input
                                        type="checkbox"
                                        checked={editingModel.is_active ?? true}
                                        onChange={(e) => setEditingModel({ ...editingModel, is_active: e.target.checked })}
                                        className="w-5 h-5 rounded-lg border-indigo-500 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-[10px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-widest">Active</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-4 mt-10">
                            <button onClick={() => setEditingModel(null)} className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest">Cancel</button>
                            <button onClick={handleSave} className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all text-xs uppercase tracking-widest">Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
