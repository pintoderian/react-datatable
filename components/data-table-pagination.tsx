import React from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

interface DataTablePaginationProps {
  currentPage: number
  lastPage: number
  perPage: number
  total: number
  onPageChange: (page: number) => void
  onPerPageChange: (perPage: number) => void
}

export function DataTablePagination({
  currentPage,
  lastPage,
  perPage,
  total,
  onPageChange,
  onPerPageChange,
}: DataTablePaginationProps) {
  // Generate page numbers to display
  const pageNumbers = generatePageNumbers(currentPage, lastPage)

  return (
    <div className="flex items-center justify-between rounded-lg border bg-card p-4">
      <div className="text-sm text-muted-foreground">
        <span className="font-medium">{total}</span> total results
      </div>

      <div className="flex items-center gap-6">
        {/* Rows per page */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page:</span>
          <Select value={String(perPage)} onValueChange={(v) => onPerPageChange(Number(v))}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 25, 50, 100].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Page numbers and navigation */}
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            title="First page"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {pageNumbers.map((pageNum, idx) =>
            pageNum === '...' ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-muted-foreground">
                ...
              </span>
            ) : (
              <Button
                key={pageNum}
                size="sm"
                variant={currentPage === pageNum ? 'default' : 'outline'}
                onClick={() => onPageChange(pageNum as number)}
                className="min-w-9"
              >
                {pageNum}
              </Button>
            )
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === lastPage}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => onPageChange(lastPage)}
            disabled={currentPage === lastPage}
            title="Last page"
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Page info */}
        <div className="text-sm text-muted-foreground">
          Page <span className="font-medium">{currentPage}</span> of{' '}
          <span className="font-medium">{lastPage}</span>
        </div>
      </div>
    </div>
  )
}

function generatePageNumbers(current: number, total: number): (number | string)[] {
  const pages: (number | string)[] = []
  const delta = 2

  for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
    pages.push(i)
  }

  if (current - delta > 2) {
    pages.unshift('...')
  }
  pages.unshift(1)

  if (current + delta < total - 1) {
    pages.push('...')
  }
  if (total > 1) {
    pages.push(total)
  }

  return pages
}
