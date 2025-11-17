export interface Field {
  key: string;
  label: string;
  sortable?: boolean;
  width?: number | string;
  minWidth?: number | string;
  maxWidth?: number | string;
  align?: 'left' | 'center' | 'right';
  headerClass?: string;
  cellClass?: (row: any) => string;
  permission?: string;
  renderCell?: (row: any) => React.ReactNode;
  icon?: React.ReactNode; // Added icon support to field headers
}

export interface FilterOption {
  label: string;
  value: any;
  icon?: React.ReactNode; // Added icon support
}

export interface Filter {
  key: string;
  label: string;
  type: 'text' | 'select' | 'multiselect' | 'date';
  options?: FilterOption[];
  placeholder?: string;
  icon?: React.ReactNode; // Added icon support to filter buttons
}

export interface PaginationData {
  current_page: number;
  data: any[];
  last_page: number;
  per_page: number;
  total: number;
}

export interface FilterConfig {
  searchKey?: string; // Key used for search in URL params (default: 'search')
  searchPlaceholder?: string; // Placeholder for search input (default: 'Búsqueda...')
}

export interface DataTableProps {
  fields: Field[];
  filters?: Filter[];
  filterConfig?: FilterConfig;
  isOnlyData?: boolean;
  initialDataUrl?: string;
  data?: any[];
  paginated?: boolean;
  permissions?: string[];
  rowLevelPermissions?: (row: any, permissions: string[]) => string[];
  selectableRows?: boolean;
  onSelectRows?: (rows: any[]) => void;
  bulkActions?: (
    selectedRows: any[],
    permissions?: string[]
  ) => React.ReactNode;
  rowActions?: (row: any, permissions?: string[]) => React.ReactNode;
  expandable?: boolean;
  renderExpanded?: (row: any) => React.ReactNode;
  density?: 'compact' | 'normal' | 'comfortable';
  emptyState?: React.ReactNode;
  onRowClick?: (row: any) => void;
  isLoading?: boolean;
  error?: Error | null;
  cacheKey?: string; // Added cacheKey for React Query support
}

export interface FilterState {
  [key: string]: any;
}

export interface SortState {
  key: string | null;
  direction: 'asc' | 'desc' | null;
}
