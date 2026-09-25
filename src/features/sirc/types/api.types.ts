export type ApiValidationErrors = Record<string, string[]>

export type ApiErrorPayload = {
  success?: false
  message?: string
  code?: string
  error?: string
  errors?: Record<string, string[] | string>
  context?: Record<string, unknown>
  trace_id?: string
}

export type ApiResponse<T> = {
  success: boolean
  data: T
  message?: string
}

export type LomkitSearchResponse<T> = {
  current_page?: number
  data?: T[]
  from?: number
  last_page?: number
  per_page?: number
  to?: number
  total?: number
  meta?: unknown[]
}

export type LomkitSearchResult<T> = {
  data: T[]
  pagination: {
    currentPage: number
    lastPage: number
    perPage: number
    total: number
  }
}

export type LomkitFilter = {
  field: string
  operator: '=' | '!=' | '>' | '>=' | '<' | '<=' | 'in' | 'like'
  value: unknown
}

export type LomkitSort = {
  field: string
  direction: 'asc' | 'desc'
}

export type LomkitSearch = {
  page?: number
  limit?: number
  filters?: LomkitFilter[]
  sorts?: LomkitSort[]
}
