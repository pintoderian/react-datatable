import React from 'react'
import { Field, SortState } from '@/components/data-table'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'

interface DataTableHeaderProps {
  fields: Field[]
  selectableRows: boolean
  sortState: SortState
  onSort: (key: string) => void
  onSelectAll: (checked: boolean) => void
  allSelected: boolean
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
    <thead className="border-b bg-muted">
      <tr>
        {selectableRows && (
          <th className="px-4 py-3 text-left">
            <Checkbox
              checked={allSelected}
              onChange={(checked) => onSelectAll(checked)}
              className="rounded"
            />
          </th>
        )}
        {fields.map((field) => (
          <th
            key={field.key}
            className={`px-4 py-3 text-left font-semibold text-foreground text-sm ${
              field.headerClass || ''
            }`}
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
                className="inline-flex items-center gap-2 hover:text-primary transition-colors"
              >
                {field.icon && <span className="flex-shrink-0">{field.icon}</span>}
                {field.label}
                {sortState.key === field.key && sortState.direction === 'asc' && (
                  <ChevronUp className="h-4 w-4" />
                )}
                {sortState.key === field.key && sortState.direction === 'desc' && (
                  <ChevronDown className="h-4 w-4" />
                )}
                {sortState.key !== field.key && (
                  <div className="h-4 w-4" />
                )}
              </button>
            ) : (
              <span className="inline-flex items-center gap-2">
                {field.icon && <span className="flex-shrink-0">{field.icon}</span>}
                {field.label}
              </span>
            )}
          </th>
        ))}
      </tr>
    </thead>
  )
}
