'use client';

import React, { useState } from 'react';
import { Field } from '@/lib/data-table';
import { Checkbox } from '@/components/ui/checkbox';
import { ChevronDown } from 'lucide-react';
import { TableBody, TableRow, TableCell } from '@/components/ui/table';

interface DataTableBodyProps {
  fields: Field[];
  data: any[];
  selectableRows: boolean;
  selectedRows: Set<string>;
  onSelectRow: (rowId: string) => void;
  rowActions?: (row: any, permissions?: string[]) => React.ReactNode;
  permissions: string[];
  rowLevelPermissions?: (row: any, permissions: string[]) => string[];
  expandable: boolean;
  renderExpanded?: (row: any) => React.ReactNode;
  density: 'compact' | 'normal' | 'comfortable';
  onRowClick?: (row: any) => void;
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
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const densityClasses = {
    compact: 'py-2',
    normal: 'py-3',
    comfortable: 'py-4',
  };

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <TableBody>
      {data.map((row, idx) => {
        const rowPermissions = rowLevelPermissions
          ? rowLevelPermissions(row, permissions)
          : permissions;
        const isSelected = selectedRows.has(String(idx));
        const isExpanded = expandedRows.has(idx);

        return (
          <React.Fragment key={idx}>
            <TableRow>
              {selectableRows && (
                <TableCell className={densityClasses[density]}>
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => onSelectRow(String(idx))}
                    className="rounded"
                  />
                </TableCell>
              )}
              {fields.map((field) => (
                <TableCell
                  key={`${idx}-${field.key}`}
                  className={`${densityClasses[density]} text-sm ${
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
                  {field.renderCell
                    ? field.renderCell(row)
                    : String(row[field.key] || '')}
                </TableCell>
              ))}
              {(rowActions || expandable) && (
                <TableCell className={`${densityClasses[density]} text-right`}>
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
                </TableCell>
              )}
            </TableRow>
            {expandable && renderExpanded && isExpanded && (
              <TableRow className="bg-muted/20">
                <TableCell
                  colSpan={
                    selectableRows
                      ? fields.length + (rowActions ? 2 : 1)
                      : fields.length + (rowActions ? 1 : 0)
                  }
                  className="py-4"
                >
                  {renderExpanded(row)}
                </TableCell>
              </TableRow>
            )}
          </React.Fragment>
        );
      })}
    </TableBody>
  );
}
