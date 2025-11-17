'use client';

import { DataTable } from '@/components/data-table';
import { Field, Filter } from '@/lib/data-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  AlertCircle,
  Mail,
  Phone,
  Calendar,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const roleIcons = {
  Superadmin: <Shield className="h-4 w-4 text-purple-600" />,
  Admin: <Shield className="h-4 w-4 text-blue-600" />,
  Manager: <Users className="h-4 w-4 text-amber-600" />,
  Cashier: <AlertCircle className="h-4 w-4 text-green-600" />,
};

// Mock data for local mode demo
const mockUsers = [
  {
    id: 1,
    name: 'Royal Aufderhar',
    email: 'royal36@hotmail.com',
    phoneNumber: '+15008382091',
    registeredDate: '20 Nov, 2024',
    lastLoginDate: '23 Sep, 2025',
    status: 'Active',
    role: 'Superadmin',
  },
  {
    id: 2,
    name: 'Jettie Lang',
    email: 'jettie74@hotmail.com',
    phoneNumber: '+18368323186',
    registeredDate: '14 Jun, 2025',
    lastLoginDate: '31 Jul, 2025',
    status: 'Active',
    role: 'Admin',
  },
  {
    id: 3,
    name: 'Blaze VonRueden',
    email: 'blaze24@hotmail.com',
    phoneNumber: '+16559869465',
    registeredDate: '04 Sep, 2025',
    lastLoginDate: '07 Sep, 2025',
    status: 'Suspended',
    role: 'Cashier',
  },
  {
    id: 4,
    name: 'Willis Rodriguez',
    email: 'willis.donnelly92@hotmail.com',
    phoneNumber: '+18179656603',
    registeredDate: '18 May, 2025',
    lastLoginDate: '27 Oct, 2025',
    status: 'Suspended',
    role: 'Admin',
  },
  {
    id: 5,
    name: 'Peyton Grady',
    email: 'peyton.dach31@gmail.com',
    phoneNumber: '+17917042529',
    registeredDate: '26 Jan, 2025',
    lastLoginDate: '13 May, 2025',
    status: 'Invited',
    role: 'Superadmin',
  },
];

const fields: Field[] = [
  {
    key: 'name',
    label: 'Name',
    sortable: true,
    width: '180px',
    renderCell: (row) => (
      <a href="#" className="text-blue-600 underline">
        {row.name}
      </a>
    ),
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
    width: '200px',
    icon: <Mail className="h-4 w-4" />,
  },
  {
    key: 'phoneNumber',
    label: 'Phone Number',
    width: '160px',
    icon: <Phone className="h-4 w-4" />,
    align: 'center',
  },
  {
    key: 'registeredDate',
    label: 'Registered Date',
    sortable: true,
    width: '210px',
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    key: 'lastLoginDate',
    label: 'Last Login Date',
    sortable: true,
    width: '210px',
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    renderCell: (row) => {
      const statusColors = {
        Active:
          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
        Suspended: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
        Invited:
          'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
      };
      return (
        <Badge
          className={statusColors[row.status as keyof typeof statusColors]}
        >
          {row.status}
        </Badge>
      );
    },
  },
  {
    key: 'role',
    label: 'Role',
    sortable: true,
    icon: <Shield className="h-4 w-4" />,
    renderCell: (row) => (
      <div className="flex items-center gap-2">
        {roleIcons[row.role as keyof typeof roleIcons]}
        <span>{row.role}</span>
      </div>
    ),
  },
];

const filters: Filter[] = [
  {
    key: 'status',
    label: 'Status',
    type: 'multiselect',
    options: [
      { label: 'Active', value: 'Active' },
      { label: 'Suspended', value: 'Suspended' },
      { label: 'Invited', value: 'Invited' },
    ],
  },
  {
    key: 'role',
    label: 'Role',
    type: 'multiselect',
    icon: <Shield className="h-4 w-4" />,
    options: [
      {
        label: 'Superadmin',
        value: 'Superadmin',
        icon: <Shield className="h-4 w-4 text-purple-600" />,
      },
      {
        label: 'Admin',
        value: 'Admin',
        icon: <Shield className="h-4 w-4 text-blue-600" />,
      },
      {
        label: 'Manager',
        value: 'Manager',
        icon: <Users className="h-4 w-4 text-amber-600" />,
      },
      {
        label: 'Cashier',
        value: 'Cashier',
        icon: <AlertCircle className="h-4 w-4 text-green-600" />,
      },
    ],
  },
];

export default function Home() {
  const [activeDemo, setActiveDemo] = useState<'local' | 'api'>('local');

  const rowActions = () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="ghost">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>
          <Edit className="h-4 w-4 mr-2" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem className="text-destructive">
          <Trash2 className="h-4 w-4 mr-2" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const onSelectRows = (rows) => {
    console.log(rows);
  };

  const renderExpanded = (row) => {
    return <span>Expanded: Role | {row?.role}</span>;
  };

  return (
    <main className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Users Management</h1>
        <p className="text-muted-foreground mt-1">
          Demo with local data and API modes
        </p>
      </div>

      {/* Demo Switcher */}
      <div className="mb-4 flex gap-2">
        <Button
          variant={activeDemo === 'local' ? 'default' : 'outline'}
          onClick={() => setActiveDemo('local')}
        >
          Demo: Local Data
        </Button>
        <Button
          variant={activeDemo === 'api' ? 'default' : 'outline'}
          onClick={() => setActiveDemo('api')}
        >
          Demo: API Mode (Laravel style)
        </Button>
      </div>

      {/* Local Data Mode Demo */}
      {activeDemo === 'local' && (
        <div className="space-y-4">
          <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-950">
            <p className="text-sm font-medium">
              Local Mode: All filtering and sorting happens client-side
            </p>
          </div>
          <DataTable
            fields={fields}
            filters={filters}
            isOnlyData={true}
            data={mockUsers}
            selectableRows={true}
            density="normal"
            cacheKey="users-local"
            rowActions={rowActions}
          />
        </div>
      )}

      {/* API Mode Demo */}
      {activeDemo === 'api' && (
        <div className="space-y-4">
          <div className="rounded-lg bg-green-50 p-3 dark:bg-green-950">
            <p className="text-sm font-medium">
              API Mode: Requests are sent to /api/users with Laravel-style
              pagination
            </p>
          </div>
          <DataTable
            fields={fields}
            filters={filters}
            isOnlyData={false}
            initialDataUrl="/api/users"
            selectableRows={true}
            density="normal"
            cacheKey="users-api"
            rowActions={rowActions}
            onSelectRows={onSelectRows}
            expandable={true}
            renderExpanded={renderExpanded}
          />
        </div>
      )}
    </main>
  );
}
