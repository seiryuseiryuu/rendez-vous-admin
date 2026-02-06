import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// 型定義
export interface Product {
    product_id: number
    asin: string
    source_title: string | null
    source_description: string | null
    source_features: string | null
    brand_id: number | null
    category_id: number | null
    amazon_url: string | null
    amazon_price_jpy: number
    weight_kg: number | null
    shipping_weight_g: number | null
    status: string
    shopify_product_id: string | null
    raw_attributes: any | null
    shopify_handle: string | null
    inventory_quantity: number | null
    created_at: string
    updated_at: string
}

export interface SearchCondition {
    search_id: string
    domain: string
    main_category: string | null
    sub_category: string | null
    brand_filter: string | null
    weight_min_g: number | null
    weight_max_g: number | null
    price_min_jpy: number | null
    price_max_jpy: number | null
    product_type: string | null
    review_count_min: number | null
    item_count_min: number | null
    item_count_max: number | null
    exclude_amazon_offers: boolean
    amazon_in_stock: boolean
    max_save_count: number | null
    is_active: boolean
    priority: number
    search_type: string | null
    search_value: string | null
    brand_id: number | null
    category_id: number | null
    max_items: number | null
    sales_rank_max: number | null
    sort_by: string | null
    target_languages: string[] | null
    created_at: string
    updated_at: string
}

export interface Asset {
    asset_id: number
    product_id: number
    asset_type: 'IMAGE' | 'VIDEO' | 'JSON'
    asset_url: string
    display_order: number
    is_primary: boolean
    created_at: string
}

export interface ApprovalHistory {
    history_id: number
    entity_type: 'PRODUCT' | 'BRAND' | 'CATEGORY'
    entity_id: number
    previous_status: string
    new_status: string
    applied_by: string | null
    notes: string | null
    created_at: string
}

export interface Job {
    job_id: string
    workflow_name: string
    status: 'RUNNING' | 'SUCCESS' | 'FAILED'
    triggered_by: 'MANUAL' | 'SCHEDULE'
    started_at: string
    completed_at: string | null
    error_message: string | null
}

export interface Brand {
    brand_id: number
    brand_name: string
    brand_code: string | null
    status: string
    created_at: string
}

export interface Category {
    category_id: number
    category_name: string
    parent_category_id: number | null
    source_type: 'INTERNAL' | 'AMAZON'
    amazon_browse_node_id: string | null
    shopify_category_id: string | null
    is_deprecated: boolean
    deprecated_at: string | null
    replacement_category_id: number | null
    level: number | null
    category_code: string | null
    created_at: string
    updated_at: string | null
}

export interface ProductPrice {
    price_id: number
    product_id: number
    shop_id: number
    cost_jpy: number | null
    selling_price: number | null
    currency_code: string
    status: string
}

export interface ProductImage {
    image_id: number
    product_id: number
    image_url: string
    alt_text: string | null
    position: number
    is_primary: boolean
    created_at: string
}

export interface SystemSetting {
    setting_id: number
    setting_key: string
    setting_value: string | null
    setting_type: string
    description: string | null
    updated_by: string | null
    created_at: string
    updated_at: string
}

export interface ShippingRate {
    rate_id: number
    origin_country: string
    dest_country: string
    weight_min_g: number
    weight_max_g: number
    rate_amount: number
    currency_code: string
    carrier: string | null
    delivery_days_min: number | null
    delivery_days_max: number | null
    is_active: boolean
    created_at: string
    updated_at: string
}

export interface ExchangeRate {
    rate_id: number
    from_currency: string
    to_currency: string
    rate: number
    source: string
    fetched_at: string
    created_at: string
}

export interface FeeConfig {
    fee_id: number
    fee_type: string
    fee_name: string
    percentage: number | null
    fixed_amount: number | null
    currency_code: string
    applies_to: string
    target_id: number | null
    is_active: boolean
    created_at: string
    updated_at: string
}

// Shopify連携型定義
export interface ShopifyCollection {
    collection_id: number
    shopify_id: string | null
    shop_id: number | null
    collection_name: string
    collection_type: string | null
    shopify_handle: string | null
    is_active: boolean
    created_at: string
    updated_at: string
}

export interface ShopifyTag {
    tag_id: number
    shop_id: number | null
    tag_name: string
    tag_type: string | null
    created_at: string
}

export interface ShopifyVariant {
    variant_id: number
    product_id: number
    shopify_variant_id: string | null
    sku: string | null
    title: string | null
    price: number | null
    compare_at_price: number | null
    inventory_quantity: number
    created_at: string
    updated_at: string
}

export interface AIModel {
    model_id: number
    model_name: string
    model_code: string | null
    provider: string | null
    api_endpoint: string | null
    max_tokens: number
    is_active: boolean
    created_at: string
    updated_at: string
}

export interface Prompt {
    prompt_id: number
    prompt_name: string
    prompt_template: string
    lang_code: string | null
    purpose: string | null
    model_id: number | null
    is_active: boolean
    created_at: string
    updated_at: string
}

