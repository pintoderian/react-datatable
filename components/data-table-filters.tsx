'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Filter, FilterState, FilterConfig } from '@/lib/data-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card } from '@/components/ui/card';
import { X, Search } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface DataTableFiltersProps {
  filters: Filter[];
  filterConfig?: FilterConfig;
  currentFilters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onClear: () => void;
  isLoading: boolean;
}

export function DataTableFilters({
  filters,
  filterConfig,
  currentFilters,
  onFilterChange,
  onClear,
  isLoading,
}: DataTableFiltersProps) {
  const searchKey = filterConfig?.searchKey || 'search';
  const searchPlaceholder = filterConfig?.searchPlaceholder || 'Búsqueda...';

  const [localFilters, setLocalFilters] = useState<FilterState>(currentFilters);
  const [searchQuery, setSearchQuery] = useState(currentFilters[searchKey] || '');
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocalFilters(currentFilters);
    // Update search query when URL changes
    if (currentFilters[searchKey] !== searchQuery) {
      setSearchQuery(currentFilters[searchKey] || '');
    }
  }, [currentFilters, searchQuery, searchKey]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);

      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      searchTimeout.current = setTimeout(() => {
        const updated = { ...localFilters, [searchKey]: value || undefined };
        setLocalFilters(updated);
        onFilterChange(updated);
      }, 300); // debounce
    },
    [localFilters, onFilterChange, searchKey]
  );

  const handleFilterChange = (key: string, value: any) => {
    const updated = { ...localFilters, [key]: value };
    setLocalFilters(updated);
    console.log(
      '[v0] Filter changed:',
      key,
      '=',
      value,
      'Full filters:',
      updated
    );
    onFilterChange(updated);
  };

  const hasActiveFilters = Object.values(localFilters).some(
    (v) =>
      v !== null &&
      v !== undefined &&
      v !== '' &&
      (!Array.isArray(v) || v.length > 0)
  );

  return (
    <Card className="p-4">
      <div className="flex flex-col gap-3">
        {/* Search Bar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              disabled={isLoading}
              className="pl-10"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex items-center gap-2">
            {filters.map((filter) => (
              <FilterPopover
                key={filter.key}
                filter={filter}
                value={localFilters[filter.key]}
                onChange={(value) => handleFilterChange(filter.key, value)}
                isLoading={isLoading}
              />
            ))}

            {hasActiveFilters && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setLocalFilters({});
                  setSearchQuery('');
                  onClear();
                }}
                disabled={isLoading}
                className="gap-1"
              >
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

interface FilterPopoverProps {
  filter: Filter;
  value: any;
  onChange: (value: any) => void;
  isLoading: boolean;
}

function FilterPopover({
  filter,
  value,
  onChange,
  isLoading,
}: FilterPopoverProps) {
  const [open, setOpen] = React.useState(false);

  if (filter.type === 'text') {
    return null;
  }

  if (filter.type === 'select' || filter.type === 'multiselect') {
    const isMulti = filter.type === 'multiselect';
    const selectedValues = isMulti
      ? Array.isArray(value)
        ? value
        : []
      : value;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            disabled={isLoading}
            className="gap-2"
          >
            {filter.icon && <span className="shrink-0">{filter.icon}</span>}
            {filter.label}
            {selectedValues && selectedValues.length > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {isMulti ? selectedValues.length : ''}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-0" side="bottom" align="start">
          <div className="space-y-1 p-3">
            {filter.options?.map((option) => (
              <div
                key={option.value}
                className="flex items-center gap-2 space-y-0"
              >
                <Checkbox
                  id={`${filter.key}-${option.value}`}
                  checked={
                    isMulti
                      ? selectedValues.includes(option.value)
                      : value === option.value
                  }
                  onCheckedChange={(checked) => {
                    if (isMulti) {
                      const newValues = checked
                        ? [...selectedValues, option.value]
                        : selectedValues.filter((v) => v !== option.value);
                      onChange(newValues);
                    } else {
                      onChange(checked ? option.value : null);
                      setOpen(false);
                    }
                  }}
                />
                {option.icon && (
                  <span className="shrink-0 text-sm">{option.icon}</span>
                )}
                <label
                  htmlFor={`${filter.key}-${option.value}`}
                  className="flex-1 cursor-pointer text-sm"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  if (filter.type === 'date') {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button size="sm" variant="outline" disabled={isLoading}>
            {filter.icon && <span className="mr-2">{filter.icon}</span>}
            {filter.label}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-56">
          <Input
            type="date"
            value={value || ''}
            onChange={(e) => {
              onChange(e.target.value || null);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    );
  }

  return null;
}
