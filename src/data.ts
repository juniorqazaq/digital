import type { Permission, RoleDetail, SelectOption, User } from './types';

const now = new Date().toISOString();

export const organizations: SelectOption[] = [
  { id: 'org-1', name: 'MedSystem Clinic' },
  { id: 'org-2', name: 'City Hospital №2' }
];

export const organizationTypes: SelectOption[] = [
  { id: 'org-type-1', name: 'Все драйверы' },
  { id: 'org-type-2', name: 'Поликлиника' },
  { id: 'org-type-3', name: 'Стационар' }
];

export const departments: SelectOption[] = [
  { id: 'dep-1', name: 'Административный департамент' },
  { id: 'dep-2', name: 'Хирургический блок' },
  { id: 'dep-3', name: 'Терапевтическое отделение' }
];

export const specializations: SelectOption[] = [
  { id: 'spec-1', name: 'Терапевт' },
  { id: 'spec-2', name: 'Хирург' },
  { id: 'spec-3', name: 'Администратор' },
  { id: 'spec-4', name: 'Регулятор' }
];

export const permissions: Permission[] = [
  ['perm-1', 'SETTINGS_WRITE', 'Настройки: запись', 'admin', 'Администрирование', true],
  ['perm-2', 'ROLES_READ', 'Роли: чтение', 'admin', 'Администрирование', false],
  ['perm-3', 'ROLES_WRITE', 'Роли: запись', 'admin', 'Администрирование', false],
  ['perm-4', 'ROLES_DELETE', 'Роли: удаление', 'admin', 'Администрирование', true],
  ['perm-5', 'USERS_WRITE', 'Пользователи: запись', 'staff', 'Персонал', false],
  ['perm-6', 'USERS_READ', 'Пользователи: чтение', 'staff', 'Персонал', false],
  ['perm-7', 'REPORTS_READ', 'Отчеты: чтение', 'analytics', 'Аналитика', false],
  ['perm-8', 'SCHEDULE_MANAGE', 'Расписание: управление', 'medical', 'Медицина', false],
  ['perm-9', 'PATIENTS_READ', 'Пациенты: чтение', 'medical', 'Медицина', false],
  ['perm-10', 'STAFF_MANAGE', 'Персонал: управление', 'staff', 'Персонал', false],
  ['perm-11', 'ANALYTICS_VIEW', 'Аналитика: просмотр', 'analytics', 'Аналитика', false],
  ['perm-12', 'DOCS_MANAGE', 'Документы: управление', 'medical', 'Медицина', false]
].map(([id, code, name, groupCode, groupName, isDangerous]) => ({
  id: String(id),
  code: String(code),
  name: { ru: String(name) },
  isDelegable: true,
  isDangerous: Boolean(isDangerous),
  group: {
    id: `group-${groupCode}`,
    code: String(groupCode),
    name: { ru: String(groupName) }
  },
  createdAt: now,
  updatedAt: now
}));

export const roles: RoleDetail[] = [
  {
    id: 'role-1',
    name: { ru: 'Главный врач', en: 'Chief Doctor' },
    code: 'CHIEF_DOCTOR',
    scopeType: 'organization',
    organizationType: { id: 'org-type-1', name: { ru: 'Все драйверы' } },
    organization: { id: 'org-1', name: { ru: 'MedSystem Clinic' } },
    isMain: true,
    startMenuItemCode: 'dashboard.main',
    permissions: permissions.slice(5, 12)
  },
  {
    id: 'role-2',
    name: { ru: 'Администратор системы' },
    code: 'SYSTEM_ADMIN',
    scopeType: 'system',
    organizationType: null,
    organization: null,
    isMain: false,
    startMenuItemCode: 'admin.root',
    permissions: permissions.slice(0, 6)
  },
  {
    id: 'role-3',
    name: { ru: 'Хирург' },
    code: 'SURGEON',
    scopeType: 'organization_type',
    organizationType: { id: 'org-type-3', name: { ru: 'Стационар' } },
    organization: { id: 'org-2', name: { ru: 'City Hospital №2' } },
    isMain: true,
    startMenuItemCode: 'medical.surgery',
    permissions: [permissions[8], permissions[11], permissions[7]]
  },
  {
    id: 'role-4',
    name: { ru: 'Терапевт' },
    code: 'THERAPIST',
    scopeType: 'organization_type',
    organizationType: { id: 'org-type-2', name: { ru: 'Поликлиника' } },
    organization: { id: 'org-1', name: { ru: 'MedSystem Clinic' } },
    isMain: true,
    startMenuItemCode: 'medical.therapy',
    permissions: [permissions[8], permissions[11], permissions[6], permissions[7]]
  }
];

export const user: User = {
  id: '1',
  iin: '880524350117',
  lastName: 'Иванов',
  firstName: 'Иван',
  patronymic: 'Сергеевич',
  sex: 'MALE',
  login: 'i.ivanov',
  profiles: [
    {
      id: 'profile-1',
      name: 'Терапевт — MedSystem Clinic',
      organization: { id: 'org-1', name: 'MedSystem Clinic' },
      department: { id: 'dep-1', name: 'Административный департамент' },
      specialization: { id: 'spec-1', name: 'Терапевт' },
      email: 'ivanov@medsystem.demo',
      phoneNumber: '+7 (777) 777-77-77',
      photoPath: null,
      isMain: true,
      isBlocked: false,
      roles: [
        { id: 'role-2', name: 'Администратор системы' },
        { id: 'role-1', name: 'Главный врач' },
        { id: 'role-4', name: 'Терапевт' }
      ]
    },
    {
      id: 'profile-2',
      name: 'Хирург — резервный профиль',
      organization: { id: 'org-1', name: 'MedSystem Clinic' },
      department: { id: 'dep-2', name: 'Хирургический блок' },
      specialization: { id: 'spec-2', name: 'Хирург' },
      email: 'ivanov.backup@medsystem.demo',
      phoneNumber: '+7 (777) 777-77-77',
      photoPath: null,
      isMain: false,
      isBlocked: true,
      roles: [{ id: 'role-3', name: 'Хирург' }]
    }
  ]
};
