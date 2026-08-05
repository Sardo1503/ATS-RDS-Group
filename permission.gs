// ============================================
// permissions.gs - ROLE-BASED ACCESS CONTROL
// ============================================

/**
 * CEK APAKAH USER MEMILIKI AKSES
 */
function hasPermission(user, path, method) {
  if (!user || !user.role) return false;
  
  // SUPER ADMIN punya semua akses
  if (user.role === 'SUPER_ADMIN') return true;
  
  // Dapatkan permissions berdasarkan role
  const permissions = getRolePermissions(user.role);
  
  // Cek apakah path diizinkan
  const isPathAllowed = permissions.paths.some(allowedPath => {
    // Support wildcard dan partial match
    if (allowedPath.endsWith('*')) {
      const base = allowedPath.slice(0, -1);
      return path.startsWith(base);
    }
    return path === allowedPath;
  });
  
  if (!isPathAllowed) return false;
  
  // Cek method
  const isMethodAllowed = permissions.methods.includes(method.toUpperCase());
  if (!isMethodAllowed) return false;
  
  return true;
}

/**
 * DAPATKAN PERMISSIONS BERDASARKAN ROLE
 */
function getRolePermissions(role) {
  const permissions = {
    'SUPER_ADMIN': {
      paths: ['*'],
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      description: 'Full access'
    },
    'HR': {
      paths: [
        'dashboard',
        'jobs',
        'jobs/create',
        'jobs/update',
        'candidates',
        'candidates/create',
        'candidates/update',
        'interviews',
        'interviews/create',
        'interviews/update',
        'talent-pool',
        'reports',
        'upload',
        'settings',
        'settings/users'
      ],
      methods: ['GET', 'POST', 'PUT'],
      description: 'HR access - can manage jobs, candidates, interviews'
    },
    'USER_INTERVIEW': {
      paths: [
        'interviews',
        'interviews/feedback',
        'candidates',
        'candidates/view'
      ],
      methods: ['GET', 'POST'],
      description: 'Interviewer access - can view candidates and submit feedback'
    },
    'HIRING_MANAGER': {
      paths: [
        'dashboard',
        'jobs',
        'candidates',
        'candidates/view',
        'interviews',
        'reports',
        'approvals'
      ],
      methods: ['GET', 'POST', 'PUT'],
      description: 'Hiring manager access - can review and approve'
    },
    'DIRECTOR': {
      paths: [
        'dashboard',
        'jobs',
        'candidates',
        'interviews',
        'reports',
        'talent-pool',
        'offers',
        'offers/approve'
      ],
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      description: 'Director access - can approve offers and view all'
    }
  };
  
  return permissions[role] || { paths: [], methods: [] };
}

/**
 * DAPATKAN LIST PERMISSIONS UNTUK FRONTEND
 */
function getPermissions(role) {
  const rolePerms = getRolePermissions(role);
  return {
    role: role,
    paths: rolePerms.paths,
    methods: rolePerms.methods,
    description: rolePerms.description
  };
}

/**
 * CEK APAKAH USER BISA MELIHAT FIELD TERTENTU
 */
function canViewField(user, field) {
  if (user.role === 'SUPER_ADMIN') return true;
  
  const restrictedFields = {
    'HR': ['salary', 'hr_note', 'manager_note', 'director_note'],
    'USER_INTERVIEW': ['salary', 'hr_note', 'manager_note', 'director_note'],
    'HIRING_MANAGER': ['salary', 'hr_note'],
    'DIRECTOR': []
  };
  
  const restricted = restrictedFields[user.role] || [];
  return !restricted.includes(field);
}

/**
 * DAPATKAN MENU BERDASARKAN ROLE
 */
function getMenuByRole(role) {
  const menus = {
    'SUPER_ADMIN': [
      { label: 'Dashboard', path: '/', icon: 'Dashboard' },
      { label: 'Recruitment', path: '/recruitment', icon: 'Work' },
      { label: 'Jobs', path: '/jobs', icon: 'Briefcase' },
      { label: 'Candidates', path: '/candidates', icon: 'People' },
      { label: 'Interviews', path: '/interviews', icon: 'CalendarToday' },
      { label: 'Talent Pool', path: '/talent-pool', icon: 'Star' },
      { label: 'Reports', path: '/reports', icon: 'Assessment' },
      { label: 'Settings', path: '/settings', icon: 'Settings' }
    ],
    'HR': [
      { label: 'Dashboard', path: '/', icon: 'Dashboard' },
      { label: 'Jobs', path: '/jobs', icon: 'Briefcase' },
      { label: 'Candidates', path: '/candidates', icon: 'People' },
      { label: 'Interviews', path: '/interviews', icon: 'CalendarToday' },
      { label: 'Talent Pool', path: '/talent-pool', icon: 'Star' },
      { label: 'Reports', path: '/reports', icon: 'Assessment' }
    ],
    'USER_INTERVIEW': [
      { label: 'Dashboard', path: '/', icon: 'Dashboard' },
      { label: 'Interviews', path: '/interviews', icon: 'CalendarToday' },
      { label: 'Candidates', path: '/candidates', icon: 'People' }
    ],
    'HIRING_MANAGER': [
      { label: 'Dashboard', path: '/', icon: 'Dashboard' },
      { label: 'Candidates', path: '/candidates', icon: 'People' },
      { label: 'Interviews', path: '/interviews', icon: 'CalendarToday' },
      { label: 'Approvals', path: '/approvals', icon: 'ThumbUp' }
    ],
    'DIRECTOR': [
      { label: 'Dashboard', path: '/', icon: 'Dashboard' },
      { label: 'All Data', path: '/all-data', icon: 'Storage' },
      { label: 'Reports', path: '/reports', icon: 'Assessment' },
      { label: 'Approvals', path: '/approvals', icon: 'ThumbUp' }
    ]
  };
  
  return menus[role] || menus['HR'];
}

/**
 * DAPATKAN DAFTAR ROLE
 */
function getRoles() {
  return [
    { id: 'SUPER_ADMIN', label: 'Super Admin', level: 1 },
    { id: 'HR', label: 'HR', level: 2 },
    { id: 'USER_INTERVIEW', label: 'User Interview', level: 3 },
    { id: 'HIRING_MANAGER', label: 'Hiring Manager', level: 4 },
    { id: 'DIRECTOR', label: 'Direktur', level: 5 }
  ];
}

/**
 * DAPATKAN ROLE LEVEL UNTUK COMPARISON
 */
function getRoleLevel(role) {
  const levels = {
    'SUPER_ADMIN': 1,
    'HR': 2,
    'USER_INTERVIEW': 3,
    'HIRING_MANAGER': 4,
    'DIRECTOR': 5
  };
  return levels[role] || 999;
}

/**
 * CEK APAKAH USER LEBIH TINGGI ROLE-NYA
 */
function isHigherRole(userRole, targetRole) {
  return getRoleLevel(userRole) < getRoleLevel(targetRole);
}