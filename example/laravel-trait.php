<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;

trait ReactPaginate
{
    /**
     * Aplica filtros, ordenamiento y paginación para tablas React/Next.js.
     * Si `per_page=all`, retorna todos los resultados sin paginar.
     * Si no se especifica, se pagina por 10 por defecto.
     *
     * @param  \Illuminate\Database\Eloquent\Builder  $query
     * @param  array  $searchableColumns  Columnas en las que se puede buscar
     * @param  array  $filterableColumns  Columnas que se pueden filtrar (key => type)
     *                                     Types: 'string', 'array', 'date', 'number'
     * @param  array  $sortableColumns    Columnas que se pueden ordenar
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator|\Illuminate\Support\Collection
     */
    public function scopeReactPaginate(
        $query,
        array $searchableColumns = [],
        array $filterableColumns = [],
        array $sortableColumns = []
    ) {
        // Apply search filter
        if (request()->filled('search') && !empty($searchableColumns)) {
            $searchTerm = request('search');
            $query->where(function ($q) use ($searchableColumns, $searchTerm) {
                foreach ($searchableColumns as $column) {
                    $q->orWhere($column, 'LIKE', "%{$searchTerm}%");
                }
            });
        }

        // Apply dynamic filters
        foreach ($filterableColumns as $column => $type) {
            if (request()->filled($column)) {
                $value = request($column);

                switch ($type) {
                    case 'array':
                        // Handle comma-separated values or arrays
                        $values = is_array($value) ? $value : explode(',', $value);
                        $query->whereIn($column, $values);
                        break;

                    case 'string':
                        $query->where($column, $value);
                        break;

                    case 'like':
                        $query->where($column, 'LIKE', "%{$value}%");
                        break;

                    case 'date':
                        $query->whereDate($column, $value);
                        break;

                    case 'number':
                    case 'integer':
                        $query->where($column, (int) $value);
                        break;

                    case 'boolean':
                        $query->where($column, filter_var($value, FILTER_VALIDATE_BOOLEAN));
                        break;

                    default:
                        $query->where($column, $value);
                        break;
                }
            }
        }

        // Apply sorting
        if (request()->filled('sort_by') && request()->filled('sort_order')) {
            $sortBy = request('sort_by');
            $sortOrder = strtolower(request('sort_order'));

            // Validate sort column and order
            if (
                (empty($sortableColumns) || in_array($sortBy, $sortableColumns)) &&
                in_array($sortOrder, ['asc', 'desc'])
            ) {
                $query->orderBy($sortBy, $sortOrder);
            }
        }

        // Apply pagination
        if (request()->filled('per_page')) {
            $perPage = request('per_page');

            // If per_page is 'all', return all results without pagination
            if ($perPage === 'all') {
                return $query->get();
            }

            return $query->paginate((int) $perPage);
        }

        // Default pagination
        return $query->paginate(10);
    }

    /**
     * Variante más flexible que permite configurar el searchKey dinámico.
     *
     * @param  \Illuminate\Database\Eloquent\Builder  $query
     * @param  array  $config  Configuración del datatable
     *                         - searchKey: string (default: 'search')
     *                         - searchableColumns: array
     *                         - filterableColumns: array
     *                         - sortableColumns: array
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator|\Illuminate\Support\Collection
     */
    public function scopeReactPaginateWithConfig($query, array $config = [])
    {
        $searchKey = $config['searchKey'] ?? 'search';
        $searchableColumns = $config['searchableColumns'] ?? [];
        $filterableColumns = $config['filterableColumns'] ?? [];
        $sortableColumns = $config['sortableColumns'] ?? [];

        // Apply search filter with dynamic search key
        if (request()->filled($searchKey) && !empty($searchableColumns)) {
            $searchTerm = request($searchKey);
            $query->where(function ($q) use ($searchableColumns, $searchTerm) {
                foreach ($searchableColumns as $column) {
                    $q->orWhere($column, 'LIKE', "%{$searchTerm}%");
                }
            });
        }

        // Apply dynamic filters
        foreach ($filterableColumns as $column => $type) {
            if (request()->filled($column)) {
                $value = request($column);

                switch ($type) {
                    case 'array':
                        $values = is_array($value) ? $value : explode(',', $value);
                        $query->whereIn($column, $values);
                        break;

                    case 'string':
                        $query->where($column, $value);
                        break;

                    case 'like':
                        $query->where($column, 'LIKE', "%{$value}%");
                        break;

                    case 'date':
                        $query->whereDate($column, $value);
                        break;

                    case 'number':
                    case 'integer':
                        $query->where($column, (int) $value);
                        break;

                    case 'boolean':
                        $query->where($column, filter_var($value, FILTER_VALIDATE_BOOLEAN));
                        break;

                    default:
                        $query->where($column, $value);
                        break;
                }
            }
        }

        // Apply sorting
        if (request()->filled('sort_by') && request()->filled('sort_order')) {
            $sortBy = request('sort_by');
            $sortOrder = strtolower(request('sort_order'));

            if (
                (empty($sortableColumns) || in_array($sortBy, $sortableColumns)) &&
                in_array($sortOrder, ['asc', 'desc'])
            ) {
                $query->orderBy($sortBy, $sortOrder);
            }
        }

        // Apply pagination
        if (request()->filled('per_page')) {
            $perPage = request('per_page');

            if ($perPage === 'all') {
                return $query->get();
            }

            return $query->paginate((int) $perPage);
        }

        return $query->paginate(10);
    }
}