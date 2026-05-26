import { CalendarOutlined, FileDoneOutlined, HeartFilled, MedicineBoxFilled, TeamOutlined } from '@ant-design/icons';
import NotificationsPage from './NotificationsPage';

const stats = [
  { icon: <TeamOutlined />, label: 'Всего пациентов', value: '2,847', delta: '+12,5%', tone: 'good' },
  { icon: <CalendarOutlined />, label: 'Приёмов сегодня', value: '89', delta: '+8,5%', tone: 'good' },
  { icon: <FileDoneOutlined />, label: 'Активных Записей', value: '1,234', delta: '-3,1%', tone: 'bad' },
  { icon: <HeartFilled />, label: 'Процедур Выполнено', value: '567', delta: '+15,3%', tone: 'good' }
];

const patients = [
  ['Петров Иван Сергеевич', '45 лет', '09:30', 'На приёме', 'green'],
  ['Сидорова Мария Александровна', '37 лет', '08:30', 'Ожидание', 'orange'],
  ['Козлов Дмитрий Петрович', '25 лет', '12:30', 'Завершён', 'blue'],
  ['Морозова Елена Викторовна', '56 лет', '10:00', 'Ожидание', 'orange'],
  ['Морозова Елена Викторовна', '56 лет', '10:00', 'Ожидание', 'orange']
];

const appointments = [
  ['Новиков А. В.', 'Врач: Иванова А. С.', '11:00', 'Терапия'],
  ['Васильева О. П.', 'Врач: Смирнов П. И.', '11:30', 'Кардиология'],
  ['Федоров М. С.', 'Врач: Иванова А. С.', '12:00', 'Терапия'],
  ['Сергеев Б. С.', 'Врач: Смирнов П. И.', '09:30', 'Кардиология']
];

export default function DashboardPage({
  showNotifications,
  onToggleNotifications
}: {
  showNotifications?: boolean;
  onToggleNotifications?: (val: boolean) => void;
}) {
  if (showNotifications) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-frame">
          <NotificationsPage
            isEmbedded={true}
            onBack={() => {
              if (onToggleNotifications) {
                onToggleNotifications(false);
              }
              window.history.replaceState({}, '', window.location.pathname);
            }}
          />
        </section>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <section className="dashboard-frame">
        <header className="dashboard-header" style={{ position: 'relative' }}>
          <div>
            <h1>Панель управления</h1>
            <p>Добро пожаловать в медицинскую информационную систему</p>
          </div>
        </header>

        <div className="dashboard-stats">
          {stats.map((stat) => (
            <article className="dashboard-stat" key={stat.label}>
              <span className="dashboard-stat-icon">{stat.icon}</span>
              <span className={`stat-delta ${stat.tone}`}>{stat.delta}</span>
              <div>
                <small>{stat.label}</small>
                <strong>{stat.value}</strong>
              </div>
            </article>
          ))}
        </div>

        <div className="dashboard-panels">
          <section className="dashboard-card">
            <div className="dashboard-card-head">
              <h2>Текущие пациенты</h2>
              <span>Вт, 28 Апр</span>
              <CalendarOutlined />
            </div>
            <div className="patient-list">
              {patients.map(([name, age, time, status, tone]) => (
                <div className="patient-row" key={`${name}-${time}-${status}`}>
                  <span className="patient-avatar" />
                  <div>
                    <strong>{name}</strong>
                    <small>{age}</small>
                  </div>
                  <span className="patient-time">{time}</span>
                  <span className={`patient-status ${tone}`}>{status}</span>
                </div>
              ))}
            </div>
            <a href="/users">Показать всех пациентов</a>
          </section>

          <section className="dashboard-card">
            <div className="dashboard-card-head">
              <h2>Предстоящие приёмы</h2>
            </div>
            <div className="appointment-list">
              {appointments.map(([name, doctor, time, type]) => (
                <div className="appointment-row" key={`${name}-${time}`}>
                  <div>
                    <strong>{name}</strong>
                    <small>{doctor}</small>
                  </div>
                  <span>{time}</span>
                  <b>{type}</b>
                </div>
              ))}
            </div>
            <a href="/dashboard">Показать все приёмы</a>
          </section>
        </div>

        <div className="dashboard-actions">
          <a href="/users/create">
            <TeamOutlined />
            <span>Новый пациент</span>
          </a>
          <a href="/dashboard">
            <CalendarOutlined />
            <span>Записать на приём</span>
          </a>
          <a href="/dashboard">
            <MedicineBoxFilled />
            <span>Создать документ</span>
          </a>
          <a href="/dashboard">
            <HeartFilled />
            <span>Назначить процедуру</span>
          </a>
        </div>
      </section>
    </main>
  );
}
