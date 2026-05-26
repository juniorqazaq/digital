import { CalendarOutlined, CloseOutlined, PictureOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Form, Input, Radio, Select, Upload } from 'antd';
import { departments, organizations, roles, specializations } from './data';

const BriefcaseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    stroke="currentColor"
    strokeWidth="2.5"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ marginRight: 8, display: 'inline-block', verticalAlign: '-1px' }}
  >
    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

export default function UserCreatePage() {
  return (
    <main className="modal-page-shell">
      <section className="user-create-page design-page-card" style={{ maxWidth: 1100 }}>
        <header className="user-create-header">
          <div className="title-icon-box" style={{ background: '#f0f6ff', color: '#159cff', padding: 12, borderRadius: 12, display: 'inline-flex', fontSize: 24 }}>
            <UserOutlined />
          </div>
          <div>
            <h1>Создание нового пользователя</h1>
            <p>Заполните учётные данные и рабочий профиль</p>
          </div>
          <Button className="design-close-button" icon={<CloseOutlined />} onClick={() => (window.location.href = '/users')} />
        </header>

        <div className="user-create-tabs" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', padding: '34px 72px 28px', borderBottom: '1px solid #dfe6f1', color: '#159cff', gap: 64, fontWeight: 700, textTransform: 'uppercase', fontSize: 13 }}>
          <span><CalendarOutlined style={{ marginRight: 8 }} /> Учётные данные</span>
          <span><UserOutlined style={{ marginRight: 8 }} /> Персональные данные</span>
          <span><BriefcaseIcon /> РАБОЧИЙ ПРОФИЛЬ</span>
        </div>

      <Form layout="vertical" className="user-create-grid">
        <section>
          <Form.Item label="Логин" required>
            <Input placeholder="Введите логин" />
            <div className="hint-text">Латинские буквы, цифры, точка, дефис</div>
          </Form.Item>
        </section>

        <section className="personal-create-section">
          <Form.Item label="ИИН">
            <Input placeholder="12 цифр" />
          </Form.Item>
          <Form.Item label="Фамилия">
            <Input placeholder="Фамилия" />
          </Form.Item>
          <div className="two-column-form">
            <Form.Item label="Имя">
              <Input placeholder="Имя" />
            </Form.Item>
            <Form.Item label="Отчество">
              <Input placeholder="Отчество" />
            </Form.Item>
          </div>
          <Form.Item label="Пол">
            <Radio.Group>
              <Radio value="MALE">Мужской</Radio>
              <Radio value="FEMALE">Женский</Radio>
            </Radio.Group>
          </Form.Item>
        </section>

        <section className="work-create-section">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
            <Upload className="avatar-upload" maxCount={1} beforeUpload={() => false} showUploadList={false}>
              <div className="avatar-upload-box" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 100, height: 100, border: '1px solid #d9d9d9', borderRadius: 8, background: '#fafafa', color: '#8c8c8c', cursor: 'pointer' }}>
                <PictureOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                <span>Фото</span>
              </div>
            </Upload>
            <div style={{ marginLeft: 16, display: 'flex', flexDirection: 'column', fontSize: 11, color: '#8c8c8c' }}>
              <span>Фото сотрудника</span>
              <span>JPEG, PNG до 5 МБ</span>
            </div>
          </div>
          <Form.Item label="Медицинская организация">
            <Select placeholder="Выберите организацию" options={organizations.map((item) => ({ value: item.id, label: item.name }))} />
          </Form.Item>
          <Form.Item label="Отделение">
            <Select placeholder="Выберите отделение" options={departments.map((item) => ({ value: item.id, label: item.name }))} />
          </Form.Item>
          <Form.Item label="Специализация">
            <Select placeholder="Выберите специализацию" options={specializations.map((item) => ({ value: item.id, label: item.name }))} />
          </Form.Item>
          <Form.Item label="Роли">
            <Select placeholder="Выберите роль" options={roles.map((role) => ({ value: role.id, label: role.name.ru }))} />
          </Form.Item>
          <Form.Item label="Телефон">
            <Input placeholder="+7-xxx-xxx-xx" />
          </Form.Item>
          <Form.Item label="Email">
            <Input placeholder="Example@org" />
          </Form.Item>
        </section>
      </Form>

      <footer className="user-create-footer">
        <span>* - обязательное поле</span>
        <div>
          <Button onClick={() => (window.location.href = '/users')}>Отмена</Button>
          <Button type="primary" onClick={() => (window.location.href = '/users/1')}>
            Создать пользователя
          </Button>
        </div>
      </footer>
      </section>
    </main>
  );
}
