'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { FilterState, SortState } from '@/components/data-table'
import { encodeUrlParams, decodeUrlParams } from '@/lib/url-params'

interface UseDataTableOptions {
  initialDataUrl?: string
  isOnlyData?: boolean
  data?: any[]
  permissions?: string[]
  paginated?: boolean
  cacheKey?: string
  syncUrl?: boolean
}

interface ApiResponse {
  data: any[]
  current_page?: number
  last_page?: number
  per_page?: number
  total?: number
}

export function useDataTable(options: UseDataTableOptions) {
  const { 
    isOnlyData = false, 
    data: initialData = [], 
    permissions = [], 
    paginated = true, 
    initialDataUrl, 
    cacheKey = 'data-table',
    syncUrl = true,
  } = options

  const searchParams = useSearchParams()
  const router = useRouter()

  const [filters, setFilters] = useState<FilterState>({})
  const [sort, setSort] = useState<SortState>({ key: null, direction: null })
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set())
  const [apiData, setApiData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!syncUrl) return
    
    const { filters: urlFilters, sort: urlSort, page: urlPage, perPage: urlPerPage } = decodeUrlParams(searchParams)
    setFilters(urlFilters)
    setSort(urlSort)
    setPage(urlPage)
    setPerPage(urlPerPage)
  }, []) // Only on mount

  useEffect(() => {
    if (!syncUrl) return

    const params = encodeUrlParams(filters, sort, page, perPage)
    const queryString = new URLSearchParams(params).toString()
    const newUrl = `${window.location.pathname}?${queryString}`
    
    window.history.replaceState({}, '', newUrl)
  }, [filters, sort, page, perPage, syncUrl])

  useEffect(() => {
    if (isOnlyData || !initialDataUrl) return

    const fetchData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()
        params.append('page', page.toString())
        params.append('per_page', perPage.toString())

        Object.entries(filters).forEach(([key, value]) => {
          if (value && key !== 'search') {
            if (Array.isArray(value)) {
              params.append(key, value.join(','))
            } else {
              params.append(key, String(value))
            }
          }
        })

        if (filters.search) {
          params.append('search', filters.search)
        }

        if (sort.key && sort.direction) {
          params.append('sort_by', sort.key)
          params.append('sort_order', sort.direction)
        }

        const url = `${initialDataUrl}?${params.toString()}`
        console.log('[v0] Fetching from:', url, 'with filters:', filters)

        const response = await fetch(url)
        if (!response.ok) throw new Error('Failed to fetch data')

        const result = await response.json() as ApiResponse
        setApiData(result.data || [])
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
        console.error('[v0] API Error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [isOnlyData, initialDataUrl, page, perPage, filters, sort])

  const sourceData = isOnlyData ? initialData : apiData

  const tableData = useMemo(() => {
    if (!isOnlyData) {
      return sourceData
    }

    let result = [...sourceData]

    if (filters.search) {
      const query = filters.search.toLowerCase()
      result = result.filter((row) =>
        Object.values(row).some(
          (val) => val && String(val).toLowerCase().includes(query)
        )
      )
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (key === 'search' || !value) return

      if (Array.isArray(value) && value.length > 0) {
        result = result.filter((row) => {
          const rowValue = String(row[key])
          return value.map(v => String(v)).includes(rowValue)
        })
      } else if (value && !Array.isArray(value)) {
        result = result.filter((row) => String(row[key]) === String(value))
      }
    })

    if (sort.key && sort.direction && isOnlyData) {
      result.sort((a, b) => {
        const aVal = a[sort.key!]
        const bVal = b[sort.key!]

        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return result
  }, [sourceData, filters, sort, isOnlyData])

  const paginationInfo = useMemo(() => {
    if (!isOnlyData && initialDataUrl) {
      return {
        currentPage: page,
        lastPage: Math.ceil(tableData.length / perPage) || 1,
        perPage,
        total: tableData.length,
      }
    }

    if (!paginated) {
      return {
        currentPage: 1,
        lastPage: 1,
        perPage: tableData.length,
        total: tableData.length,
      }
    }

    const total = tableData.length
    const lastPage = Math.ceil(total / perPage) || 1

    return {
      currentPage: Math.min(page, lastPage),
      lastPage,
      perPage,
      total,
    }
  }, [tableData.length, page, perPage, paginated, isOnlyData, initialDataUrl])

  const paginatedData = useMemo(() => {
    if (!isOnlyData && initialDataUrl) {
      return tableData
    }

    if (!paginated) return tableData

    const start = (paginationInfo.currentPage - 1) * perPage
    const end = start + perPage
    return tableData.slice(start, end)
  }, [tableData, paginationInfo.currentPage, perPage, paginated, isOnlyData, initialDataUrl])

  const updateFilter = useCallback((key: string, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
    setPage(1)
  }, [])

  const updateFilters = useCallback((newFilters: FilterState) => {
    console.log('[v0] Updating filters:', newFilters)
    setFilters(newFilters)
    setPage(1)
  }, [])

  const clearFilters = useCallback(() => {
    setFilters({})
    setPage(1)
  }, [])

  const handleSort = useCallback((key: string) => {
    setSort((prev) => {
      if (prev.key === key) {
        if (prev.direction === 'asc') return { key, direction: 'desc' }
        if (prev.direction === 'desc') return { key: null, direction: null }
      }
      return { key, direction: 'asc' }
    })
    setPage(1)
  }, [])

  const handleSelectRow = useCallback((rowId: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev)
      if (next.has(rowId)) {
        next.delete(rowId)
      } else {
        next.add(rowId)
      }
      return next
    })
  }, [])

  const handleSelectAll = useCallback((checked: boolean) => {
    if (checked) {
      const allIds = new Set(paginatedData.map((_, idx) => String(idx)))
      setSelectedRows(allIds)
    } else {
      setSelectedRows(new Set())
    }
  }, [paginatedData])

  const getVisibleFields = useCallback((fields: any[]) => {
    return fields.filter((field) => {
      if (!field.permission) return true
      return permissions.includes(field.permission)
    })
  }, [permissions])

  return {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
    sort,
    handleSort,
    page,
    setPage,
    perPage,
    setPerPage,
    selectedRows,
    handleSelectRow,
    handleSelectAll,
    tableData: paginatedData,
    paginationInfo,
    isLoading,
    error,
    getVisibleFields,
  }
}
