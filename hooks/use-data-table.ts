'use client'

import { useState, useCallback, useMemo, useEffect } from 'react'
import { parseAsInteger, parseAsString, parseAsArrayOf, useQueryStates } from 'nuqs'
import { FilterState, SortState } from '@/components/data-table'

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

  // nuqs query states for URL persistence
  const [urlState, setUrlState] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      per_page: parseAsInteger.withDefault(10),
      sort_by: parseAsString,
      sort_order: parseAsString,
      search: parseAsString,
      status: parseAsString,
      role: parseAsString,
    },
    {
      history: 'replace',
      shallow: true,
    }
  )

  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set())
  const [apiData, setApiData] = useState<any[]>([])
  const [apiPaginationInfo, setApiPaginationInfo] = useState<{
    current_page: number
    last_page: number
    per_page: number
    total: number
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  // Build filters from URL state
  const filters = useMemo<FilterState>(() => {
    const filterObj: FilterState = {}

    if (urlState.search) filterObj.search = urlState.search
    if (urlState.status) filterObj.status = urlState.status
    if (urlState.role) {
      // Handle multiple roles separated by comma
      filterObj.role = urlState.role.includes(',')
        ? urlState.role.split(',')
        : urlState.role
    }

    return filterObj
  }, [urlState.search, urlState.status, urlState.role])

  // Build sort from URL state
  const sort = useMemo<SortState>(() => {
    if (urlState.sort_by && urlState.sort_order) {
      return {
        key: urlState.sort_by,
        direction: urlState.sort_order as 'asc' | 'desc',
      }
    }
    return { key: null, direction: null }
  }, [urlState.sort_by, urlState.sort_order])

  useEffect(() => {
    if (isOnlyData || !initialDataUrl || !syncUrl) return

    const fetchData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const params = new URLSearchParams()
        params.append('page', urlState.page.toString())
        params.append('per_page', urlState.per_page.toString())

        // Add filters
        if (urlState.search) {
          params.append('search', urlState.search)
        }
        if (urlState.status) {
          params.append('status', urlState.status)
        }
        if (urlState.role) {
          params.append('role', urlState.role)
        }

        // Add sorting
        if (urlState.sort_by && urlState.sort_order) {
          params.append('sort_by', urlState.sort_by)
          params.append('sort_order', urlState.sort_order)
        }

        const url = `${initialDataUrl}?${params.toString()}`
        console.log('[DataTable] Fetching from:', url)

        const response = await fetch(url)
        if (!response.ok) throw new Error('Failed to fetch data')

        const result = (await response.json()) as ApiResponse
        setApiData(result.data || [])

        // Save pagination info from API response
        if (result.current_page && result.last_page && result.total !== undefined) {
          setApiPaginationInfo({
            current_page: result.current_page,
            last_page: result.last_page,
            per_page: result.per_page || urlState.per_page,
            total: result.total,
          })
        }
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'))
        console.error('[DataTable] API Error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [
    isOnlyData,
    initialDataUrl,
    syncUrl,
    urlState.page,
    urlState.per_page,
    urlState.search,
    urlState.status,
    urlState.role,
    urlState.sort_by,
    urlState.sort_order,
  ])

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
    // For API mode, use the pagination info from API response
    if (!isOnlyData && initialDataUrl && apiPaginationInfo) {
      return {
        currentPage: apiPaginationInfo.current_page,
        lastPage: apiPaginationInfo.last_page,
        perPage: apiPaginationInfo.per_page,
        total: apiPaginationInfo.total,
      }
    }

    // For local mode with no pagination
    if (!paginated) {
      return {
        currentPage: 1,
        lastPage: 1,
        perPage: tableData.length,
        total: tableData.length,
      }
    }

    // For local mode with pagination
    const total = tableData.length
    const lastPage = Math.ceil(total / urlState.per_page) || 1

    return {
      currentPage: Math.min(urlState.page, lastPage),
      lastPage,
      perPage: urlState.per_page,
      total,
    }
  }, [
    tableData.length,
    urlState.page,
    urlState.per_page,
    paginated,
    isOnlyData,
    initialDataUrl,
    apiPaginationInfo,
  ])

  const paginatedData = useMemo(() => {
    if (!isOnlyData && initialDataUrl) {
      return tableData
    }

    if (!paginated) return tableData

    const start = (paginationInfo.currentPage - 1) * urlState.per_page
    const end = start + urlState.per_page
    return tableData.slice(start, end)
  }, [
    tableData,
    paginationInfo.currentPage,
    urlState.per_page,
    paginated,
    isOnlyData,
    initialDataUrl,
  ])

  const updateFilter = useCallback(
    (key: string, value: any) => {
      const updates: any = { page: 1 }

      if (key === 'search') {
        updates.search = value || null
      } else if (key === 'status') {
        updates.status = value || null
      } else if (key === 'role') {
        updates.role = Array.isArray(value) ? value.join(',') : value || null
      }

      setUrlState(updates)
    },
    [setUrlState]
  )

  const updateFilters = useCallback(
    (newFilters: FilterState) => {
      console.log('[DataTable] Updating filters:', newFilters)

      const updates: any = { page: 1 }

      updates.search = newFilters.search || null
      updates.status = newFilters.status || null

      if (newFilters.role) {
        updates.role = Array.isArray(newFilters.role)
          ? newFilters.role.join(',')
          : newFilters.role
      } else {
        updates.role = null
      }

      setUrlState(updates)
    },
    [setUrlState]
  )

  const clearFilters = useCallback(() => {
    setUrlState({
      page: 1,
      search: null,
      status: null,
      role: null,
    })
  }, [setUrlState])

  const handleSort = useCallback(
    (key: string) => {
      const currentSortBy = urlState.sort_by
      const currentSortOrder = urlState.sort_order

      let newSortBy: string | null = key
      let newSortOrder: string | null = 'asc'

      if (currentSortBy === key) {
        if (currentSortOrder === 'asc') {
          newSortOrder = 'desc'
        } else if (currentSortOrder === 'desc') {
          newSortBy = null
          newSortOrder = null
        }
      }

      setUrlState({
        sort_by: newSortBy,
        sort_order: newSortOrder,
        page: 1,
      })
    },
    [urlState.sort_by, urlState.sort_order, setUrlState]
  )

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

  const setPage = useCallback(
    (newPage: number) => {
      setUrlState({ page: newPage })
    },
    [setUrlState]
  )

  const setPerPage = useCallback(
    (newPerPage: number) => {
      setUrlState({ per_page: newPerPage, page: 1 })
    },
    [setUrlState]
  )

  return {
    filters,
    updateFilter,
    updateFilters,
    clearFilters,
    sort,
    handleSort,
    page: urlState.page,
    setPage,
    perPage: urlState.per_page,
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
