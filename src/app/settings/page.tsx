'use client'

import React, { useEffect, useState } from 'react'
import { supabase, SystemSetting, ShippingRate, ExchangeRate, FeeConfig } from '@/lib/supabase'

const Icons = {
    Settings: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),
    Refresh: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" /><path d="M16 16h5v5" />
        </svg>
    ),
    Globe: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="10" /><line x1="2" x2="22" y1="12" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
    CreditCard: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <rect height="14" rx="2" ry="2" width="20" x="2" y="5" /><line x1="2" x2="22" y1="10" y2="10" />
        </svg>
    ),
    Truck: () => (
        <svg fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg">
            <rect height="13" rx="2" width="15" x="1" y="3" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
    )
}

type TabType = 'general' | 'fees' | 'shipping' | 'exchange'

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<TabType>('general')
    const [settings, setSettings] = useState<SystemSetting[]>([])
    const [fees, setFees] = useState<FeeConfig[]>([])
    const [shipping, setShipping] = useState<ShippingRate[]>([])
    const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            const [settingsRes, feesRes, shippingRes, ratesRes] = await Promise.all([
                supabase.from('systemsetting').select('*').order('setting_key'),
                supabase.from('feeconfig').select('*').order('fee_type'),
                supabase.from('shippingrate').select('*').order('origin_country').order('dest_country'),
                supabase.from('exchangerate').select('*').order('from_currency')
            ])

            if (settingsRes.data) setSettings(settingsRes.data)
            if (feesRes.data) setFees(feesRes.data)
            if (shippingRes.data) setShipping(shippingRes.data)
            if (ratesRes.data) setExchangeRates(ratesRes.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function updateSetting(key: string, value: string) {
        const { error } = await supabase
            .from('systemsetting')
            .update({ setting_value: value, updated_at: new Date().toISOString() })
            .eq('setting_key', key)

        if (error) {
            setMessage({ type: 'error', text: `設定更新エラー: ${error.message}` })
        } else {
            setMessage({ type: 'success', text: '設定を保存しました' })
            fetchData()
        }
        setTimeout(() => setMessage(null), 3000)
    }

    async function updateFee(feeId: number, updates: Partial<FeeConfig>) {
        const { error } = await supabase
            .from('feeconfig')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('fee_id', feeId)

        if (error) {
            setMessage({ type: 'error', text: `手数料更新エラー: ${error.message}` })
        } else {
            setMessage({ type: 'success', text: '手数料を保存しました' })
            fetchData()
        }
        setTimeout(() => setMessage(null), 3000)
    }

    async function updateShipping(rateId: number, updates: Partial<ShippingRate>) {
        const { error } = await supabase
            .from('shippingrate')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('rate_id', rateId)

        if (error) {
            setMessage({ type: 'error', text: `送料更新エラー: ${error.message}` })
        } else {
            setMessage({ type: 'success', text: '送料を保存しました' })
            fetchData()
        }
        setTimeout(() => setMessage(null), 3000)
    }

    async function updateExchangeRate(rateId: number, rate: number) {
        const { error } = await supabase
            .from('exchangerate')
            .update({ rate, fetched_at: new Date().toISOString() })
            .eq('rate_id', rateId)

        if (error) {
            setMessage({ type: 'error', text: `為替レート更新エラー: ${error.message}` })
        } else {
            setMessage({ type: 'success', text: '為替レートを保存しました' })
            fetchData()
        }
        setTimeout(() => setMessage(null), 3000)
    }

    async function triggerN8nSync() {
        setSaving(true)
        try {
            const webhookUrl = process.env.NEXT_PUBLIC_N8N_BASE_URL
            if (webhookUrl) {
                await fetch(`${webhookUrl}/settings-sync`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        settings,
                        fees,
                        shipping,
                        exchangeRates,
                        timestamp: new Date().toISOString()
                    })
                })
                setMessage({ type: 'success', text: 'n8nに設定を同期しました' })
            } else {
                setMessage({ type: 'error', text: 'n8n Webhook URLが設定されていません' })
            }
        } catch (e) {
            setMessage({ type: 'error', text: 'n8n同期エラー' })
        }
        setSaving(false)
        setTimeout(() => setMessage(null), 3000)
    }

    return (
        <div className="flex flex-col flex-1 min-h-0">
            <header className="h-20 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-950/80 backdrop-blur z-20">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">設定管理</h2>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mt-1">
                        <span>System Configuration</span>
                        <span>/</span>
                        <span className="text-slate-900 dark:text-slate-200 font-bold">Preferences</span>
                    </div>
                </div>

                <button
                    onClick={triggerN8nSync}
                    disabled={saving}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all transform hover:scale-105 active:scale-95 text-xs disabled:opacity-50"
                >
                    {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Icons.Refresh />}
                    n8nへ同期
                </button>
            </header>

            <div className="p-8 overflow-auto">
                {message && (
                    <div className={`mb-6 p-4 rounded-2xl border-2 flex items-center gap-3 font-bold text-xs ${message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' : 'bg-red-500/10 border-red-500/20 text-red-600'}`}>
                        {message.text}
                    </div>
                )}

                <div className="flex p-1.5 bg-slate-100 dark:bg-slate-900/50 backdrop-blur rounded-2xl mb-8 w-fit border border-slate-200 dark:border-slate-800">
                    {[
                        { id: 'general', label: '基本設定', icon: <Icons.Settings /> },
                        { id: 'fees', label: '手数料', icon: <Icons.CreditCard /> },
                        { id: 'shipping', label: '送料', icon: <Icons.Truck /> },
                        { id: 'exchange', label: '為替レート', icon: <Icons.Globe /> }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as TabType)}
                            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === tab.id
                                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 space-y-4">
                        <div className="w-12 h-12 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
                        <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.2em]">Synchronizing settings...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all">
                        {activeTab === 'general' && (
                            <div className="space-y-8">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">General Configuration</h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Core system behavioral flags</p>
                                </div>
                                <div className="grid grid-cols-1 gap-6">
                                    {settings.map(setting => (
                                        <div key={setting.setting_key} className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800 group hover:border-indigo-500/30 transition-all">
                                            <div>
                                                <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">{setting.setting_key}</span>
                                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">{setting.description}</p>
                                            </div>
                                            <input
                                                type={setting.setting_type === 'number' ? 'number' : 'text'}
                                                defaultValue={setting.setting_value || ''}
                                                onBlur={(e) => updateSetting(setting.setting_key, e.target.value)}
                                                className="mt-4 md:mt-0 w-full md:w-64 px-6 py-3 bg-white dark:bg-slate-900 border-none rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {activeTab === 'fees' && (
                            <div className="space-y-8">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Fee Structure</h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Tax, platform fees and fixed costs</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left truncate">
                                        <thead>
                                            <tr className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-50">
                                                <th className="pb-4">Name</th>
                                                <th className="pb-4">Type</th>
                                                <th className="pb-4 text-center">Value (%)</th>
                                                <th className="pb-4 text-center">Fixed (¥)</th>
                                                <th className="pb-4 text-right">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {fees.map(fee => (
                                                <tr key={fee.fee_id} className="group">
                                                    <td className="py-6 pr-4">
                                                        <span className="text-sm font-bold text-slate-900 dark:text-white">{fee.fee_name}</span>
                                                    </td>
                                                    <td className="py-6 px-4">
                                                        <span className="text-[9px] font-black text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg uppercase tracking-widest">{fee.fee_type}</span>
                                                    </td>
                                                    <td className="py-6 px-4 text-center">
                                                        <input
                                                            type="number"
                                                            step="0.1"
                                                            defaultValue={fee.percentage || ''}
                                                            onBlur={(e) => updateFee(fee.fee_id, { percentage: parseFloat(e.target.value) || null })}
                                                            className="w-20 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-xs font-bold text-slate-900 dark:text-white text-center focus:ring-2 focus:ring-indigo-500"
                                                        />
                                                    </td>
                                                    <td className="py-6 px-4 text-center">
                                                        <input
                                                            type="number"
                                                            defaultValue={fee.fixed_amount || ''}
                                                            onBlur={(e) => updateFee(fee.fee_id, { fixed_amount: parseFloat(e.target.value) || null })}
                                                            className="w-24 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-xs font-bold text-slate-900 dark:text-white text-center focus:ring-2 focus:ring-indigo-500"
                                                        />
                                                    </td>
                                                    <td className="py-6 pl-4 text-right">
                                                        <input
                                                            type="checkbox"
                                                            checked={fee.is_active}
                                                            onChange={(e) => updateFee(fee.fee_id, { is_active: e.target.checked })}
                                                            className="w-5 h-5 rounded-lg border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'shipping' && (
                            <div className="space-y-8">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                                    <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Logistics & Shipping</h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Cross-border freight costs by weight</p>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-50">
                                                <th className="pb-4">Route (Origin → Dest)</th>
                                                <th className="pb-4">Weight (g)</th>
                                                <th className="pb-4">Carrier</th>
                                                <th className="pb-4 text-right">Rate</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {shipping.map(rate => (
                                                <tr key={rate.rate_id}>
                                                    <td className="py-6 pr-4">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{rate.origin_country}</span>
                                                            <Icons.Refresh />
                                                            <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{rate.dest_country}</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-6 px-4">
                                                        <span className="text-[10px] font-bold text-slate-500">{rate.weight_min_g} - {rate.weight_max_g}g</span>
                                                    </td>
                                                    <td className="py-6 px-4 text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-tighter">
                                                        {rate.carrier || 'Standard'}
                                                    </td>
                                                    <td className="py-6 pl-4 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            <input
                                                                type="number"
                                                                defaultValue={rate.rate_amount}
                                                                onBlur={(e) => updateShipping(rate.rate_id, { rate_amount: parseFloat(e.target.value) })}
                                                                className="w-24 px-3 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-xs font-black text-slate-900 dark:text-white text-right focus:ring-2 focus:ring-indigo-500"
                                                            />
                                                            <span className="text-[9px] font-black text-slate-400 uppercase">{rate.currency_code}</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {activeTab === 'exchange' && (
                            <div className="space-y-12">
                                <div className="border-b border-slate-100 dark:border-slate-800 pb-4 flex justify-between items-end">
                                    <div>
                                        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">FX Rates</h3>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Real-time currency conversion baseline</p>
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Auto-sync Active</span>
                                    </div>
                                </div>

                                {/* Currency Sections */}
                                <div className="space-y-10">
                                    {['EUR', 'JPY'].map(base => (
                                        <div key={base}>
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-6 flex items-center gap-3">
                                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                                {base} Base Rates
                                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                                {exchangeRates.filter(r => r.from_currency === base).map(rate => (
                                                    <div key={rate.rate_id} className="p-6 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border border-slate-100 dark:border-slate-800 group transition-all hover:bg-white dark:hover:bg-slate-800">
                                                        <div className="flex justify-between items-start mb-4">
                                                            <span className="text-xs font-black text-slate-900 dark:text-white">{rate.from_currency} → {rate.to_currency}</span>
                                                        </div>
                                                        <input
                                                            type="number"
                                                            step="0.000001"
                                                            defaultValue={rate.rate}
                                                            onBlur={(e) => updateExchangeRate(rate.rate_id, parseFloat(e.target.value))}
                                                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border-none rounded-2xl text-sm font-black text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                                        />
                                                        <p className="text-[9px] font-bold text-slate-400 mt-3 uppercase tracking-tighter">Updated: {new Date(rate.fetched_at).toLocaleDateString()}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
