// 商品マスタエラーハンドリング

export class ProductError extends Error {
  constructor(
    message: string,
    public code: string,
    public field?: string,
    public originalError?: any
  ) {
    super(message)
    this.name = 'ProductError'
    // TypeScriptのError継承のための設定
    Object.setPrototypeOf(this, ProductError.prototype)
  }
}

// エラーコード定義
export const ErrorCodes = {
  PRODUCT_NOT_FOUND: 'PRODUCT_NOT_FOUND',
  CONCURRENT_UPDATE: 'CONCURRENT_UPDATE',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UPDATE_FAILED: 'UPDATE_FAILED',
  DELETE_FAILED: 'DELETE_FAILED',
  CREATE_FAILED: 'CREATE_FAILED',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  PERMISSION_DENIED: 'PERMISSION_DENIED',
  DUPLICATE_ASIN: 'DUPLICATE_ASIN',
  INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION'
} as const

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes]

// エラーメッセージマッピング
const errorMessages: Record<ErrorCode, string> = {
  PRODUCT_NOT_FOUND: '商品が見つかりません',
  CONCURRENT_UPDATE: '商品が他のユーザーによって更新されました。ページを再読み込みしてください。',
  VALIDATION_ERROR: '入力データに誤りがあります',
  UPDATE_FAILED: '商品の更新に失敗しました',
  DELETE_FAILED: '商品の削除に失敗しました',
  CREATE_FAILED: '商品の作成に失敗しました',
  UNKNOWN_ERROR: '予期しないエラーが発生しました',
  NETWORK_ERROR: 'ネットワークエラーが発生しました。接続を確認してください。',
  PERMISSION_DENIED: 'この操作を実行する権限がありません',
  DUPLICATE_ASIN: 'このASINは既に登録されています',
  INVALID_STATUS_TRANSITION: '無効なステータス遷移です'
}

// エラーハンドリングユーティリティ
export function getErrorMessage(code: ErrorCode, customMessage?: string): string {
  return customMessage || errorMessages[code] || errorMessages.UNKNOWN_ERROR
}

// SupabaseエラーをProductErrorに変換
export function handleSupabaseError(error: any, operation: string = '操作'): ProductError {
  if (error?.code === 'PGRST116') {
    // 楽観的ロックエラー（行が見つからない）
    return new ProductError(
      getErrorMessage(ErrorCodes.CONCURRENT_UPDATE),
      ErrorCodes.CONCURRENT_UPDATE,
      undefined,
      error
    )
  }
  
  if (error?.code === '23505') {
    // 一意制約違反（重複）
    if (error.message?.includes('asin')) {
      return new ProductError(
        getErrorMessage(ErrorCodes.DUPLICATE_ASIN),
        ErrorCodes.DUPLICATE_ASIN,
        'asin',
        error
      )
    }
  }
  
  if (error?.code === '23503') {
    // 外部キー制約違反
    return new ProductError(
      '関連データが存在しないため、この操作を実行できません',
      ErrorCodes.VALIDATION_ERROR,
      undefined,
      error
    )
  }
  
  if (error?.code === '23514') {
    // CHECK制約違反
    return new ProductError(
      getErrorMessage(ErrorCodes.VALIDATION_ERROR),
      ErrorCodes.VALIDATION_ERROR,
      undefined,
      error
    )
  }
  
  // ネットワークエラー
  if (error?.message?.includes('fetch') || error?.message?.includes('network')) {
    return new ProductError(
      getErrorMessage(ErrorCodes.NETWORK_ERROR),
      ErrorCodes.NETWORK_ERROR,
      undefined,
      error
    )
  }
  
  // その他のエラー
  return new ProductError(
    `${operation}に失敗しました: ${error?.message || '不明なエラー'}`,
    ErrorCodes.UNKNOWN_ERROR,
    undefined,
    error
  )
}

// エラー表示用のフォーマット
export function formatError(error: ProductError | Error | unknown): {
  message: string
  code?: string
  field?: string
  details?: string
} {
  if (error instanceof ProductError) {
    return {
      message: error.message,
      code: error.code,
      field: error.field,
      details: error.originalError?.message
    }
  }
  
  if (error instanceof Error) {
    return {
      message: error.message,
      details: error.stack
    }
  }
  
  return {
    message: '予期しないエラーが発生しました',
    code: ErrorCodes.UNKNOWN_ERROR
  }
}
