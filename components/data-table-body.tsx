'use client'

import React, { useState } from 'react'
import { Field } from '@/components/data-table'
import { Checkbox } from '@/components/ui/checkbox'
import { ChevronDown } from 'lucide-react'

interface DataTableBodyProps {
  fields: Field[]
  data: any[]
  selectableRows: boolean
  selectedRows: Set<string>
  onSelectRow: (rowId: string) => void
  rowActions?: (row: any, permissions?: string[]) => React.ReactNode
  permissions: string[]
  rowLevelPermissions?: (row: any, permissions: string[]) => string[]
  expandable: boolean
  renderExpanded?: (row: any) => React.ReactNode
  density: 'compact' | 'normal' | 'comfortable'
  onRowClick?: (row: any) => void
}

export function DataTableBody({
  fields,
  data,
  selectableRows,
  selectedRows,
  onSelectRow,
  rowActions,
  permissions,
  rowLevelPermissions,
  expandable,
  renderExpanded,
  density,
  onRowClick,
}: DataTableBodyProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())

  const densityClasses = {
    compact: 'py-2',
    normal: 'py-3',
    comfortable: 'py-4',
  }

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) {
        next.delete(idx)
      } else {
        next.add(idx)
      }
      return next
    })
  }

  return (
    <tbody>
      {data.map((row, idx) => {
        const rowPermissions = rowLevelPermissions ? rowLevelPermissions(row, permissions) : permissions
        const isSelected = selectedRows.has(String(idx))
        const isExpanded = expandedRows.has(idx)

        return (
          <React.Fragment key={idx}>
            <tr className="border-t hover:bg-muted/50 transition-colors">
              {selectableRows && (
                <td className={`px-4 ${densityClasses[density]}`}>
                  <Checkbox
                    checked={isSelected}
                    onChange={() => onSelectRow(String(idx))}
                    className="rounded"
                  />
                </td>
              )}
              {fields.map((field) => (
                <td
                  key={`${idx}-${field.key}`}
                  className={`px-4 ${densityClasses[density]} text-sm ${
                    field.cellClass ? field.cellClass(row) : ''
                  }`}
                  style={{
                    width: field.width,
                    minWidth: field.minWidth,
                    maxWidth: field.maxWidth,
                    textAlign: field.align || 'left',
                  }}
                  onClick={() => onRowClick?.(row)}
                >
                  {field.renderCell ? field.renderCell(row) : String(row[field.key] || '')}
                </td>
              ))}
              {(rowActions || expandable) && (
                <td className={`px-4 ${densityClasses[density]} text-right`}>
                  <div className="flex items-center justify-end gap-2">
                    {expandable && renderExpanded && (
                      <button
                        onClick={() => toggleRow(idx)}
                        className="p-1 hover:bg-muted rounded transition-colors"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    )}
                    {rowActions && rowActions(row, rowPermissions)}
                  </div>
                </td>
              )}
            </tr>
            {expandable && renderExpanded && isExpanded && (
              <tr className="border-t bg-muted/20">
                <td
                  colSpan={
                    selectableRows ? fields.length + (rowActions ? 2 : 1) : fields.length + (rowActions ? 1 : 0)
                  }
                  className="px-4 py-4"
                >
                  {renderExpanded(row)}
                </td>
              </tr>
            )}
          </React.Fragment>
        )
      })}
    </tbody>
  )
}
