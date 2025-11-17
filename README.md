# React DataTable para Laravel

Un componente DataTable avanzado para Next.js/React diseñado específicamente para integrarse perfectamente con Laravel. Incluye búsqueda, filtros dinámicos, ordenamiento, paginación y persistencia de estado en la URL.

![Next.js](https://img.shields.io/badge/Next.js-16.0-black)
![React](https://img.shields.io/badge/React-19.2-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Laravel](https://img.shields.io/badge/Laravel-Compatible-red)
![shadcn/ui](https://img.shields.io/badge/shadcn/ui-Latest-black)

## ✨ Características

- 🔍 **Búsqueda global** con debounce configurable
- 🎯 **Filtros dinámicos** (string, multiselect, date)
- 🔄 **Ordenamiento** en columnas con indicadores visuales
- 📄 **Paginación** con componentes shadcn/ui
- 🔗 **Persistencia URL** con `nuqs` - mantiene filtros al recargar
- 💾 **React Query** - Caché inteligente y gestión de estado
- 🎨 **shadcn/ui** - Componentes modernos y accesibles
- ⚡ **TypeScript** - Type-safe en todos los componentes
- 🌐 **Integración Laravel** - Diseñado para APIs Laravel
- 📱 **Responsive** - Funciona en todos los dispositivos

## 🚀 Instalación Rápida

### Prerrequisitos

- Next.js 14+ (App Router)
- React 18+
- TypeScript 5+

### 1. Instalar Dependencias

```bash
pnpm add nuqs @tanstack/react-query
pnpm add -D @types/node @types/react
```

### 2. Instalar shadcn/ui Components

```bash
npx shadcn@latest init
npx shadcn@latest add table
npx shadcn@latest add pagination
npx shadcn@latest add card
npx shadcn@latest add button
npx shadcn@latest add select
npx shadcn@latest add input
npx shadcn@latest add checkbox
npx shadcn@latest add popover
```

### 3. Copiar Archivos del Proyecto

Copia los siguientes archivos a tu proyecto:

```
components/
├── data-table.tsx
├── data-table-body.tsx
├── data-table-header.tsx
├── data-table-pagination.tsx
└── data-table-filters.tsx

hooks/
└── use-data-table.ts

lib/
└── data-table.ts
```

### 4. Configurar Provider

En tu `app/layout.tsx`:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NuqsAdapter } from 'nuqs/adapters/next/app';

const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <QueryClientProvider client={queryClient}>
          <NuqsAdapter>{children}</NuqsAdapter>
        </QueryClientProvider>
      </body>
    </html>
  );
}
```

## 📖 Uso Básico

### Ejemplo Completo

```tsx
'use client';

import { DataTable } from '@/components/data-table';
import { Field, Filter } from '@/lib/data-table';

const fields: Field[] = [
  {
    key: 'name',
    label: 'Nombre',
    sortable: true,
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
  },
  {
    key: 'status',
    label: 'Estado',
    sortable: true,
    renderCell: (row) => (
      <Badge className={statusColors[row.status]}>
        {row.status}
      </Badge>
    ),
  },
];

const filters: Filter[] = [
  {
    key: 'status',
    label: 'Estado',
    type: 'multiselect',
    options: [
      { label: 'Activo', value: 'Active' },
      { label: 'Suspendido', value: 'Suspended' },
      { label: 'Invitado', value: 'Invited' },
    ],
  },
  {
    key: 'role',
    label: 'Rol',
    type: 'multiselect',
    options: [
      { label: 'Admin', value: 'Admin' },
      { label: 'Manager', value: 'Manager' },
      { label: 'Usuario', value: 'User' },
    ],
  },
];

