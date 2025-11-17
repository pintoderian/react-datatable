'use client';

import React from 'react';
import { DataTableProps } from '@/components/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { DataTableHeader } from './data-table-header';
import { DataTableBody } from './data-table-body';
import { DataTableFilters } from './data-table-filters';
import { DataTablePagination } from './data-table-pagination';
import { Card } from '@/components/ui/card';

export function DataTable({
  fields,
  filters: filterDefinitions,
  isOnlyData = false,
  initialDataUrl,
  data,
  paginated = true,
  permissions = [],
  rowLevelPermissions,
  selectableRows = false,
  onSelectRows,
  bulkActions,
  rowActions,
  expandable = false,
  renderExpanded,
  density = 'normal',
  emptyState,
  onRowClick,
  isLoading: externalLoading,
  error: externalError,
}: DataTableProps) {
  const {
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
    tableData,
    paginationInfo,
    isLoading: queryLoading,
    error: queryError,
    getVisibleFields,
  } = useDataTable({
    initialDataUrl,
    isOnlyData,
    data,
    permissions,
    paginated,
  });

  const isLoading = externalLoading ?? queryLoading;
  const error = externalError ?? queryError;
  const visibleFields = getVisibleFields(fields);

  React.useEffect(() => {
    if (selectedRows.size > 0 && onSelectRows) {
      const selectedRowsData = Array.from(selectedRows).map(
        (idx) => tableData[Number(idx)]
      );
      onSelectRows(selectedRowsData);
    }
  }, [selectedRows, tableData, onSelectRows]);

  const densityClasses = {
    compact: 'py-2',
    normal: 'py-3',
    comfortable: 'py-4',
  };

  if (error) {
    return (
      <Card className="p-6">
        <div className="text-center text-destructive">
          <p>Error loading data: {error.message}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4">
      {filterDefinitions && filterDefinitions.length > 0 && (
        <DataTableFilters
          filters={filterDefinitions}
          currentFilters={filters}
          onFilterChange={updateFilters}
          onClear={clearFilters}
          isLoading={isLoading}
        />
      )}

      {selectableRows && selectedRows.size > 0 && bulkActions && (
        <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-3 dark:bg-blue-950">
          <span className="text-sm font-medium text-foreground">
            {selectedRows.size} row{selectedRows.size > 1 ? 's' : ''} selected
          </span>
          {bulkActions(
            Array.from(selectedRows).map((idx) => tableData[Number(idx)]),
            permissions
          )}
        </div>
      )}

      <Card className="overflow-hidden py-0">
        <div className="overflow-x-auto">
          <table className="w-full">
            <DataTableHeader
              fields={visibleFields}
              selectableRows={selectableRows}
              sortState={sort}
              onSort={handleSort}
              onSelectAll={handleSelectAll}
              allSelected={
                selectedRows.size === tableData.length && tableData.length > 0
              }
            />

            {isLoading ? (
              <tbody>
                {Array.from({ length: perPage }).map((_, idx) => (
                  <tr key={idx} className="border-t">
                    {selectableRows && (
                      <td className={`px-4 ${densityClasses[density]}`}>
                        <div className="h-4 w-4 bg-muted animate-pulse rounded" />
                      </td>
                    )}
                    {visibleFields.map((field) => (
                      <td
                        key={field.key}
                        className={`px-4 ${densityClasses[density]}`}
                      >
                        <div className="h-4 w-full bg-muted animate-pulse rounded" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ) : tableData.length === 0 ? (
              <tbody>
                <tr>
                  <td
                    colSpan={
                      selectableRows
                        ? visibleFields.length + 1
                        : visibleFields.length
                    }
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    {emptyState || <p>No data available</p>}
                  </td>
                </tr>
              </tbody>
            ) : (
              <DataTableBody
                fields={visibleFields}
                data={tableData}
                selectableRows={selectableRows}
                selectedRows={selectedRows}
                onSelectRow={handleSelectRow}
                rowActions={rowActions}
                permissions={permissions}
                rowLevelPermissions={rowLevelPermissions}
                expandable={expandable}
                renderExpanded={renderExpanded}
                density={density}
                onRowClick={onRowClick}
              />
            )}
          </table>
        </div>
      </Card>

      {paginated && (
        <DataTablePagination
          currentPage={paginationInfo.currentPage}
          lastPage={paginationInfo.lastPage}
          perPage={perPage}
          total={paginationInfo.total}
          onPageChange={setPage}
          onPerPageChange={setPerPage}
        />
      )}
    </div>
  );
}
