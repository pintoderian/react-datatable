'use client';

import { useState, useCallback, useMemo } from 'react';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { useQuery } from '@tanstack/react-query';
import { FilterState, SortState, FilterConfig } from '@/lib/data-table';

interface UseDataTableOptions {
  initialDataUrl?: string;
  isOnlyData?: boolean;
  data?: any[];
  permissions?: string[];
  paginated?: boolean;
  cacheKey?: string;
  syncUrl?: boolean;
  filterConfig?: FilterConfig;
}

interface ApiResponse {
  data: any[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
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
    filterConfig,
  } = options;

  const searchKey = filterConfig?.searchKey || 'search';

  // nuqs query states for URL persistence
  const [urlState, setUrlState] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      per_page: parseAsInteger.withDefault(10),
      sort_by: parseAsString,
      sort_order: parseAsString,
      [searchKey]: parseAsString,
      status: parseAsString,
      role: parseAsString,
    },
    {
      history: 'replace',
      shallow: true,
    }
  );

  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [apiPaginationInfo, setApiPaginationInfo] = useState<{
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  } | null>(null);

  // Build filters from URL state
  const filters = useMemo<FilterState>(() => {
    const filterObj: FilterState = {};

    const searchValue = urlState[searchKey];
    if (searchValue) filterObj[searchKey] = searchValue;
    if (urlState.status) filterObj.status = urlState.status;
    if (urlState.role) {
      // Handle multiple roles separated by comma
      filterObj.role = urlState.role.includes(',')
        ? urlState.role.split(',')
        : urlState.role;
    }

    return filterObj;
  }, [urlState, searchKey]);

  // Build sort from URL state
  const sort = useMemo<SortState>(() => {
    if (urlState.sort_by && urlState.sort_order) {
      return {
        key: urlState.sort_by,
        direction: urlState.sort_order as 'asc' | 'desc',
      };
    }
    return { key: null, direction: null };
  }, [urlState.sort_by, urlState.sort_order]);

  // Build query key for react-query caching
  const queryKey = useMemo(() => {
    const params: Record<string, any> = {
      page: urlState.page,
      per_page: urlState.per_page,
    };

    const searchValue = urlState[searchKey];
    if (searchValue) params[searchKey] = searchValue;
    if (urlState.status) params.status = urlState.status;
    if (urlState.role) params.role = urlState.role;
    if (urlState.sort_by) params.sort_by = urlState.sort_by;
    if (urlState.sort_order) params.sort_order = urlState.sort_order;

    return [cacheKey, params];
  }, [
    cacheKey,
    urlState.page,
    urlState.per_page,
    urlState[searchKey],
    urlState.status,
    urlState.role,
    urlState.sort_by,
    urlState.sort_order,
    searchKey,
  ]);

  // Fetch function for react-query
  const fetchTableData = async (): Promise<ApiResponse> => {
    if (!initialDataUrl) {
      throw new Error('No initialDataUrl provided');
    }

    const params = new URLSearchParams();
    params.append('page', urlState.page.toString());
    params.append('per_page', urlState.per_page.toString());

    // Add filters
    const searchValue = urlState[searchKey];
    if (searchValue) {
      params.append(searchKey, searchValue.toString());
    }
    if (urlState.status) {
      params.append('status', urlState.status);
    }
    if (urlState.role) {
      params.append('role', urlState.role);
    }

    // Add sorting
    if (urlState.sort_by && urlState.sort_order) {
      params.append('sort_by', urlState.sort_by);
      params.append('sort_order', urlState.sort_order);
    }

    const url = `${initialDataUrl}?${params.toString()}`;
    console.log('[DataTable] Fetching from:', url);

    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch data');

    return response.json();
  };

  // Use react-query for API data fetching
  const { data: apiResponse, isLoading, error } = useQuery({
    queryKey,
    queryFn: fetchTableData,
    enabled: !isOnlyData && !!initialDataUrl && syncUrl,
    staleTime: 0, // Always refetch on mount
  });

  // Extract data and pagination info from API response
  const apiData = useMemo(() => {
    if (!apiResponse) return [];

    // Update pagination info when we get new data
    if (
      apiResponse.current_page &&
      apiResponse.last_page &&
      apiResponse.total !== undefined
    ) {
      setApiPaginationInfo({
        current_page: apiResponse.current_page,
        last_page: apiResponse.last_page,
        per_page: apiResponse.per_page || urlState.per_page,
        total: apiResponse.total,
      });
    }

    return apiResponse.data || [];
  }, [apiResponse, urlState.per_page]);

  const sourceData = isOnlyData ? initialData : apiData;

  const tableData = useMemo(() => {
    if (!isOnlyData) {
      return sourceData;
    }

    let result = [...sourceData];

    if (filters[searchKey]) {
      const query = filters[searchKey].toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some(
          (val) => val && String(val).toLowerCase().includes(query)
        )
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (key === searchKey || !value) return;

      if (Array.isArray(value) && value.length > 0) {
        result = result.filter((row) => {
          const rowValue = String(row[key]);
          return value.map((v) => String(v)).includes(rowValue);
        });
      } else if (value && !Array.isArray(value)) {
        result = result.filter((row) => String(row[key]) === String(value));
      }
    });

    if (sort.key && sort.direction && isOnlyData) {
      result.sort((a, b) => {
        const aVal = a[sort.key!];
        const bVal = b[sort.key!];

        if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [sourceData, filters, sort, isOnlyData, searchKey]);

  const paginationInfo = useMemo(() => {
    // For API mode, use the pagination info from API response
    if (!isOnlyData && initialDataUrl && apiPaginationInfo) {
      return {
        currentPage: apiPaginationInfo.current_page,
        lastPage: apiPaginationInfo.last_page,
        perPage: apiPaginationInfo.per_page,
        total: apiPaginationInfo.total,
      };
    }

    // For local mode with no pagination
    if (!paginated) {
      return {
        currentPage: 1,
        lastPage: 1,
        perPage: tableData.length,
        total: tableData.length,
      };
    }

    // For local mode with pagination
    const total = tableData.length;
    const lastPage = Math.ceil(total / urlState.per_page) || 1;

    return {
      currentPage: Math.min(urlState.page, lastPage),
      lastPage,
      perPage: urlState.per_page,
      total,
    };
  }, [
    tableData.length,
    urlState.page,
    urlState.per_page,
    paginated,
    isOnlyData,
    initialDataUrl,
    apiPaginationInfo,
  ]);

  const paginatedData = useMemo(() => {
    if (!isOnlyData && initialDataUrl) {
      return tableData;
    }

    if (!paginated) return tableData;

    const start = (paginationInfo.currentPage - 1) * urlState.per_page;
    const end = start + urlState.per_page;
    return tableData.slice(start, end);
  }, [
    tableData,
    paginationInfo.currentPage,
    urlState.per_page,
    paginated,
    isOnlyData,
    initialDataUrl,
  ]);

  const updateFilter = useCallback(
    (key: string, value: any) => {
      const updates: any = { page: 1 };

      if (key === searchKey) {
        updates[searchKey] = value || null;
      } else if (key === 'status') {
        updates.status = value || null;
      } else if (key === 'role') {
        updates.role = Array.isArray(value) ? value.join(',') : value || null;
      }

      setUrlState(updates);
    },
    [setUrlState, searchKey]
  );

  const updateFilters = useCallback(
    (newFilters: FilterState) => {
      console.log('[DataTable] Updating filters:', newFilters);

      const updates: any = { page: 1 };

      updates[searchKey] = newFilters[searchKey] || null;
      updates.status = newFilters.status || null;

      if (newFilters.role) {
        updates.role = Array.isArray(newFilters.role)
          ? newFilters.role.join(',')
          : newFilters.role;
      } else {
        updates.role = null;
      }

      setUrlState(updates);
    },
    [setUrlState, searchKey]
  );

  const clearFilters = useCallback(() => {
    setUrlState({
      page: 1,
      [searchKey]: null,
      status: null,
      role: null,
    });
  }, [setUrlState, searchKey]);

  const handleSort = useCallback(
    (key: string) => {
      const currentSortBy = urlState.sort_by;
      const currentSortOrder = urlState.sort_order;

      let newSortBy: string | null = key;
      let newSortOrder: string | null = 'asc';

      if (currentSortBy === key) {
        if (currentSortOrder === 'asc') {
          newSortOrder = 'desc';
        } else if (currentSortOrder === 'desc') {
          newSortBy = null;
          newSortOrder = null;
        }
      }

      setUrlState({
        sort_by: newSortBy,
        sort_order: newSortOrder,
        page: 1,
      });
    },
    [urlState.sort_by, urlState.sort_order, setUrlState]
  );

  const handleSelectRow = useCallback((rowId: string) => {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) {
        next.delete(rowId);
      } else {
        next.add(rowId);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        const allIds = new Set(paginatedData.map((_, idx) => String(idx)));
        setSelectedRows(allIds);
      } else {
        setSelectedRows(new Set());
      }
    },
    [paginatedData]
  );

  const getVisibleFields = useCallback(
    (fields: any[]) => {
      return fields.filter((field) => {
        if (!field.permission) return true;
        return permissions.includes(field.permission);
      });
    },
    [permissions]
  );

  const setPage = useCallback(
    (newPage: number) => {
      setUrlState({ page: newPage });
    },
    [setUrlState]
  );

  const setPerPage = useCallback(
    (newPerPage: number) => {
      setUrlState({ per_page: newPerPage, page: 1 });
    },
    [setUrlState]
  );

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
  };
}