export default function UsersPage() {
  return (
    <DataTable
      fields={fields}
      filters={filters}
      filterConfig={{
        searchKey: 'search',
        searchPlaceholder: 'Buscar usuarios...',
      }}
      initialDataUrl="/api/users"
      selectableRows={true}
      paginated={true}
      density="normal"
    />
  );
}
```

## 🔧 Configuración

### Props del DataTable

| Prop | Tipo | Descripción |
|------|------|-------------|
| `fields` | `Field[]` | Columnas de la tabla |
| `filters` | `Filter[]` | Filtros disponibles |
| `filterConfig` | `FilterConfig` | Configuración de búsqueda |
| `initialDataUrl` | `string` | URL de la API Laravel |
| `data` | `any[]` | Datos estáticos (modo local) |
| `isOnlyData` | `boolean` | Modo local (no API) |
| `selectableRows` | `boolean` | Habilitar selección de filas |
| `paginated` | `boolean` | Habilitar paginación |
| `density` | `'compact' \| 'normal' \| 'comfortable'` | Densidad de filas |
| `rowActions` | `(row) => ReactNode` | Acciones por fila |
| `bulkActions` | `(rows) => ReactNode` | Acciones masivas |

### Configuración de Campos (Field)

```typescript
interface Field {
  key: string;                           // Clave del campo
  label: string;                         // Etiqueta mostrada
  sortable?: boolean;                    // Habilitar ordenamiento
  width?: string | number;               // Ancho de columna
  align?: 'left' | 'center' | 'right';  // Alineación
  renderCell?: (row: any) => ReactNode; // Renderizado personalizado
  icon?: ReactNode;                      // Icono en header
}
```

### Configuración de Filtros (Filter)

```typescript
interface Filter {
  key: string;                  // Clave del filtro
  label: string;                // Etiqueta mostrada
  type: 'text' | 'select' | 'multiselect' | 'date';
  options?: FilterOption[];     // Opciones para select/multiselect
  icon?: ReactNode;            // Icono del filtro
}
```

### FilterConfig

```typescript
interface FilterConfig {
  searchKey?: string;           // Key para búsqueda (default: 'search')
  searchPlaceholder?: string;   // Placeholder del input (default: 'Búsqueda...')
}
```

## 🌐 Integración con Laravel

### Backend: Trait ReactPaginate

1. Copia el trait de `example/laravel-trait.php` a `app/Traits/ReactPaginate.php`

2. Úsalo en tu modelo:

```php
use App\Traits\ReactPaginate;

class User extends Model
{
    use ReactPaginate;
}
```

3. En tu controlador:

```php
public function index()
{
    return User::reactPaginate(
        searchableColumns: ['name', 'email', 'phone_number'],
        filterableColumns: [
            'status' => 'string',
            'role' => 'array',
        ],
        sortableColumns: ['name', 'email', 'created_at']
    );
}
```

### Frontend: DataTable

```tsx
<DataTable
  fields={fields}
  filters={filters}
  initialDataUrl="/api/users"  // Tu endpoint Laravel
  // ... otras props
/>
```

### Flujo de Datos

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  DataTable  │ ──────> │  React Query │ ──────> │ Laravel API │
│  (Frontend) │  HTTP   │   + nuqs     │  GET    │  (Backend)  │
└─────────────┘         └──────────────┘         └─────────────┘
      │                        │                         │
      │                        │                         │
      ▼                        ▼                         ▼
  URL Params            Cache + State          ReactPaginate Trait
?page=1                                        Filters + Sort + Page
&search=john
&status=Active
&sort_by=name
```

## 🎯 Ejemplos de Uso

### 1. Tabla Simple con API

```tsx
<DataTable
  fields={fields}
  initialDataUrl="/api/users"
/>
```

### 2. Con Búsqueda y Filtros

```tsx
<DataTable
  fields={fields}
  filters={[
    { key: 'status', label: 'Estado', type: 'select', options: [...] },
    { key: 'role', label: 'Rol', type: 'multiselect', options: [...] },
  ]}
  filterConfig={{
    searchPlaceholder: 'Buscar usuarios...',
  }}
  initialDataUrl="/api/users"
/>
```

### 3. Con Acciones de Fila

```tsx
const rowActions = (row: any) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button size="sm" variant="ghost">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onClick={() => editUser(row)}>
        Editar
      </DropdownMenuItem>
      <DropdownMenuItem onClick={() => deleteUser(row)}>
        Eliminar
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

<DataTable
  fields={fields}
  initialDataUrl="/api/users"
  rowActions={rowActions}
/>
```

### 4. Con Selección Masiva

```tsx
const bulkActions = (selectedRows: any[]) => (
  <>
    <Button onClick={() => exportUsers(selectedRows)}>
      Exportar {selectedRows.length}
    </Button>
    <Button onClick={() => deleteUsers(selectedRows)}>
      Eliminar {selectedRows.length}
    </Button>
  </>
);

<DataTable
  fields={fields}
  initialDataUrl="/api/users"
  selectableRows={true}
  bulkActions={bulkActions}
/>
```

### 5. Modo Local (sin API)

