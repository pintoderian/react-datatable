<?php

/**
 * EJEMPLO DE USO DEL TRAIT ReactPaginate
 *
 * Este archivo muestra cómo usar el trait ReactPaginate en tus modelos y controladores de Laravel
 */

// ==========================================
// 1. AGREGAR EL TRAIT AL MODELO
// ==========================================

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Traits\ReactPaginate;

class User extends Model
{
    use ReactPaginate;

    protected $fillable = [
        'name',
        'email',
        'phone_number',
        'registered_date',
        'last_login_date',
        'status',
        'role',
    ];
}

// ==========================================
// 2. EJEMPLO BÁSICO EN EL CONTROLADOR
// ==========================================

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Ejemplo básico - Solo paginación
     */
    public function indexBasic()
    {
        // Simplemente aplica paginación
        $users = User::reactPaginate();

        return response()->json($users);
    }

    /**
     * Ejemplo con búsqueda general
     */
    public function indexWithSearch()
    {
        $users = User::reactPaginate(
            searchableColumns: ['name', 'email', 'phone_number']
        );

        return response()->json($users);
    }

    /**
     * Ejemplo con filtros específicos
     */
    public function indexWithFilters()
    {
        $users = User::reactPaginate(
            searchableColumns: ['name', 'email'],
            filterableColumns: [
                'status' => 'string',      // Filtro exacto
                'role' => 'array',          // Puede recibir múltiples valores
            ]
        );

        return response()->json($users);
    }

    /**
     * Ejemplo con ordenamiento
     */
    public function indexWithSort()
    {
        $users = User::reactPaginate(
            searchableColumns: ['name', 'email'],
            filterableColumns: [
                'status' => 'string',
                'role' => 'array',
            ],
            sortableColumns: ['name', 'email', 'registered_date', 'last_login_date']
        );

        return response()->json($users);
    }

    /**
     * Ejemplo completo con todas las opciones
     */
    public function index()
    {
        $users = User::reactPaginate(
            searchableColumns: [
                'name',
                'email',
                'phone_number',
            ],
            filterableColumns: [
                'status' => 'string',           // Ej: ?status=Active
                'role' => 'array',              // Ej: ?role=Admin,Manager
                'registered_date' => 'date',    // Ej: ?registered_date=2024-01-15
            ],
            sortableColumns: [
                'id',
                'name',
                'email',
                'registered_date',
                'last_login_date',
            ]
        );

        return response()->json($users);
    }

    /**
     * Ejemplo con searchKey personalizado (ej: 'q' en lugar de 'search')
     */
    public function indexWithCustomSearchKey()
    {
        $users = User::reactPaginateWithConfig([
            'searchKey' => 'q',  // Ahora buscará por ?q=texto
            'searchableColumns' => ['name', 'email'],
            'filterableColumns' => [
                'status' => 'string',
                'role' => 'array',
            ],
            'sortableColumns' => ['name', 'email'],
        ]);

        return response()->json($users);
    }

    /**
     * Ejemplo con relaciones
     */
    public function indexWithRelations()
    {
        $users = User::with(['posts', 'profile'])
            ->reactPaginate(
                searchableColumns: ['name', 'email'],
                filterableColumns: [
                    'status' => 'string',
                    'role' => 'array',
                ],
                sortableColumns: ['name', 'created_at']
            );

        return response()->json($users);
    }

    /**
     * Ejemplo con condiciones adicionales
     */
    public function indexWithConditions()
    {
        $users = User::where('created_at', '>=', now()->subDays(30))
            ->whereNotNull('email_verified_at')
            ->reactPaginate(
                searchableColumns: ['name', 'email'],
                filterableColumns: [
                    'status' => 'string',
                    'role' => 'array',
                ],
                sortableColumns: ['created_at', 'name']
            );

        return response()->json($users);
    }
}

// ==========================================
// 3. EJEMPLOS DE REQUESTS DESDE EL FRONTEND
// ==========================================

/**
 * URL Examples:
 *
 * Paginación básica:
 * GET /api/users?page=1&per_page=10
 *
 * Con búsqueda:
 * GET /api/users?page=1&per_page=10&search=john
 *
 * Con filtros:
 * GET /api/users?page=1&per_page=10&status=Active&role=Admin,Manager
 *
 * Con ordenamiento:
 * GET /api/users?page=1&per_page=10&sort_by=name&sort_order=asc
 *
 * Todo combinado:
 * GET /api/users?page=2&per_page=25&search=john&status=Active&role=Admin,Manager&sort_by=created_at&sort_order=desc
 *
 * Sin paginación (todos los resultados):
 * GET /api/users?per_page=all
 */

// ==========================================
// 4. TIPOS DE FILTROS DISPONIBLES
// ==========================================

/**
 * Tipos de filtros soportados:
 *
 * - 'string'   => WHERE column = value
 * - 'array'    => WHERE column IN (value1, value2, ...)
 * - 'like'     => WHERE column LIKE %value%
 * - 'date'     => WHERE DATE(column) = value
 * - 'number'   => WHERE column = (int) value
 * - 'integer'  => WHERE column = (int) value
 * - 'boolean'  => WHERE column = true/false
 */

// Ejemplo de uso de diferentes tipos:
class ProductController extends Controller
{
    public function index()
    {
        $products = Product::reactPaginate(
            searchableColumns: ['name', 'description'],
            filterableColumns: [
                'category_id' => 'integer',      // Filtro numérico exacto
                'status' => 'string',             // Filtro de texto exacto
                'tags' => 'array',                // Múltiples valores
                'name' => 'like',                 // Búsqueda parcial
                'created_at' => 'date',           // Filtro por fecha
                'is_featured' => 'boolean',       // Filtro booleano
                'price' => 'number',              // Filtro numérico
            ],
            sortableColumns: ['name', 'price', 'created_at']
        );

        return response()->json($products);
    }
}

// ==========================================
// 5. RESPUESTA JSON ESPERADA
// ==========================================

/**
 * Cuando se usa paginación normal (per_page != 'all'):
 * {
 *   "current_page": 1,
 *   "data": [
 *     { "id": 1, "name": "John Doe", ... },
 *     { "id": 2, "name": "Jane Doe", ... }
 *   ],
 *   "first_page_url": "http://example.com/api/users?page=1",
 *   "from": 1,
 *   "last_page": 3,
 *   "last_page_url": "http://example.com/api/users?page=3",
 *   "links": [...],
 *   "next_page_url": "http://example.com/api/users?page=2",
 *   "path": "http://example.com/api/users",
 *   "per_page": 10,
 *   "prev_page_url": null,
 *   "to": 10,
 *   "total": 30
 * }
 *
 * Cuando se usa per_page=all:
 * [
 *   { "id": 1, "name": "John Doe", ... },
 *   { "id": 2, "name": "Jane Doe", ... },
 *   ...
 * ]
 */
