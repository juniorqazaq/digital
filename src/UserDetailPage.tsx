import {
  ArrowLeftOutlined,
  CopyOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  KeyOutlined,
  LockOutlined,
  PictureOutlined,
  PlusOutlined,
  SaveOutlined,
  TeamOutlined,
  UnlockOutlined,
  UserAddOutlined,
  UserOutlined
} from '@ant-design/icons';
import { Button, Empty, Form, Input, Modal, Select, Spin, Switch, Tag, Upload, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { departments, organizations, roles, specializations } from './data';
import {
  useBlockProfile,
  useCreateProfile,
  useDeleteProfile,
  useDeleteUser,
  useProfiles,
  useResetPassword,
  useUnblockProfile,
  useUpdateProfile,
  useUpdateUser,
  useUploadFile,
  useUser
} from './hooks';
import type { CreateProfilePayload, SexType, UpdateProfilePayload, UpdateUserPayload, User, UserProfile } from './types';
import { SEX_LABELS } from './types';
import { ConfirmDialog, FieldBox, StatusTag } from './ui';

const avatarColors = ['#DBEAFE', '#DCFCE7', '#FFE4E6', '#F3E8FF', '#FEF3C7', '#E0F2FE'];

function initials(value: string) {
  return value.slice(0, 2).toUpperCase();
}

function optionName(id: string | undefined, options: { id: string; name: string }[]) {
  return options.find((item) => item.id === id)?.name ?? id ?? '';
}

function PersonalInfo({ user, loading, onSave }: { user: User; loading: boolean; onSave: (payload: UpdateUserPayload) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [form] = Form.useForm<UpdateUserPayload>();

  useEffect(() => {
    form.setFieldsValue({
      iin: user.iin,
      lastName: user.lastName,
      firstName: user.firstName,
      patronymic: user.patronymic ?? '',
      sex: user.sex,
      login: user.login
    });
  }, [form, user]);

  const save = async () => {
    await onSave(await form.validateFields());
    setEditing(false);
  };

  return (
    <section className="content-card">
      <div className="section-heading">
        <span className="section-icon">
          <UserOutlined />
        </span>
        <div>
          <h2>Персональные данные</h2>
          <p>Паспортные и контактные данные сотрудника</p>
        </div>
      </div>
      {editing ? (
        <Form form={form} layout="vertical" className="read-grid editable-grid">
          <Form.Item name="lastName" label="Фамилия" rules={[{ required: true, message: 'Введите фамилию' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="iin" label="ИИН" rules={[{ pattern: /^\d{12}$/, message: 'ИИН должен содержать 12 цифр' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="firstName" label="Имя" rules={[{ required: true, message: 'Введите имя' }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Телефон">
            <Input value={user.profiles[0]?.phoneNumber ?? ''} disabled />
          </Form.Item>
          <Form.Item name="patronymic" label="Отчество">
            <Input />
          </Form.Item>
          <Form.Item name="login" label="Логин" rules={[{ required: true, message: 'Введите логин' }, { pattern: /^[a-zA-Z0-9\-_.]+$/, message: 'Только латиница, цифры, дефис, точка и подчёркивание' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="sex" label="Пол" rules={[{ required: true, message: 'Выберите пол' }]}>
            <Select options={(Object.keys(SEX_LABELS) as SexType[]).map((value) => ({ value, label: SEX_LABELS[value] }))} />
          </Form.Item>
          <Form.Item label="-">
            <Input disabled value="-" />
          </Form.Item>
        </Form>
      ) : (
        <div className="read-grid">
          <FieldBox label="Фамилия" value={user.lastName} />
          <FieldBox label="ИИН" value={user.iin} />
          <FieldBox label="Имя" value={user.firstName} />
          <FieldBox label="Телефон" value={user.profiles[0]?.phoneNumber} />
          <FieldBox label="Отчество" value={user.patronymic} />
          <FieldBox label="Логин" value={user.login} />
          <FieldBox label="Пол" value={SEX_LABELS[user.sex]} />
          <FieldBox label="-" value="-" />
        </div>
      )}
      <div className="inline-edit-footer">
        {editing ? (
          <>
            <Button onClick={() => setEditing(false)}>Отмена</Button>
            <Button type="primary" icon={<SaveOutlined />} loading={loading} onClick={save}>
              Сохранить
            </Button>
          </>
        ) : (
          <Button type="primary" icon={<EditOutlined />} onClick={() => setEditing(true)}>
            Редактировать
          </Button>
        )}
      </div>
    </section>
  );
}

function ProfileModal({
  open,
  profile,
  loading,
  isFirstProfile,
  onCancel,
  onSubmit
}: {
  open: boolean;
  profile: UserProfile | null;
  loading: boolean;
  isFirstProfile: boolean;
  onCancel: () => void;
  onSubmit: (payload: CreateProfilePayload | UpdateProfilePayload) => Promise<void>;
}) {
  const [form] = Form.useForm<CreateProfilePayload & { isBlocked?: boolean }>();
  const upload = useUploadFile();
  const isEdit = Boolean(profile);

  useEffect(() => {
    if (!open) return;
    form.setFieldsValue(
      profile
        ? {
            name: profile.name ?? '',
            organizationId: profile.organization.id,
            departmentId: profile.department?.id,
            specializationId: profile.specialization?.id ?? specializations[0].id,
            email: profile.email,
            phoneNumber: profile.phoneNumber ?? '',
            photoPath: profile.photoPath,
            isMain: profile.isMain,
            isBlocked: profile.isBlocked,
            roleId: profile.roles[0]?.id
          }
        : {
            name: '',
            organizationId: organizations[0].id,
            departmentId: departments[0].id,
            specializationId: specializations[0].id,
            email: '',
            phoneNumber: '',
            photoPath: null,
            isMain: isFirstProfile,
            roleId: roles[0].id
          }
    );
  }, [form, isFirstProfile, open, profile]);

  const submit = async () => {
    const values = await form.validateFields();
    if (isEdit) {
      await onSubmit({
        name: values.name,
        departmentId: values.departmentId,
        specializationId: values.specializationId,
        email: values.email,
        phoneNumber: values.phoneNumber,
        photoPath: values.photoPath,
        isMain: Boolean(values.isMain),
        isBlocked: Boolean(values.isBlocked),
        roleId: values.roleId
      });
      return;
    }
    await onSubmit(values);
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      className="profile-form-modal design-modal"
      width={760}
      title={
        <div className="modal-title-stack modal-title-with-icon">
          {isEdit ? <EditOutlined /> : <UserAddOutlined />}
          <div>{isEdit ? 'Редактировать профиль' : 'Создать профиль'}</div>
        </div>
      }
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Отмена
        </Button>,
        <Button key="save" type="primary" loading={loading || upload.loading} icon={<SaveOutlined />} onClick={submit}>
          Сохранить
        </Button>
      ]}
    >
      <Form form={form} layout="vertical" className="profile-form">
        <Form.Item name="name" label="Название профиля" rules={[{ required: true, message: 'Введите название профиля' }]}>
          <Input placeholder="Название" />
        </Form.Item>
        <div className="form-section-title">Организационная структура</div>
        <div className="two-column-form profile-form-grid">
          {!isEdit && (
            <Form.Item name="organizationId" label="Организация" rules={[{ required: true, message: 'Выберите организацию' }]} className="form-item-full">
              <Select options={organizations.map((item) => ({ value: item.id, label: item.name }))} />
            </Form.Item>
          )}
          <Form.Item name="departmentId" label="Отделение">
            <Select options={departments.map((item) => ({ value: item.id, label: item.name }))} />
          </Form.Item>
          <Form.Item name="specializationId" label="Специализация" rules={[{ required: true, message: 'Выберите специализацию' }]}>
            <Select options={specializations.map((item) => ({ value: item.id, label: item.name }))} />
          </Form.Item>
        </div>
        <div className="form-section-title">Контактная информация</div>
        <div className="two-column-form profile-form-grid">
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Введите email' }]}>
            <Input placeholder="email@example.com" />
          </Form.Item>
          <Form.Item name="phoneNumber" label="Телефон">
            <Input placeholder="+7 --- -- --" />
          </Form.Item>
        </div>
        <Form.Item name="photoPath" hidden>
          <Input />
        </Form.Item>
        <Form.Item label="Фото">
          <Upload
            className="photo-upload"
            maxCount={1}
            beforeUpload={(file) => {
              const valid = ['image/jpeg', 'image/png'].includes(file.type) && file.size <= 5 * 1024 * 1024;
              if (!valid) {
                message.error('Разрешены JPG/PNG до 5 МБ');
                return Upload.LIST_IGNORE;
              }
              void upload.mutate(file).then((result) => form.setFieldValue('photoPath', result.filePath));
              return false;
            }}
          >
            <div className={`upload-drop ${upload.loading ? 'loading' : ''}`}>
              <span className="upload-icon">
                <PictureOutlined />
              </span>
              <span>
                <strong>Нажмите для загрузки фото</strong>
                <small>PNG, JPG, до 5 МБ</small>
              </span>
            </div>
          </Upload>
        </Form.Item>
        <div className="profile-switches">
          <Form.Item name="isMain" valuePropName="checked" className="switch-row">
            <span>Основной профиль</span> <Switch />
          </Form.Item>
          {isEdit && (
            <Form.Item name="isBlocked" valuePropName="checked" className="switch-row">
              <span>Заблокирован</span> <Switch />
            </Form.Item>
          )}
        </div>
        <Form.Item name="roleId" label="Роли" rules={[{ required: true, message: 'Выберите роль' }]}>
          <Select options={roles.map((role) => ({ value: role.id, label: role.name.ru }))} />
        </Form.Item>
      </Form>
    </Modal>
  );
}

function ProfileCard({
  profile,
  index,
  expanded,
  onToggle,
  onEdit,
  onBlock,
  onDelete
}: {
  profile: UserProfile;
  index: number;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onBlock: () => void;
  onDelete: () => void;
}) {
  return (
    <article className={`profile-card ${expanded ? 'expanded' : ''}`}>
      <div className="profile-row">
        <div className="avatar-circle" style={{ background: avatarColors[index % avatarColors.length] }}>
          {initials(profile.email)}
        </div>
        <div className="profile-summary">
          <strong>{profile.email}</strong>
          <div className="profile-tags">
            {profile.isMain && <span className="primary-profile">● Основной</span>}
            <StatusTag isBlocked={profile.isBlocked} />
          </div>
          <div className="org-path">
            {profile.organization.name} › {profile.department?.name ?? '-'} › {profile.specialization?.name ?? '-'}
          </div>
        </div>
        <div className="profile-actions">
          <Button icon={<EyeOutlined />} onClick={onToggle} />
          <Button icon={<EditOutlined />} onClick={onEdit} />
          <Button className={profile.isBlocked ? 'profile-unblock-action' : 'profile-block-action'} icon={profile.isBlocked ? <UnlockOutlined /> : <LockOutlined />} onClick={onBlock} />
          <Button danger icon={<DeleteOutlined />} onClick={onDelete} />
        </div>
      </div>
      {expanded && (
        <div className="profile-expanded">
          <div className="read-grid three">
            <FieldBox label="Организация" value={profile.organization.name} />
            <FieldBox label="Подразделение" value={profile.department?.name} />
            <FieldBox label="Специализация" value={profile.specialization?.name} />
            <FieldBox label="Email" value={profile.email} />
            <FieldBox label="Телефон" value={profile.phoneNumber} />
            <FieldBox label="Статус" value={<StatusTag isBlocked={profile.isBlocked} />} />
            {profile.isBlocked && profile.blockReason && (
              <FieldBox label="Причина блокировки" value={profile.blockReason} />
            )}
            {!profile.isBlocked && profile.unblockReason && (
              <FieldBox label="Причина разблокировки" value={profile.unblockReason} />
            )}
          </div>
          <div className="roles-pills">
            <div className="field-label">Роли</div>
            {profile.roles.map((role) => (
              <Tag color="blue" key={role.id}>
                {role.name}
              </Tag>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export default function UserDetailPage() {
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const userId = pathParts[pathParts.length - 1] ?? '1';
  const user = useUser(userId);
  const profiles = useProfiles(user.data);
  const updateUser = useUpdateUser(user.refetch);
  const deleteUser = useDeleteUser();
  const resetPassword = useResetPassword();
  const createProfile = useCreateProfile(user.refetch);
  const updateProfile = useUpdateProfile(user.refetch);
  const deleteProfile = useDeleteProfile(user.refetch);
  const blockProfile = useBlockProfile(user.refetch);
  const unblockProfile = useUnblockProfile(user.refetch);
  const [profileModal, setProfileModal] = useState<UserProfile | 'create' | null>(null);
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const [profilesInitialized, setProfilesInitialized] = useState(false);
  const [blockTarget, setBlockTarget] = useState<UserProfile | null>(null);
  const [unblockTarget, setUnblockTarget] = useState<UserProfile | null>(null);
  const [blockReason, setBlockReason] = useState('');
  const [unblockReason, setUnblockReason] = useState('');
  const [confirm, setConfirm] = useState<{ type: 'deleteUser' | 'reset' | 'deleteProfile'; profile?: UserProfile } | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  useEffect(() => {
    if (profiles.length && !profilesInitialized) {
      setExpandedIds(profiles.map((profile) => profile.id));
      setProfilesInitialized(true);
    }
  }, [profiles, profilesInitialized]);

  const status = profiles.some((profile) => !profile.isBlocked) ? 'Активен' : 'Заблокирован';
  const canDeleteUser = true;
  const currentProfile = profileModal && profileModal !== 'create' ? profileModal : null;
  const confirmConfig = useMemo(() => {
    if (!confirm) return null;
    if (confirm.type === 'deleteUser') {
      return { icon: 'user' as const, title: 'Удалить пользователя?', body: 'Это действие необратимо. Все профили пользователя во всех организациях будут удалены', danger: true };
    }
    if (confirm.type === 'reset') {
      return { icon: 'warning' as const, title: 'Сбросить пароль?', body: 'Пользователю будет отправлен новый пароль на email', danger: false };
    }
    return { icon: 'delete' as const, title: 'Удалить профиль?', body: 'Профиль будет удалён. Глобальная учётная запись останется активной', danger: true };
  }, [confirm]);

  if (user.loading || !user.data) {
    return (
      <main className="page-shell centered">
        <Spin />
      </main>
    );
  }

  return (
    <main className="page-shell user-page">
      <section className="page-header user-header">
        <div>
          <div className="breadcrumb">
            Пользователи / Карточка сотрудника / <span>{status}</span>
          </div>
          <h1>Карточка сотрудника</h1>
          <p>Просмотр и управление данными сотрудника</p>
        </div>
        <div className="header-actions">
          <Button icon={<ArrowLeftOutlined />} onClick={() => window.history.back()}>
            Назад
          </Button>
          {canDeleteUser && (
            <Button danger icon={<DeleteOutlined />} onClick={() => setConfirm({ type: 'deleteUser' })}>
              Удалить
            </Button>
          )}
          <Button icon={<KeyOutlined />} onClick={() => setConfirm({ type: 'reset' })}>
            Сбросить пароль
          </Button>
          <Button type="primary" icon={<EditOutlined />}>
            Редактировать
          </Button>
        </div>
      </section>

      <PersonalInfo user={user.data} loading={updateUser.loading} onSave={(payload) => updateUser.mutate(userId, payload)} />

      <section className="content-card">
        <div className="section-heading profile-section-head">
          <span className="section-icon">
            <TeamOutlined />
          </span>
          <div>
            <h2>Рабочая информация</h2>
            <p>Роли, организационная структура и рабочие контакты</p>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setProfileModal('create')}>
            Добавить профиль
          </Button>
        </div>
        <h3 className="small-section-title">Профили сотрудника</h3>
        {profiles.length ? (
          <div className="profiles-list">
            {profiles.map((profile, index) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                index={index}
                expanded={expandedIds.includes(profile.id)}
                onToggle={() => setExpandedIds((ids) => (ids.includes(profile.id) ? ids.filter((id) => id !== profile.id) : [...ids, profile.id]))}
                onEdit={() => setProfileModal(profile)}
                onBlock={() => (profile.isBlocked ? setUnblockTarget(profile) : setBlockTarget(profile))}
                onDelete={() => setConfirm({ type: 'deleteProfile', profile })}
              />
            ))}
          </div>
        ) : (
          <Empty
            description={
              <div>
                <div>Профили не найдены</div>
                <div className="muted">Добавьте первый профиль сотрудника</div>
              </div>
            }
            className="empty-state"
          >
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setProfileModal('create')}>
              Добавить профиль
            </Button>
          </Empty>
        )}
      </section>

      <ProfileModal
        open={Boolean(profileModal)}
        profile={currentProfile}
        loading={createProfile.loading || updateProfile.loading}
        isFirstProfile={profiles.length === 0}
        onCancel={() => setProfileModal(null)}
        onSubmit={async (payload) => {
          if (currentProfile) {
            await updateProfile.mutate(currentProfile.id, payload as UpdateProfilePayload);
          } else {
            await createProfile.mutate(payload as CreateProfilePayload);
          }
          setProfileModal(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(blockTarget)}
        icon="lock"
        title="Заблокировать профиль?"
        body="Пользователь потеряет доступ к этому профилю."
        danger
        loading={blockProfile.loading}
        hideActions={true}
        onCancel={() => {
          setBlockTarget(null);
          setBlockReason('');
        }}
        onConfirm={() => {}}
      >
        <div style={{ marginTop: '16px', textAlign: 'left' }}>
          <div style={{ marginBottom: '8px', fontWeight: '600', fontSize: '15px', color: '#17213a' }}>Укажите причину блокировки:</div>
          <Input.TextArea
            rows={3}
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Введите причину..."
            style={{ borderRadius: '8px', borderColor: '#dfe6f1' }}
          />
        </div>
        <div className="confirm-footer" style={{ marginTop: '24px' }}>
          <Button onClick={() => {
            setBlockTarget(null);
            setBlockReason('');
          }}>
            Отмена
          </Button>
          <Button
            type="primary"
            danger
            loading={blockProfile.loading}
            disabled={!blockReason.trim()}
            onClick={() => {
              if (!blockTarget) return;
              void blockProfile.mutate(blockTarget.id, { reason: blockReason }).then(() => {
                setBlockTarget(null);
                setBlockReason('');
              });
            }}
          >
            Подтвердить
          </Button>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(unblockTarget)}
        icon="unlock"
        title="Разблокировать профиль?"
        body="Пользователь восстановит доступ с этим профилем"
        danger={false}
        loading={unblockProfile.loading}
        hideActions={true}
        onCancel={() => {
          setUnblockTarget(null);
          setUnblockReason('');
        }}
        onConfirm={() => {}}
      >
        <div style={{ marginTop: '16px', textAlign: 'left' }}>
          <div style={{ marginBottom: '8px', fontWeight: '600', fontSize: '15px', color: '#17213a' }}>Укажите причину разблокировки:</div>
          <Input.TextArea
            rows={3}
            value={unblockReason}
            onChange={(e) => setUnblockReason(e.target.value)}
            placeholder="Введите причину..."
            style={{ borderRadius: '8px', borderColor: '#dfe6f1' }}
          />
        </div>
        <div className="confirm-footer" style={{ marginTop: '24px' }}>
          <Button onClick={() => {
            setUnblockTarget(null);
            setUnblockReason('');
          }}>
            Отмена
          </Button>
          <Button
            type="primary"
            loading={unblockProfile.loading}
            disabled={!unblockReason.trim()}
            onClick={() => {
              if (!unblockTarget) return;
              void unblockProfile.mutate(unblockTarget.id, { reason: unblockReason }).then(() => {
                setUnblockTarget(null);
                setUnblockReason('');
              });
            }}
          >
            Подтвердить
          </Button>
        </div>
      </ConfirmDialog>

      {confirmConfig && (
        <ConfirmDialog
          open={Boolean(confirm)}
          icon={confirmConfig.icon}
          title={confirmConfig.title}
          body={confirmConfig.body}
          danger={confirmConfig.danger}
          loading={deleteUser.loading || resetPassword.loading || deleteProfile.loading}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (!confirm) return;
            if (confirm.type === 'deleteUser') void deleteUser.mutate(userId).then(() => setConfirm(null));
            if (confirm.type === 'reset') void resetPassword.mutate(userId).then((result) => {
              setTemporaryPassword(result.temporaryPassword);
              setConfirm(null);
            });
            if (confirm.type === 'deleteProfile' && confirm.profile) void deleteProfile.mutate(confirm.profile.id).then(() => setConfirm(null));
          }}
        />
      )}

      <Modal open={Boolean(temporaryPassword)} title="Пароль сброшен" onCancel={() => setTemporaryPassword(null)} footer={<Button onClick={() => setTemporaryPassword(null)}>Закрыть</Button>}>
        <div className="password-box">
          <span>Временный пароль: </span>
          <strong>{temporaryPassword}</strong>
          <Button
            icon={<CopyOutlined />}
            onClick={() => {
              if (temporaryPassword) void navigator.clipboard.writeText(temporaryPassword);
              message.success('Пароль скопирован');
            }}
          />
        </div>
        <p className="muted">Пользователь будет обязан сменить пароль при следующем входе</p>
      </Modal>
    </main>
  );
}