```tsx
const users = [
  { id: 1, name: 'Juan', email: 'juan@example.com' },
  { id: 2, name: 'María', email: 'maria@example.com' },
];

<DataTable
  fields={fields}
  data={users}
  isOnlyData={true}
  filters={filters}
/>
```

## 📊 Parámetros URL (nuqs)

El DataTable sincroniza automáticamente estos parámetros con la URL:

| Parámetro | Descripción | Ejemplo |
|-----------|-------------|---------|
| `page` | Página actual | `?page=2` |
| `per_page` | Registros por página | `?per_page=25` |
| `search` | Búsqueda global | `?search=john` |
| `sort_by` | Campo a ordenar | `?sort_by=name` |
| `sort_order` | Dirección (asc/desc) | `?sort_order=desc` |
| Filtros personalizados | Según configuración | `?status=Active&role=Admin,Manager` |

**Ejemplo de URL completa:**
```
/users?page=2&per_page=25&search=john&status=Active&role=Admin,Manager&sort_by=created_at&sort_order=desc
```

## 🎨 Personalización

### Cambiar Densidad de Filas

```tsx
<DataTable
  fields={fields}
  density="compact"  // 'compact' | 'normal' | 'comfortable'
  initialDataUrl="/api/users"
/>
```

### Personalizar SearchKey

```tsx
<DataTable
  fields={fields}
  filterConfig={{
    searchKey: 'q',  // Ahora usa ?q= en lugar de ?search=
    searchPlaceholder: 'Buscar...',
  }}
  initialDataUrl="/api/users"
/>
```

### Renderizado Personalizado de Celdas

```tsx
const fields: Field[] = [
  {
    key: 'avatar',
    label: 'Avatar',
    renderCell: (row) => (
      <img src={row.avatar} className="w-10 h-10 rounded-full" />
    ),
  },
  {
    key: 'status',
    label: 'Estado',
    renderCell: (row) => (
      <Badge variant={row.status === 'Active' ? 'success' : 'secondary'}>
        {row.status}
      </Badge>
    ),
  },
];
```

## 🔒 TypeScript

Todo el proyecto está completamente tipado:

```typescript
import { Field, Filter, FilterConfig, DataTableProps } from '@/lib/data-table';

const fields: Field[] = [...];
const filters: Filter[] = [...];
const config: FilterConfig = {...};
```

## 📦 Estructura del Proyecto

```
datatablev2/
├── components/
│   ├── data-table.tsx              # Componente principal
│   ├── data-table-body.tsx         # Cuerpo de la tabla
│   ├── data-table-header.tsx       # Encabezado de la tabla
│   ├── data-table-pagination.tsx   # Paginación
│   ├── data-table-filters.tsx      # Filtros
│   └── ui/                         # shadcn/ui components
│       ├── table.tsx
│       ├── pagination.tsx
│       ├── card.tsx
│       └── ...
├── hooks/
│   └── use-data-table.ts           # Hook principal con React Query
├── lib/
│   └── data-table.ts               # Types e interfaces
├── example/
│   ├── laravel-trait.php           # Trait para Laravel
│   ├── laravel-usage-example.php   # Ejemplos de uso Laravel
│   └── README.md                   # Documentación Laravel
└── app/
    └── page.tsx                    # Ejemplo de implementación
```

## 🚀 Características Avanzadas

### React Query Caché

El DataTable usa React Query para:
- ✅ Caché inteligente de datos
- ✅ Refetch automático
- ✅ Loading y error states
- ✅ Optimistic updates

### nuqs URL State

Todos los filtros se sincronizan con la URL:
- ✅ Persistencia al recargar página
- ✅ Compartir URLs con filtros
- ✅ Navegación con botones atrás/adelante
- ✅ Deep linking

### shadcn/ui Components

Usa componentes de shadcn/ui:
- ✅ Accesibilidad (a11y)
- ✅ Dark mode
- ✅ Personalizable
- ✅ Modern design

## 🤝 Contribuir

Si encuentras bugs o tienes sugerencias:
1. Crea un issue
2. Haz un fork del proyecto
3. Crea tu feature branch
4. Commit tus cambios
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🙏 Créditos

- [Next.js](https://nextjs.org)
- [React Query](https://tanstack.com/query)
- [nuqs](https://nuqs.47ng.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Laravel](https://laravel.com)

---

**Desarrollado para una integración perfecta entre React/Next.js y Laravel** 🚀
