// Illustrative prototype screens only; labels and flows do not define approved product roles or behavior.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  mockCalendarEvents,
  mockCoachSessions,
  mockGroups,
  mockMembers,
  type MockView,
} from '../data/mock-data';

type MockViewsProps = { view: MockView; onNavigate: (view: MockView) => void };

function GroupTag({ name, color }: { name: string; color: string }) {
  return (
    <span className="mock-group-tag" style={{ '--group-color': color } as React.CSSProperties}>
      {name}
    </span>
  );
}

function LoginView({ onNavigate }: Pick<MockViewsProps, 'onNavigate'>) {
  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const { t } = useTranslation();
  return (
    <div className="mock-login-wrap">
      <section className="mock-card">
        <h2>{t('login.heading')}</h2>
        <p className="mock-muted">{t('login.description')}</p>
        <div className="mock-segmented" aria-label={t('login.method')}>
          <button className={mode === 'email' ? '' : 'secondary'} onClick={() => setMode('email')}>
            {t('login.email')}
          </button>
          <button className={mode === 'phone' ? '' : 'secondary'} onClick={() => setMode('phone')}>
            {t('login.phone')}
          </button>
        </div>
        {mode === 'email' ? (
          <>
            <label>
              {t('login.emailAddress')}
              <input className="mock-input" type="email" placeholder="anna@example.pl" />
            </label>
            <label>
              {t('login.password')}
              <input className="mock-input" type="password" placeholder="••••••••" />
            </label>
          </>
        ) : (
          <>
            <label>
              {t('login.phoneNumber')}
              <input className="mock-input" type="tel" placeholder="+48 000 000 000" />
            </label>
            <p className="mock-muted">{t('login.smsNotice')}</p>
          </>
        )}
        <button className="mock-full-button" onClick={() => onNavigate('client')}>
          {t('login.submit')}
        </button>
        <p className="mock-muted mock-center">{t('login.invitation')}</p>
      </section>
    </div>
  );
}

