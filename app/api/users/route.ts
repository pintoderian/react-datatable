import { NextRequest, NextResponse } from 'next/server';

const allUsers = [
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
  {
    id: 6,
    name: 'Vanessa Upton',
    email: 'vanessa98@yahoo.com',
    phoneNumber: '+18527906034',
    registeredDate: '01 Apr, 2025',
    lastLoginDate: '21 Jul, 2025',
    status: 'Suspended',
    role: 'Manager',
  },
  {
    id: 7,
    name: 'Dina Barrows-Sporer',
    email: 'dina.heller@gmail.com',
    phoneNumber: '+13358378499',
    registeredDate: '01 Jun, 2025',
    lastLoginDate: '01 Jul, 2025',
    status: 'Suspended',
    role: 'Admin',
  },
  {
    id: 8,
    name: 'Kaitlin Johnson',
    email: 'kaitlin.goldner@hotmail.com',
    phoneNumber: '+15048861973',
    registeredDate: '28 May, 2025',
    lastLoginDate: '08 Sep, 2025',
    status: 'Invited',
    role: 'Superadmin',
  },
  {
    id: 9,
    name: 'Jaren Kovacek',
    email: 'jaren98@yahoo.com',
    phoneNumber: '+12637686339',
    registeredDate: '12 Mar, 2025',
    lastLoginDate: '09 Nov, 2025',
    status: 'Active',
    role: 'Superadmin',
  },
  {
    id: 10,
    name: 'Cooper Grant',
    email: 'cooper.turner65@gmail.com',
    phoneNumber: '+12312661160',
    registeredDate: '22 Sep, 2025',
    lastLoginDate: '29 Oct, 2025',
    status: 'Suspended',
    role: 'Admin',
  },
  {
    id: 11,
    name: 'Vanessa Upton',
    email: 'vanessa98@yahoo.com',
    phoneNumber: '+18527906034',
    registeredDate: '01 Apr, 2025',
    lastLoginDate: '21 Jul, 2025',
    status: 'Suspended',
    role: 'Manager',
  },
  {
    id: 12,
    name: 'Dina Barrows-Sporer',
    email: 'dina.heller@gmail.com',
    phoneNumber: '+13358378499',
    registeredDate: '01 Jun, 2025',
    lastLoginDate: '01 Jul, 2025',
    status: 'Suspended',
    role: 'Admin',
  },
  {
    id: 13,
    name: 'Kaitlin Johnson',
    email: 'kaitlin.goldner@hotmail.com',
    phoneNumber: '+15048861973',
    registeredDate: '28 May, 2025',
    lastLoginDate: '08 Sep, 2025',
    status: 'Invited',
    role: 'Superadmin',
  },
  {
    id: 14,
    name: 'Jaren Kovacek',
    email: 'jaren98@yahoo.com',
    phoneNumber: '+12637686339',
    registeredDate: '12 Mar, 2025',
    lastLoginDate: '09 Nov, 2025',
    status: 'Active',
    role: 'Superadmin',
  },
  {
    id: 15,
    name: 'Cooper Grant',
    email: 'cooper.turner65@gmail.com',
    phoneNumber: '+12312661160',
    registeredDate: '22 Sep, 2025',
    lastLoginDate: '29 Oct, 2025',
    status: 'Suspended',
    role: 'Admin',
  },
];

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const page = parseInt(searchParams.get('page') || '1');
  const per_page = parseInt(searchParams.get('per_page') || '10');
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status');
  const role = searchParams.get('role');
  const sort_by = searchParams.get('sort_by') || 'id';
  const sort_order = searchParams.get('sort_order') || 'asc';

  // Apply filters
  let filtered = [...allUsers];

  if (search) {
    const query = search.toLowerCase();
    filtered = filtered.filter(
      (user) =>
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query)
    );
  }

  if (status) {
    filtered = filtered.filter((user) => user.status === status);
  }

  if (role) {
    const roles = role.split(',');
    filtered = filtered.filter((user) => roles.includes(user.role));
  }

  // Apply sorting
  filtered.sort((a, b) => {
    const aVal = a[sort_by as keyof typeof a];
    const bVal = b[sort_by as keyof typeof b];

    if (aVal < bVal) return sort_order === 'asc' ? -1 : 1;
    if (aVal > bVal) return sort_order === 'asc' ? 1 : -1;
    return 0;
  });

  // Apply pagination
  const total = filtered.length;
  const last_page = Math.ceil(total / per_page);
  const start = (page - 1) * per_page;
  const data = filtered.slice(start, start + per_page);

  return NextResponse.json({
    data,
    current_page: page,
    last_page,
    per_page,
    total,
  });
}
