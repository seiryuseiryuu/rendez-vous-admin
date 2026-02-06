'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

interface ProductDetail {
    product_id: number
    asin: string
    source_title: string | null
    source_description: string | null
    source_features: string | null
    status: string
    created_at: string
}

interface ProductText {
    text_id: number
    product_id: number
    lang_code: string
    title: string | null
    description: string | null
    features: object | null
    status: string
    [key: string]: unknown
}

interface Language {
    lang_id: number
    lang_code: string
    lang_name: string
    is_active: boolean
}

const FIELD_TYPES = [
    { key: 'title', label: '商品名', type: 'text' },
    { key: 'description', label: '商品説明', type: 'textarea' },
    { key: 'features', label: '特徴', type: 'textarea' }
] as const

type FieldKey = typeof FIELD_TYPES[number]['key']

export default function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params)
    const productId = parseInt(resolvedParams.id, 10)

    const [product, setProduct] = useState<ProductDetail | null>(null)
    const [productTexts, setProductTexts] = useState<ProductText[]>([])
    const [languages, setLanguages] = useState<Language[]>([])
    const [loading, setLoading] = useState(true)
    const [processingField, setProcessingField] = useState<{ lang: string; field: FieldKey } | null>(null)
    const [triggeringWorkflow, setTriggeringWorkflow] = useState<string | null>(null)

    useEffect(() => {
        fetchData()
    }, [productId])

    async function fetchData() {
        setLoading(true)

        // 商品情報を取得
        const { data: prodData } = await supabase
            .from('product')
            .select('*')
            .eq('product_id', productId)
            .single()

        if (prodData) setProduct(prodData)

        // 言語一覧を取得
        const { data: langData } = await supabase
            .from('language')
            .select('*')
            .eq('is_active', true)

        if (langData) setLanguages(langData)

        // 翻訳テキストを取得
        const { data: textData } = await supabase
            .from('producttext')
            .select('*')
            .eq('product_id', productId)

        if (textData) setProductTexts(textData)

        setLoading(false)
    }

    // 個別フィールドのAI生成を実行
    async function generateField(langCode: string, field: FieldKey) {
        setProcessingField({ lang: langCode, field })

        try {
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_FIELD_GEN_WEBHOOK
            if (webhookUrl) {
                const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        product_id: productId,
                        lang_code: langCode,
                        field_type: field,
                        source_title: product?.source_title,
                        source_description: product?.source_description,
                        source_features: product?.source_features
                    })
                })

                if (response.ok) {
                    // 少し待ってからデータを再取得
                    setTimeout(() => fetchData(), 2000)
                }
            } else {
                // Webhook未設定時はシミュレーション
                console.log('Webhook not configured, simulating generation...')
                await new Promise(resolve => setTimeout(resolve, 1500))
            }
        } catch (e) {
            console.error('Generation error:', e)
        }

        setProcessingField(null)
    }

    // フィールドの手動更新
    async function updateField(langCode: string, field: FieldKey, value: string) {
        const existingText = productTexts.find(t => t.lang_code === langCode)

        if (existingText) {
            await supabase
                .from('producttext')
                .update({ [field]: value, updated_at: new Date().toISOString() })
                .eq('text_id', existingText.text_id)
        } else {
            await supabase
                .from('producttext')
                .insert({
                    product_id: productId,
                    lang_code: langCode,
                    [field]: value
                })
        }

        fetchData()
    }

    // ワークフローをトリガー
    async function triggerWorkflow(workflowType: 'WF-2' | 'WF-3' | 'WF-5' | 'Vercel-Price') {
        setTriggeringWorkflow(workflowType)

        if (workflowType === 'Vercel-Price') {
            try {
                const response = await fetch('/api/price-optimize', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ product_id: productId })
                })
                const result = await response.json()
                if (result.success) {
                    alert(`価格最適化完了: ステータスは ${result.status} になりました`)
                    fetchData()
                } else {
                    alert('エラー: ' + result.error)
                }
            } catch (e) {
                console.error(e)
                alert('通信エラーが発生しました')
            } finally {
                setTriggeringWorkflow(null)
            }
            return
        }

        const webhookUrls: Record<string, string | undefined> = {
            'WF-2': process.env.NEXT_PUBLIC_N8N_WF2_WEBHOOK,
            'WF-3': process.env.NEXT_PUBLIC_N8N_WF3_WEBHOOK,
            'WF-5': process.env.NEXT_PUBLIC_N8N_WF5_WEBHOOK
        }

        try {
            const url = webhookUrls[workflowType]
            if (url) {
                await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        product_id: productId,
                        trigger_source: 'admin_panel'
                    })
                })
            }
            alert(`${workflowType} をトリガーしました`)
        } catch (e) {
            console.error('Workflow trigger error:', e)
            alert('ワークフローのトリガーに失敗しました')
        }

        setTriggeringWorkflow(null)
    }

    function getFieldValue(langCode: string, field: FieldKey): string {
        const text = productTexts.find(t => t.lang_code === langCode)
        if (!text) return ''

        if (field === 'features') {
            return text.features ? JSON.stringify(text.features, null, 2) : ''
        }
        return (text[field] as string) || ''
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"></div>
            </div>
        )
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
                <div className="text-white">商品が見つかりません</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="container mx-auto px-4 py-8">
                {/* ヘッダー */}
                <div className="mb-8">
                    <Link href="/products" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
                        ← 商品一覧に戻る
                    </Link>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white">商品詳細編集</h1>
                            <p className="text-slate-400 mt-1">
                                <code className="text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded">{product.asin}</code>
                                <span className="ml-3">{product.source_title}</span>
                            </p>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium ${product.status === 'APPROVED' ? 'bg-green-500/20 text-green-300' :
                            product.status === 'REJECTED' ? 'bg-red-500/20 text-red-300' :
                                product.status === 'RETRY' ? 'bg-amber-500/20 text-amber-300' :
                                    'bg-slate-500/20 text-slate-300'
                            }`}>
                            {product.status}
                        </span>
                    </div>
                </div>

                {/* ワークフロートリガー */}
                <div className="mb-8 p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
                    <h2 className="text-lg font-bold text-white mb-4">n8n ワークフロー実行</h2>
                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => triggerWorkflow('WF-2')}
                            disabled={triggeringWorkflow !== null}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {triggeringWorkflow === 'WF-2' && (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            WF-2: 多言語テキスト生成
                        </button>
                        <button
                            onClick={() => triggerWorkflow('WF-3')}
                            disabled={triggeringWorkflow !== null}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {triggeringWorkflow === 'WF-3' && (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            WF-3: 価格最適化 (n8n)
                        </button>
                        <button
                            onClick={() => triggerWorkflow('Vercel-Price')}
                            disabled={triggeringWorkflow !== null}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {triggeringWorkflow === 'Vercel-Price' && (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            価格最適化 (Vercel)
                        </button>
                        <button
                            onClick={() => triggerWorkflow('WF-5')}
                            disabled={triggeringWorkflow !== null}
                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {triggeringWorkflow === 'WF-5' && (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            WF-5: Shopify反映
                        </button>
                    </div>
                </div>

                {/* ソースデータ */}
                <div className="mb-8 p-6 bg-white/5 rounded-xl border border-white/10">
                    <h2 className="text-lg font-bold text-white mb-4">ソースデータ（Amazon）</h2>
                    <div className="grid grid-cols-1 gap-4 text-sm">
                        <div>
                            <label className="text-slate-400 block mb-1">商品名</label>
                            <div className="text-white bg-slate-800/50 p-3 rounded-lg">{product.source_title || '-'}</div>
                        </div>
                        <div>
                            <label className="text-slate-400 block mb-1">商品説明</label>
                            <div className="text-white bg-slate-800/50 p-3 rounded-lg whitespace-pre-wrap max-h-40 overflow-y-auto">
                                {product.source_description || '-'}
                            </div>
                        </div>
                        {product.source_features && (
                            <div>
                                <label className="text-slate-400 block mb-1">特徴</label>
                                <div className="text-white bg-slate-800/50 p-3 rounded-lg whitespace-pre-wrap max-h-40 overflow-y-auto">
                                    {product.source_features}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 言語別テキスト編集 */}
                <div className="space-y-6">
                    {languages.map(lang => (
                        <div key={lang.lang_code} className="p-6 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                    <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 rounded text-xs">
                                        {lang.lang_code}
                                    </span>
                                    {lang.lang_name}
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {FIELD_TYPES.map(fieldDef => {
                                    const isProcessing = processingField?.lang === lang.lang_code && processingField?.field === fieldDef.key
                                    const value = getFieldValue(lang.lang_code, fieldDef.key)

                                    return (
                                        <div key={fieldDef.key}>
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-slate-400 text-sm">{fieldDef.label}</label>
                                                <button
                                                    onClick={() => generateField(lang.lang_code, fieldDef.key)}
                                                    disabled={isProcessing}
                                                    className="px-3 py-1 text-xs bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1"
                                                >
                                                    {isProcessing ? (
                                                        <>
                                                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                            生成中...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                            </svg>
                                                            AI生成
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                            {fieldDef.type === 'textarea' ? (
                                                <textarea
                                                    value={value}
                                                    onChange={(e) => {
                                                        setProductTexts(prev => prev.map(t =>
                                                            t.lang_code === lang.lang_code
                                                                ? { ...t, [fieldDef.key]: e.target.value }
                                                                : t
                                                        ))
                                                    }}
                                                    onBlur={(e) => updateField(lang.lang_code, fieldDef.key, e.target.value)}
                                                    className="w-full bg-slate-800 text-white rounded-lg px-4 py-3 text-sm border border-slate-700 focus:border-blue-500 focus:outline-none resize-none"
                                                    rows={4}
                                                    placeholder={`${lang.lang_name}の${fieldDef.label}を入力...`}
                                                />
                                            ) : (
                                                <input
                                                    type="text"
                                                    value={value}
                                                    onChange={(e) => {
                                                        setProductTexts(prev => prev.map(t =>
                                                            t.lang_code === lang.lang_code
                                                                ? { ...t, [fieldDef.key]: e.target.value }
                                                                : t
                                                        ))
                                                    }}
                                                    onBlur={(e) => updateField(lang.lang_code, fieldDef.key, e.target.value)}
                                                    className="w-full bg-slate-800 text-white rounded-lg px-4 py-3 text-sm border border-slate-700 focus:border-blue-500 focus:outline-none"
                                                    placeholder={`${lang.lang_name}の${fieldDef.label}を入力...`}
                                                />
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {languages.length === 0 && (
                    <div className="text-center py-16 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-slate-400">言語が設定されていません</p>
                    </div>
                )}
            </div>
        </div>
    )
}
