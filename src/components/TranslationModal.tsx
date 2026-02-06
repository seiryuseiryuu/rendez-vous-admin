'use client'

import React, { useState, useEffect } from 'react'
import { supabase, Prompt } from '@/lib/supabase'

interface Language {
    lang_code: string
    lang_name: string
    is_active: boolean
}

interface TranslationModalProps {
    isOpen: boolean
    onClose: () => void
    selectedProductIds: number[]
    onTranslationComplete: () => void
}

const Icons = {
    X: () => (
        <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg">
            <line x1="18" x2="6" y1="6" y2="18" /><line x1="6" x2="18" y1="6" y2="18" />
        </svg>
    ),
    Zap: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    Terminal: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <polyline points="4 17 10 11 4 5" /><line x1="12" x2="20" y1="19" y2="19" />
        </svg>
    )
}

export default function TranslationModal({ isOpen, onClose, selectedProductIds, onTranslationComplete }: TranslationModalProps) {
    const [prompts, setPrompts] = useState<Prompt[]>([])
    const [languages, setLanguages] = useState<Language[]>([])
    const [loading, setLoading] = useState(false)
    const [isExecuting, setIsExecuting] = useState(false)

    // Form state
    const [promptMode, setPromptMode] = useState<'master' | 'custom'>('master')
    const [selectedPromptId, setSelectedPromptId] = useState<number | null>(null)
    const [customPrompt, setCustomPrompt] = useState('')
    const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['en-GB'])
    const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)

    useEffect(() => {
        if (isOpen) {
            fetchData()
        }
    }, [isOpen])

    async function fetchData() {
        setLoading(true)
        try {
            const [promptRes, langRes] = await Promise.all([
                supabase.from('prompt').select('*').eq('purpose', 'translation').order('prompt_name'),
                supabase.from('language').select('lang_code, lang_name, is_active').eq('is_active', true)
            ])

            if (promptRes.data) {
                setPrompts(promptRes.data)
                if (promptRes.data.length > 0) {
                    setSelectedPromptId(promptRes.data[0].prompt_id)
                }
            }
            if (langRes.data) {
                setLanguages(langRes.data)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const toggleLanguage = (langCode: string) => {
        setSelectedLanguages(prev =>
            prev.includes(langCode)
                ? prev.filter(l => l !== langCode)
                : [...prev, langCode]
        )
    }

    async function handleExecute() {
        if (selectedProductIds.length === 0) return
        if (selectedLanguages.length === 0) {
            alert('対象言語を1つ以上選択してください')
            return
        }

        const promptTemplate = promptMode === 'master'
            ? prompts.find(p => p.prompt_id === selectedPromptId)?.prompt_template || ''
            : customPrompt

        if (!promptTemplate.trim()) {
            alert('プロンプトを入力してください')
            return
        }

        setIsExecuting(true)
        setProgress({ current: 0, total: selectedProductIds.length * selectedLanguages.length })

        try {
            const response = await fetch('/api/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    product_ids: selectedProductIds,
                    target_languages: selectedLanguages,
                    prompt_template: promptTemplate
                })
            })

            const result = await response.json()

            if (result.success) {
                setProgress({ current: result.processed, total: result.total })
                setTimeout(() => {
                    onTranslationComplete()
                    onClose()
                }, 1500)
            } else {
                alert('翻訳処理中にエラーが発生しました: ' + (result.error || 'Unknown error'))
            }
        } catch (err) {
            console.error(err)
            alert('通信エラーが発生しました')
        } finally {
            setIsExecuting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 w-full max-w-2xl shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                            <div className="p-2.5 bg-indigo-500/10 rounded-xl text-indigo-600">
                                <Icons.Zap />
                            </div>
                            翻訳実行
                        </h2>
                        <p className="text-sm font-bold text-slate-500 mt-2">
                            対象: <span className="text-indigo-600 font-black">{selectedProductIds.length}件</span>の商品
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                        <Icons.X />
                    </button>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-16 space-y-4">
                        <div className="w-10 h-10 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Loading...</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* Prompt Selection */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">プロンプト選択</label>

                            <div className="space-y-3">
                                {/* Master Prompt Option */}
                                <div
                                    onClick={() => setPromptMode('master')}
                                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${promptMode === 'master'
                                            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500'
                                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${promptMode === 'master' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'
                                            }`}>
                                            {promptMode === 'master' && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className="text-sm font-bold text-slate-900 dark:text-white">マスタから選択</span>
                                    </div>

                                    {promptMode === 'master' && (
                                        <div className="mt-4 pl-8">
                                            <select
                                                value={selectedPromptId || ''}
                                                onChange={(e) => setSelectedPromptId(Number(e.target.value))}
                                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                                            >
                                                {prompts.map(p => (
                                                    <option key={p.prompt_id} value={p.prompt_id}>{p.prompt_name}</option>
                                                ))}
                                            </select>
                                            {prompts.length === 0 && (
                                                <p className="text-xs text-amber-600 mt-2">※ 翻訳用プロンプトがありません。新規作成してください。</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Custom Prompt Option */}
                                <div
                                    onClick={() => setPromptMode('custom')}
                                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${promptMode === 'custom'
                                            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500'
                                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${promptMode === 'custom' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'
                                            }`}>
                                            {promptMode === 'custom' && <div className="w-2 h-2 bg-white rounded-full" />}
                                        </div>
                                        <span className="text-sm font-bold text-slate-900 dark:text-white">新規プロンプト入力</span>
                                    </div>

                                    {promptMode === 'custom' && (
                                        <div className="mt-4 pl-8">
                                            <textarea
                                                value={customPrompt}
                                                onChange={(e) => setCustomPrompt(e.target.value)}
                                                placeholder="翻訳プロンプトを入力...&#10;例: あなたは高級ブティック「Rendez-vous」の翻訳者です。..."
                                                rows={5}
                                                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 resize-none"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Target Languages */}
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">対象言語</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {languages.map(lang => (
                                    <button
                                        key={lang.lang_code}
                                        onClick={() => toggleLanguage(lang.lang_code)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${selectedLanguages.includes(lang.lang_code)
                                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
                                            }`}
                                    >
                                        <div className={`w-5 h-5 rounded flex items-center justify-center border ${selectedLanguages.includes(lang.lang_code)
                                                ? 'bg-white border-white text-indigo-600'
                                                : 'border-slate-300'
                                            }`}>
                                            {selectedLanguages.includes(lang.lang_code) && (
                                                <svg fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3 h-3">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <span className="block text-xs font-bold">{lang.lang_name}</span>
                                            <span className="block text-[9px] opacity-70">{lang.lang_code}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Progress */}
                        {progress && (
                            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-200 dark:border-indigo-800">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Processing...</span>
                                    <span className="text-sm font-bold text-indigo-600">{progress.current} / {progress.total}</span>
                                </div>
                                <div className="h-2 bg-indigo-200 dark:bg-indigo-800 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-indigo-600 transition-all duration-500"
                                        style={{ width: `${(progress.current / progress.total) * 100}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-4 mt-10">
                    <button
                        onClick={onClose}
                        disabled={isExecuting}
                        className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 font-black rounded-2xl hover:bg-slate-200 transition-all text-xs uppercase tracking-widest disabled:opacity-50"
                    >
                        キャンセル
                    </button>
                    <button
                        onClick={handleExecute}
                        disabled={isExecuting || loading || selectedLanguages.length === 0}
                        className="flex-1 py-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all text-xs uppercase tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                        {isExecuting ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                処理中...
                            </>
                        ) : (
                            <>
                                <Icons.Terminal />
                                翻訳開始
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
