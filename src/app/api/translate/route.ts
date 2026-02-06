import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

interface TranslateRequest {
    product_ids: number[]
    target_languages: string[]
    prompt_template: string
}

// Create clients at request time to avoid build errors
function getSupabaseClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
        throw new Error('Missing Supabase credentials')
    }

    return createClient(supabaseUrl, supabaseServiceKey)
}

function getOpenAIClient() {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
        throw new Error('Missing OpenAI API key')
    }
    return new OpenAI({ apiKey })
}

export async function POST(request: NextRequest) {
    try {
        const body: TranslateRequest = await request.json()
        const { product_ids, target_languages, prompt_template } = body

        if (!product_ids?.length || !target_languages?.length || !prompt_template) {
            return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
        }

        const supabase = getSupabaseClient()
        const openai = getOpenAIClient()

        // Fetch products
        const { data: products, error: productError } = await supabase
            .from('product')
            .select('product_id, source_title, source_description, source_features')
            .in('product_id', product_ids)

        if (productError) throw productError

        let processed = 0
        const total = products.length * target_languages.length
        const errors: string[] = []

        // Process each product + language combination
        for (const product of products) {
            for (const lang_code of target_languages) {
                try {
                    // Check if translation already exists
                    const { data: existing } = await supabase
                        .from('producttext')
                        .select('text_id')
                        .eq('product_id', product.product_id)
                        .eq('lang_code', lang_code)
                        .single()

                    // Build the prompt
                    const sourceText = [
                        product.source_title || '',
                        product.source_description || '',
                        product.source_features || ''
                    ].filter(Boolean).join('\n\n')

                    const systemPrompt = prompt_template
                        .replace('{{lang_code}}', lang_code)
                        .replace('{{language}}', getLanguageName(lang_code))

                    const userPrompt = `以下の商品情報を翻訳してください:\n\n${sourceText}\n\nJSON形式で返してください: { "title": "...", "description": "...", "features": "..." }`

                    // Call OpenAI
                    const completion = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: userPrompt }
                        ],
                        temperature: 0.3,
                        response_format: { type: 'json_object' }
                    })

                    const responseText = completion.choices[0]?.message?.content || '{}'
                    let parsedResponse: { title?: string; description?: string; features?: string }

                    try {
                        parsedResponse = JSON.parse(responseText)
                    } catch {
                        parsedResponse = { title: responseText }
                    }

                    // Upsert to producttext
                    const textData = {
                        product_id: product.product_id,
                        lang_code,
                        translated_title: parsedResponse.title || null,
                        translated_description: parsedResponse.description || null,
                        translated_features: parsedResponse.features || null,
                        updated_at: new Date().toISOString()
                    }

                    if (existing) {
                        await supabase
                            .from('producttext')
                            .update(textData)
                            .eq('text_id', existing.text_id)
                    } else {
                        await supabase
                            .from('producttext')
                            .insert({ ...textData, created_at: new Date().toISOString() })
                    }

                    processed++
                } catch (err) {
                    const errorMsg = err instanceof Error ? err.message : 'Unknown error'
                    errors.push(`Product ${product.product_id} (${lang_code}): ${errorMsg}`)
                }
            }

            // 5. Status Check for READY (Strict: All languages and all currencies)
            const [
                { data: texts },
                { data: prices }
            ] = await Promise.all([
                supabase.from('producttext').select('lang_code').eq('product_id', product.product_id),
                supabase.from('productprice').select('currency_code').eq('product_id', product.product_id)
            ])

            const requiredLangs = ['ja-JP', 'en-GB', 'en-US', 'fr-FR', 'de-DE', 'it-IT', 'es-ES']
            const requiredCurrencies = ['USD', 'EUR', 'GBP']

            const hasAllLangs = requiredLangs.every(l => texts?.some(t => t.lang_code === l))
            const hasAllPrices = requiredCurrencies.every(c => prices?.some(p => p.currency_code === c))

            let newStatus = 'TRANSLATED'
            if (hasAllLangs && hasAllPrices) {
                newStatus = 'READY'
            }

            await supabase
                .from('product')
                .update({
                    status: newStatus,
                    updated_at: new Date().toISOString()
                })
                .eq('product_id', product.product_id)
        }

        return NextResponse.json({
            success: true,
            processed,
            total,
            errors: errors.length > 0 ? errors : undefined
        })
    } catch (err) {
        console.error('Translation API Error:', err)
        return NextResponse.json({
            success: false,
            error: err instanceof Error ? err.message : 'Unknown error'
        }, { status: 500 })
    }
}

function getLanguageName(langCode: string): string {
    const map: Record<string, string> = {
        'en-GB': 'British English',
        'en-US': 'American English',
        'ja-JP': 'Japanese',
        'fr-FR': 'French',
        'de-DE': 'German',
        'es-ES': 'Spanish',
        'it-IT': 'Italian',
        'zh-CN': 'Simplified Chinese',
        'zh-TW': 'Traditional Chinese',
        'ko-KR': 'Korean'
    }
    return map[langCode] || langCode
}
