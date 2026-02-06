import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

function getSupabaseClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error('Missing Supabase credentials')
    }

    return createClient(supabaseUrl, supabaseServiceKey)
}

export async function POST(request: NextRequest) {
    try {
        const { product_id } = await request.json()
        if (!product_id) return NextResponse.json({ success: false, error: 'Product ID required' }, { status: 400 })

        const supabase = getSupabaseClient()

        // 1. 必要データの全取得
        const [
            { data: product, error: pErr },
            { data: rates, error: rErr },
            { data: fees, error: fErr },
            { data: shippingRates, error: sErr }
        ] = await Promise.all([
            supabase.from('product').select('*').eq('product_id', product_id).single(),
            supabase.from('exchangerate').select('*'),
            supabase.from('feeconfig').select('*').eq('is_active', true),
            supabase.from('shippingrate').select('*').eq('is_active', true)
        ])

        if (pErr || !product) throw new Error(pErr?.message || 'Product not found')

        // 2. 重量算出 (デフォルト 1000g)
        let weightG = 1000
        if (product.shipping_weight_g) {
            weightG = product.shipping_weight_g
        } else if (product.weight_kg) {
            weightG = product.weight_kg * 1000
        }

        const costJPY = product.amazon_price_jpy || 0
        if (costJPY <= 0) return NextResponse.json({ success: false, error: 'Invalid Amazon JPY price' })

        // 3. 通貨・国マッピング
        const targetConfigs = [
            { currency: 'USD', destCountry: 'US' },
            { currency: 'EUR', destCountry: 'FR' }, // DE, IT, ES の代用として FR を使用
            { currency: 'GBP', destCountry: 'GB' }
        ]

        const results = []
        const platformFeePct = fees?.find(f => f.fee_type === 'platform_fee')?.percentage || 15
        const profitMarginPct = 20 // デフォルト利益率 20%

        for (const config of targetConfigs) {
            // A. 送料 (JPY) の特定
            const sRate = shippingRates?.find(r =>
                r.dest_country === config.destCountry &&
                weightG >= r.weight_min_g &&
                weightG <= r.weight_max_g
            )
            const shippingJPY = sRate ? sRate.rate_amount : 3000 // 見つからない場合のフォールバック

            // B. 為替レート
            const rateObj = rates?.find(r => r.to_currency === config.currency)
            const rate = rateObj ? rateObj.rate : (config.currency === 'USD' ? 0.0067 : 0.0062)

            // C. 計算式: (元価格 + 送料) * (1 + 手数料) * (1 + 利益率) * 為替
            const totalCostJPY = costJPY + shippingJPY
            const multiplier = (1 + (platformFeePct / 100)) * (1 + (profitMarginPct / 100))
            const sellingPrice = totalCostJPY * multiplier * rate

            results.push({
                product_id: product.product_id,
                currency_code: config.currency,
                cost_jpy: costJPY,
                shipping_cost_jpy: shippingJPY,
                selling_price: Math.ceil(sellingPrice),
                status: 'CALCULATED',
                updated_at: new Date().toISOString()
            })
        }

        // 4. 保存
        const { error: upsertErr } = await supabase
            .from('productprice')
            .upsert(results, { onConflict: 'product_id,currency_code' })
        if (upsertErr) throw upsertErr

        // 5. ステータスチェック (厳格化: 全言語と全通貨が揃っているか)
        const [
            { data: texts },
            { data: prices }
        ] = await Promise.all([
            supabase.from('producttext').select('lang_code').eq('product_id', product_id),
            supabase.from('productprice').select('currency_code').eq('product_id', product_id)
        ])

        const requiredLangs = ['ja-JP', 'en-GB', 'en-US', 'fr-FR', 'de-DE', 'it-IT', 'es-ES']
        const requiredCurrencies = ['USD', 'EUR', 'GBP']

        const hasAllLangs = requiredLangs.every(l => texts?.some(t => t.lang_code === l))
        const hasAllPrices = requiredCurrencies.every(c => prices?.some(p => p.currency_code === c))

        let newStatus = 'PRICED'
        if (hasAllLangs && hasAllPrices) {
            newStatus = 'READY'
        } else if (hasAllLangs) {
            newStatus = 'TRANSLATED'
        }

        await supabase.from('product').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('product_id', product_id)

        return NextResponse.json({
            success: true,
            status: newStatus,
            weight_used_g: weightG,
            prices: results
        })

    } catch (err) {
        console.error('Price Optimize API Error:', err)
        return NextResponse.json({ success: false, error: err instanceof Error ? err.message : 'Unknown' }, { status: 500 })
    }
}
