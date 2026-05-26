import { DeleteOutlined, EditOutlined, EllipsisOutlined, LockOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Input, Pagination, Tag } from 'antd';

const users = [
  ['admin', 'Администратор Системный', '0000000001'],
  ['two.factor', 'Петр Алексей Иванович', '85010130001'],
  ['org.admin', 'Касымов Нурлан Бекович', '12849983991'],
  ['forced.change', 'Сергеев Александр Сергеевич', '85010130001'],
  ['multi.profile', 'Иванов Николай Нурсултанович', '85010130001'],
  ['expired.session', 'Петров Иван Иванович', '85010130001'],
  ['superadmin', 'Администратор Супер', '85010130001']
];

export default function UserListPage() {
  return (
    <main className="page-shell legacy-users-page">
      <section className="legacy-page-title">
        <div>
          <h1>Управление пользователями</h1>
          <p>Администрирование / Пользователи</p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => (window.location.href = '/users/create')}>
          Создать пользователя
        </Button>
      </section>

      <section className="legacy-table-card">
        <div className="legacy-filter-row">
          <Input prefix={<SearchOutlined />} placeholder="Искать по логину" />
          <Input prefix={<SearchOutlined />} placeholder="Искать по ИИН" />
          <Button className="legacy-filter-button">Фильтры</Button>
          <div className="legacy-filter-spacer" />
          <Button>Сбросить</Button>
          <Button type="primary">Поиск</Button>
        </div>

        <div className="legacy-table">
          <div className="legacy-table-head">
            <span>Пользователь</span>
            <span>ИИН</span>
            <span>Статус</span>
            <span>Дата</span>
            <span>Действия</span>
          </div>
          {users.map(([login, name, iin]) => (
            <div className="legacy-user-row" key={login}>
              <div className="legacy-user-cell">
                <span className="legacy-avatar" />
                <span>
                  <strong>{login}</strong>
                  <small>{name}</small>
                </span>
              </div>
              <span>{iin}</span>
              <span>
                <Tag className="legacy-status">Активен</Tag>
              </span>
              <span>21.01.2013</span>
              <span className="legacy-actions">
                <Button icon={<EditOutlined />} onClick={() => (window.location.href = '/users/1')} />
                <Button icon={<LockOutlined />} />
                <Button danger icon={<DeleteOutlined />} />
                <Button icon={<EllipsisOutlined />} />
              </span>
            </div>
          ))}
        </div>

        <Pagination className="legacy-pagination" current={1} total={30} pageSize={10} showSizeChanger={false} />
      </section>
    </main>
  );
}
