import { Field, SortState } from '@/lib/data-table';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { TableHeader, TableHead, TableRow } from '@/components/ui/table';

interface DataTableHeaderProps {
  fields: Field[];
  selectableRows: boolean;
  sortState: SortState;
  onSort: (key: string) => void;
  onSelectAll: (checked: boolean) => void;
  allSelected: boolean;
}

export function DataTableHeader({
  fields,
  selectableRows,
  sortState,
  onSort,
  onSelectAll,
  allSelected,
}: DataTableHeaderProps) {
  return (
    <TableHeader>
      <TableRow>
        {selectableRows && (
          <TableHead className="w-12">
            <Checkbox
              checked={allSelected}
              onCheckedChange={(checked) => onSelectAll(!!checked)}
              className="rounded"
            />
          </TableHead>
        )}
        {fields.map((field) => (
          <TableHead
            key={field.key}
            className={field.headerClass || ''}
            style={{
              width: field.width,
              minWidth: field.minWidth,
              maxWidth: field.maxWidth,
              textAlign: field.align || 'left',
            }}
          >
            {field.sortable ? (
              <button
                onClick={() => onSort(field.key)}
                className="inline-flex items-center gap-2 hover:text-primary transition-colors group"
              >
                {field.icon && <span className="shrink-0">{field.icon}</span>}
                {field.label}
                {sortState.key === field.key &&
                  sortState.direction === 'asc' && (
                    <ChevronUp className="h-4 w-4" />
                  )}
                {sortState.key === field.key &&
                  sortState.direction === 'desc' && (
                    <ChevronDown className="h-4 w-4" />
                  )}
                {sortState.key !== field.key && (
                  <ChevronsUpDown className="h-4 w-4 opacity-40 group-hover:opacity-100 transition-opacity" />
                )}
              </button>
            ) : (
              <span className="inline-flex items-center gap-2">
                {field.icon && <span className="shrink-0">{field.icon}</span>}
                {field.label}
              </span>
            )}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}