function ClientView() {
  const [selectedDay, setSelectedDay] = useState(11);
  const { t } = useTranslation();
  const days = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'];
  return (
    <>
      <section className="mock-card mock-month-heading">
        <button className="secondary" disabled aria-label={t('client.previousMonth')}>
          ‹
        </button>
        <div>
          <h2>Styczeń 2027</h2>
          <small>
            {t('client.currentMonth')} · Anna Nowak · <GroupTag name="Fit Matki" color="#b43b72" />
          </small>
        </div>
        <button className="secondary" aria-label={t('client.nextMonth')}>
          ›
        </button>
      </section>
      <section className="mock-card">
        <h2>{t('client.schedule')}</h2>
        <div className="mock-legend">
          <span>
            <i style={{ background: '#b43b72' }} />
            Fit Matki
          </span>
          <span>
            <i style={{ background: '#967011' }} />
            Odrabianie (Stokrotki)
          </span>
          <span>
            <i className="absence-dot">×</i>
            {t('client.absence')}
          </span>
        </div>
        <div className="mock-calendar">
          {days.map((day) => (
            <span className="mock-weekday" key={day}>
              {day}
            </span>
          ))}
          {Array.from({ length: 4 }, (_, i) => (
            <span key={`empty-${i}`} />
          ))}
          {Array.from({ length: 31 }, (_, i) => {
            const day = i + 1;
            const events = mockCalendarEvents[day] ?? [];
            return (
              <button
                key={day}
                aria-label={`${day} stycznia${events.length ? `: ${events.map((event) => `${event.time} ${event.group}`).join(', ')}` : ''}`}
                className={`${selectedDay === day ? 'selected' : ''} ${events.some((event) => event.absent) ? 'has-absence' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                <b>{day}</b>
                {events.map((event) => (
                  <i
                    key={event.group}
                    className={event.absent ? 'absence-dot' : ''}
                    style={{ background: event.absent ? undefined : event.color }}
                  >
                    {event.absent ? '×' : ''}
                  </i>
                ))}
              </button>
            );
          })}
        </div>
        <div className="mock-session-row">
          <div>
            <b>pon., 11 stycznia, 18:15</b> · <GroupTag name="Fit Matki" color="#b43b72" />
            <br />
            <small>
              <span className="mock-status success">Zaplanowany</span> · trening planowy
            </small>
          </div>
          <button className="secondary">Zgłoś nieobecność</button>
        </div>
        <div className="mock-session-row">
          <div>
            <b>śr., 13 stycznia, 18:15</b> · <GroupTag name="Fit Matki" color="#b43b72" />
            <br />
            <small>
              <span className="mock-status warning">Planowana nieobecność (≥16 h)</span> · do
              odrobienia
            </small>
          </div>
          <button className="secondary">Przywróć</button>
        </div>
      </section>
      <section className="mock-card">
        <h2>Twój miesiąc</h2>
        <div className="mock-tiles">
          <div className="mock-tile primary">
            <small>Do zapłaty</small>
            <b>160 zł</b>
          </div>
          <div className="mock-tile">
            <small>Wpłacono</small>
            <b>160 zł</b>
          </div>
          <div className="mock-tile">
            <small>Do odrobienia</small>
            <b>1</b>
          </div>
          <div className="mock-tile">
            <small>Prognoza salda na kolejny miesiąc</small>
            <b className="negative">-40 zł</b>
          </div>
        </div>
        <small className="mock-muted">
          Prognoza uwzględnia zarezerwowane odrobienia. To fikcyjne dane demonstracyjne.
        </small>
      </section>
    </>
  );
}

function ProfileView() {
  return (
    <section className="mock-card">
      <div className="mock-person">
        <span className="mock-avatar">AN</span>
        <div>
          <h2>Anna Nowak</h2>
          <small>
            <GroupTag name="Fit Matki" color="#b43b72" /> · stały · anna@example.pl · +48 500 000
            100
          </small>
        </div>
      </div>
      <fieldset>
        <legend>Twoje cele i doświadczenie (opcjonalnie)</legend>
        <label>
          Co chcesz osiągnąć dzięki treningom?
          <textarea defaultValue="Chcę wrócić do regularnego ruchu i wzmocnić plecy po pracy przy biurku." />
        </label>
        <label>
          Co do tej pory trenowałaś?
          <textarea defaultValue="Kiedyś biegałam rekreacyjnie, przez ostatni rok głównie spacery i joga w domu." />
        </label>
        <label>
          Aktywność poza treningami
          <textarea defaultValue="2–3 razy w tygodniu długi spacer." />
        </label>
      </fieldset>
      <fieldset>
        <legend>Kontuzje i ograniczenia (opcjonalnie)</legend>
        <label className="mock-checkbox">
          <input type="checkbox" defaultChecked /> Zgoda na udostępnienie informacji o zdrowiu
          trenerowi.
        </label>
        <label>
          Czy masz kontuzje lub ograniczenia ruchowe?
          <textarea defaultValue="Okresowy ból lewego kolana przy głębokich przysiadach." />
        </label>
        <small className="mock-muted">Dane zdrowotne w tej makiecie są fikcyjne.</small>
      </fieldset>
      <button onClick={() => window.alert('Profil zapisany (makieta).')}>
        Zapisz profil (makieta)
      </button>
    </section>
  );
}

function DetailsView({ onNavigate }: Pick<MockViewsProps, 'onNavigate'>) {
  return (
    <section className="mock-card">
      <div className="mock-view-bar">
        <button className="secondary" onClick={() => onNavigate('client')}>
          ← Wróć do grafiku
        </button>
        <span className="mock-pill">Szczegóły treningu</span>
      </div>
      <h2>
        Trening grupowy — <GroupTag name="Stokrotki" color="#967011" />
      </h2>
      <p>
        <b>Środa, 20 stycznia 2027, 19:15</b> · cena bazowa: 40 zł
      </p>
      <div className="mock-tiles">
        <div className="mock-tile">
          <small>Zajęte miejsca</small>
          <b>4 / 6</b>
        </div>
        <div className="mock-tile">
          <small>Odrabianie</small>
          <b>Dozwolone</b>
        </div>
        <div className="mock-tile">
          <small>Do odrobienia</small>
          <b>1</b>
        </div>
      </div>
      <div className="mock-notice">
        Zwykłą nieobecność można zgłosić najpóźniej <b>16 h przed zajęciami</b>. Działania w tym
        widoku są tylko demonstracyjne.
      </div>
      <div className="mock-actions">
        <button onClick={() => window.alert('Zapisano na odrabianie (makieta).')}>
          Zapisz się na odrabianie
        </button>
        <button className="secondary">Wypisz się z treningu</button>
      </div>
    </section>
  );
}

function CoachView() {
  return (
    <>
      <section className="mock-card">
        <div className="mock-view-bar">
          <div>
            <small>Poniedziałek, 11 stycznia 2027</small>
            <h2>Dzisiejsze treningi i obłożenie</h2>
          </div>
          <span className="mock-pill">Podgląd trenera</span>
        </div>
        {mockCoachSessions.map((session) => (
          <article
            className="mock-coach-session"
            key={session.group}
            style={{ borderLeftColor: session.color }}
          >
            <b className="mock-session-time">{session.time}</b>
            <div className="mock-session-main">
              <GroupTag name={session.group} color={session.color} />
              <small>
                Limit: {session.capacity} · {session.price} zł
              </small>
              <div className="mock-progress">
                <i
                  style={{
                    width: `${(session.booked / session.capacity) * 100}%`,
                    background: session.color,
                  }}
                />
              </div>
            </div>
            <div className="mock-count">
              <b>
                {session.booked} / {session.capacity}
              </b>
              <small>uczestników</small>
            </div>
          </article>
        ))}
      </section>
      <section className="mock-card">
        <h2>Grafik kolejnego miesiąca</h2>
        <div className="mock-session-row">
          <div>
            <b>Luty 2027</b>
            <br />
            <small className="mock-muted">
              Wersja robocza — niewidoczna dla podopiecznych do czasu publikacji.
            </small>
          </div>
          <button className="secondary">Przejdź do publikacji</button>
        </div>
      </section>
    </>
  );
}

function GroupView() {
  const [inviteOpen, setInviteOpen] = useState(false);
  return (
    <section className="mock-card">
      <div className="mock-filter-pills">
        {mockGroups.map((group, index) => (
          <button
            key={group.name}
            className={index === 1 ? '' : 'secondary'}
            style={{ '--group-color': group.color } as React.CSSProperties}
          >
            {group.name}
          </button>
        ))}
      </div>
      <div className="mock-session-row">
        <div>
          <h2>
            <GroupTag name="Fit Matki" color="#b43b72" />
          </h2>
          <small>Pon i śr, 18:15 · Limit 6 osób · 3/4 opłacone</small>
        </div>
        <div className="mock-actions">
          <button onClick={() => setInviteOpen(!inviteOpen)}>+ Dodaj uczestnika</button>
          <button className="secondary">Edycja grupy</button>
        </div>
      </div>
      {inviteOpen && (
        <div className="mock-invite">
          <h3>Zaproś do grupy (makieta)</h3>
          <div className="mock-profile-grid">
            <label>
              Imię i nazwisko
              <input className="mock-input" placeholder="Janina Testowa" />
            </label>
            <label>
              Telefon
              <input className="mock-input" placeholder="+48 000 000 000" />
            </label>
          </div>
          <button>Generuj link zaproszenia</button>
        </div>
      )}
      <h3>Uczestnicy</h3>
      {mockMembers.map((member) => (
        <div className="mock-session-row" key={member.name}>
          <div className="mock-person">
            <span className="mock-avatar">{member.initials}</span>
            <div>
              <b>{member.name}</b>
              <br />
              <small>
                {member.status} · Saldo: {member.balance}
              </small>
            </div>
          </div>
          <div className="mock-actions">
            <span
              className={`mock-status ${member.payment.startsWith('Nie') ? 'warning' : 'success'}`}
            >
              {member.payment}
            </span>
            <button className="secondary">Profil</button>
          </div>
        </div>
      ))}
    </section>
  );
}

export function MockViews({ view, onNavigate }: MockViewsProps) {
  switch (view) {
    case 'login':
      return <LoginView onNavigate={onNavigate} />;
    case 'client':
      return <ClientView />;
    case 'profile':
      return <ProfileView />;
    case 'details':
      return <DetailsView onNavigate={onNavigate} />;
    case 'coach':
      return <CoachView />;
    case 'group':
      return <GroupView />;
  }
}
