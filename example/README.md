# Laravel ReactPaginate Trait

Trait para Laravel que facilita la integración con el DataTable de React/Next.js. Soporta búsqueda, filtros dinámicos, ordenamiento y paginación.

## 📦 Instalación

1. Copia el archivo `laravel-trait.php` a `app/Traits/ReactPaginate.php`
2. Importa el trait en tu modelo

```php
use App\Traits\ReactPaginate;

class User extends Model
{
    use ReactPaginate;
}
```

## 🚀 Uso Básico

### Solo Paginación

```php
public function index()
{
    $users = User::reactPaginate();
    return response()->json($users);
}
```

### Con Búsqueda

```php
$users = User::reactPaginate(
    searchableColumns: ['name', 'email', 'phone_number']
);
```

**Request:** `GET /api/users?search=john&page=1&per_page=10`

### Con Filtros

```php
$users = User::reactPaginate(
    searchableColumns: ['name', 'email'],
    filterableColumns: [
        'status' => 'string',
        'role' => 'array',
    ]
);
```

**Request:** `GET /api/users?status=Active&role=Admin,Manager`

### Con Ordenamiento

```php
$users = User::reactPaginate(
    searchableColumns: ['name', 'email'],
    filterableColumns: [
        'status' => 'string',
        'role' => 'array',
    ],
    sortableColumns: ['name', 'email', 'created_at']
);
```

**Request:** `GET /api/users?sort_by=name&sort_order=asc`

## 📋 Tipos de Filtros

| Tipo | Descripción | Ejemplo URL | Query SQL |
|------|-------------|-------------|-----------|
| `string` | Coincidencia exacta | `?status=Active` | `WHERE status = 'Active'` |
| `array` | Múltiples valores | `?role=Admin,Manager` | `WHERE role IN ('Admin', 'Manager')` |
| `like` | Búsqueda parcial | `?name=john` | `WHERE name LIKE '%john%'` |
| `date` | Filtro por fecha | `?date=2024-01-15` | `WHERE DATE(date) = '2024-01-15'` |
| `number` | Número entero | `?age=25` | `WHERE age = 25` |
| `boolean` | Verdadero/Falso | `?active=true` | `WHERE active = 1` |

## 🔧 Método `reactPaginate()`

```php
User::reactPaginate(
    array $searchableColumns = [],
    array $filterableColumns = [],
    array $sortableColumns = []
)
```

### Parámetros

- **`searchableColumns`**: Array de columnas donde buscar con el parámetro `search`
- **`filterableColumns`**: Array asociativo `['columna' => 'tipo']`
- **`sortableColumns`**: Array de columnas permitidas para ordenar

## 🎯 Método `reactPaginateWithConfig()`

Para casos donde necesitas un `searchKey` personalizado (ej: `q` en lugar de `search`):

```php
User::reactPaginateWithConfig([
    'searchKey' => 'q',
    'searchableColumns' => ['name', 'email'],
    'filterableColumns' => [
        'status' => 'string',
        'role' => 'array',
    ],
    'sortableColumns' => ['name', 'created_at'],
])
```

**Request:** `GET /api/users?q=john&status=Active`

## 📊 Parámetros URL Soportados

| Parámetro | Descripción | Ejemplo |
|-----------|-------------|---------|
| `page` | Número de página | `?page=2` |
| `per_page` | Registros por página | `?per_page=25` |
| `per_page=all` | Todos los registros | `?per_page=all` |
| `search` | Búsqueda general | `?search=john` |
| `sort_by` | Campo a ordenar | `?sort_by=name` |
| `sort_order` | Dirección (asc/desc) | `?sort_order=desc` |
| Filtros personalizados | Según configuración | `?status=Active&role=Admin` |

## 💡 Ejemplos Completos

### Ejemplo 1: API de Usuarios

```php
public function index()
{
    $users = User::reactPaginate(
        searchableColumns: ['name', 'email', 'phone_number'],
        filterableColumns: [
            'status' => 'string',
            'role' => 'array',
            'registered_date' => 'date',
        ],
        sortableColumns: ['id', 'name', 'email', 'created_at']
    );

    return response()->json($users);
}
```

**Request completo:**
```
GET /api/users?page=2&per_page=25&search=john&status=Active&role=Admin,Manager&sort_by=created_at&sort_order=desc
```

### Ejemplo 2: Con Relaciones

```php
$users = User::with(['profile', 'posts'])
    ->reactPaginate(
        searchableColumns: ['name', 'email'],
        filterableColumns: ['status' => 'string'],
        sortableColumns: ['name', 'created_at']
    );
```

### Ejemplo 3: Con Condiciones Previas

```php
$users = User::where('created_at', '>=', now()->subDays(30))
    ->whereNotNull('email_verified_at')
    ->reactPaginate(
        searchableColumns: ['name', 'email'],
        filterableColumns: ['status' => 'string'],
        sortableColumns: ['created_at']
    );
```

## 📝 Respuesta JSON

### Con Paginación (`per_page` es un número)

```json
{
  "current_page": 1,
  "data": [
    { "id": 1, "name": "John Doe", "email": "john@example.com" },
    { "id": 2, "name": "Jane Doe", "email": "jane@example.com" }
  ],
  "first_page_url": "http://api.test/users?page=1",
  "from": 1,
  "last_page": 3,
  "last_page_url": "http://api.test/users?page=3",
  "next_page_url": "http://api.test/users?page=2",
  "path": "http://api.test/users",
  "per_page": 10,
  "prev_page_url": null,
  "to": 10,
  "total": 30
}
```

### Sin Paginación (`per_page=all`)

```json
[
  { "id": 1, "name": "John Doe", "email": "john@example.com" },
  { "id": 2, "name": "Jane Doe", "email": "jane@example.com" },
  { "id": 3, "name": "Bob Smith", "email": "bob@example.com" }
]
```

## 🔒 Seguridad

El trait incluye validaciones para:
- Solo permitir ordenamiento en columnas especificadas en `sortableColumns`
- Solo permitir direcciones `asc` o `desc`
- Validación de tipos de datos en filtros

## 🎨 Integración con DataTable React/Next.js

Este trait está diseñado para funcionar perfectamente con el componente DataTable de React/Next.js que usa `nuqs` para manejar los parámetros URL.

```tsx
<DataTable
  fields={fields}
  filters={filters}
  filterConfig={{
    searchKey: 'search',
    searchPlaceholder: 'Buscar usuarios...'
  }}
  initialDataUrl="/api/users"
  selectableRows={true}
  rowActions={rowActions}
/>
```

Los parámetros se sincronizan automáticamente con la URL y se envían a tu backend Laravel.

## 📚 Recursos Adicionales

- Ver `laravel-usage-example.php` para más ejemplos
- Compatible con Laravel 9, 10 y 11
- Requiere PHP 8.0+

## 🤝 Contribuir

Si encuentras algún bug o tienes sugerencias, siéntete libre de crear un issue o pull request.
