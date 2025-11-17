import { FilterState, SortState } from '@/components/data-table'

/**
 * Safely sanitizes and encodes filter values to prevent XSS
 */
export function encodeUrlParams(
  filters: FilterState,
  sort: SortState,
  page: number,
  perPage: number
): Record<string, string> {
  const params: Record<string, string> = {
    page: String(page),
    per_page: String(perPage),
  }

  // Encode filters safely
  Object.entries(filters).forEach(([key, value]) => {
    if (!value) return

    // Sanitize key to prevent injection
    const sanitizedKey = String(key).replace(/[^a-zA-Z0-9_]/g, '')
    if (!sanitizedKey) return

    if (Array.isArray(value)) {
      // Array values: sanitize each item
      const sanitizedValues = value
        .map((v) => String(v).replace(/[<>"/&]/g, ''))
        .filter((v) => v.length > 0)
      
      if (sanitizedValues.length > 0) {
        params[sanitizedKey] = sanitizedValues.join(',')
      }
    } else if (value && typeof value === 'string') {
      // String values: sanitize
      const sanitized = value.replace(/[<>"/&]/g, '')
      if (sanitized.length > 0) {
        params[sanitizedKey] = sanitized
      }
    }
  })

  // Encode sort safely
  if (sort.key && sort.direction) {
    const sanitizedKey = String(sort.key).replace(/[^a-zA-Z0-9_]/g, '')
    const sanitizedDirection = ['asc', 'desc'].includes(sort.direction) ? sort.direction : 'asc'
    
    if (sanitizedKey) {
      params.sort_by = sanitizedKey
      params.sort_order = sanitizedDirection
    }
  }

  return params
}

/**
 * Safely parses URL parameters back to filter state
 */
export function decodeUrlParams(params: URLSearchParams): {
  filters: FilterState
  sort: SortState
  page: number
  perPage: number
} {
  const filters: FilterState = {}
  const sort: SortState = { key: null, direction: null }

  // Parse page and perPage
  const page = Math.max(1, parseInt(params.get('page') || '1', 10))
  const perPage = Math.max(1, Math.min(100, parseInt(params.get('per_page') || '10', 10)))

  // Parse filters
  params.forEach((value, key) => {
    if (['page', 'per_page', 'sort_by', 'sort_order'].includes(key)) return

    // Sanitize key
    const sanitizedKey = key.replace(/[^a-zA-Z0-9_]/g, '')
    if (!sanitizedKey) return

    // Sanitize value - split by comma for multiselect
    const sanitizedValues = value
      .split(',')
      .map((v) => v.trim().replace(/[<>"/&]/g, ''))
      .filter((v) => v.length > 0)

    if (sanitizedValues.length > 0) {
      filters[sanitizedKey] = sanitizedValues.length === 1 ? sanitizedValues[0] : sanitizedValues
    }
  })

  // Parse sort
  const sortBy = params.get('sort_by')
  const sortOrder = params.get('sort_order')

  if (sortBy && ['asc', 'desc'].includes(sortOrder || '')) {
    const sanitizedKey = sortBy.replace(/[^a-zA-Z0-9_]/g, '')
    if (sanitizedKey) {
      sort.key = sanitizedKey
      sort.direction = (sortOrder as 'asc' | 'desc') || 'asc'
    }
  }

  return { filters, sort, page, perPage }
}
