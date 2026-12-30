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
  const { t } = useTranslation();
  return (
    <div className="mock-login-wrap">
      <section className="mock-card">
        <h2>{t('login.heading')}</h2>
        <p className="mock-muted">
          Zaloguj się przez Microsoft Entra External ID (Google lub Microsoft). Pierwsze logowanie
          wymaga konta z zaproszenia z dokładnie tym samym zweryfikowanym adresem e-mail.
        </p>
        <div className="mock-actions" style={{ flexDirection: 'column', gap: '0.5rem' }}>
          <button className="mock-full-button" onClick={() => onNavigate('client')}>
            Kontynuuj przez Google
          </button>
          <button className="mock-full-button secondary" onClick={() => onNavigate('client')}>
            Kontynuuj przez Microsoft
          </button>
        </div>
        <p className="mock-muted mock-center">
          Zaproszenia wygasają po 7 dniach. Brak logowania hasłem i SMS w wersji startowej.
        </p>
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
            Stokrotki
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
              <span className="mock-status warning">Planowana nieobecność (≥16 h)</span> · rezerwacja
              pakietu przywrócona
            </small>
          </div>
          <button className="secondary">Wycofaj nieobecność</button>
        </div>
      </section>
      <section className="mock-card">
        <h2>Twój pakiet</h2>
        <div className="mock-tiles">
          <div className="mock-tile primary">
            <small>Pozostało w pakiecie</small>
            <b>6 / 8</b>
          </div>
          <div className="mock-tile">
            <small>Ważny do</small>
            <b>30.06.2027</b>
          </div>
          <div className="mock-tile">
            <small>Zakres</small>
            <b>Grupowe</b>
          </div>
          <div className="mock-tile">
            <small>Status płatności</small>
            <b>Potwierdzona</b>
          </div>
        </div>
        <small className="mock-muted">
          Pakiet obowiązuje 6 miesięcy od potwierdzenia płatności (Europe/Warsaw). Brak salda
          miesięcznego i odrabiania w wersji startowej.
        </small>
      </section>
    </>
  );
}

function ProfileView() {
  const [withdrawalRequested, setWithdrawalRequested] = useState(false);
  return (
    <section className="mock-card">
      <div className="mock-person">
        <span className="mock-avatar">AN</span>
        <div>
          <h2>Anna Nowak</h2>
          <small>
            <GroupTag name="Fit Matki" color="#b43b72" /> · ACTIVE · rola: USER · anna@example.pl ·
            +48 500 000 100
          </small>
        </div>
      </div>
      <fieldset>
        <legend>Twoje ustawienia</legend>
        <div className="mock-profile-grid">
          <label>
            Nazwa wyświetlana
            <input className="mock-input" defaultValue="Anna Nowak" />
          </label>
          <label>
            Telefon (opcjonalnie)
            <input className="mock-input" type="tel" defaultValue="+48 500 000 100" />
          </label>
          <label>
            Motyw
            <select className="mock-input" defaultValue="system">
              <option value="system">System</option>
              <option value="light">Jasny</option>
              <option value="dark">Ciemny</option>
            </select>
          </label>
          <label>
            Język
            <select className="mock-input" defaultValue="pl">
              <option value="pl">Polski</option>
              <option value="en">English</option>
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Historia i plan (tylko do odczytu — wpisuje administrator)</legend>
        <p className="mock-muted">
          <b>Wcześniejsze treningi:</b> Kiedyś biegałam rekreacyjnie, przez ostatni rok głównie
          spacery i joga w domu.
        </p>
        <p className="mock-muted">
          <b>Cel programu:</b> Wzmocnienie pleców i powrót do regularnego ruchu.
        </p>
      </fieldset>
      <fieldset>
        <legend>Zgoda na notatki o kontuzjach / ograniczeniach</legend>
        <p className="mock-muted">
          Treść notatek widzi i edytuje wyłącznie administrator. Status zgody:{' '}
          <b>{withdrawalRequested ? 'Wycofanie oczekuje na decyzję' : 'Aktywna'}</b>.
        </p>
        {!withdrawalRequested && (
          <button className="secondary" onClick={() => setWithdrawalRequested(true)}>
            Poproś o wycofanie zgody
          </button>
        )}
      </fieldset>
      <button onClick={() => window.alert('Ustawienia profilu zapisane (makieta).')}>
        Zapisz ustawienia (makieta)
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
        <b>Środa, 20 stycznia 2027, 19:15</b> · strefa Europe/Warsaw
      </p>
      <div className="mock-tiles">
        <div className="mock-tile">
          <small>Zajęte miejsca</small>
          <b>4 / 6</b>
        </div>
        <div className="mock-tile">
          <small>Pokrycie pakietem</small>
          <b>Przypisano</b>
        </div>
        <div className="mock-tile">
          <small>Twoja rezerwacja</small>
          <b>Aktywna</b>
        </div>
      </div>
      <div className="mock-notice">
        Nieobecność zgłoszoną najpóźniej <b>16 h przed zajęciami</b> przywraca rezerwację pakietu.
        Użytkownicy nie zapisują się samodzielnie na zajęcia.
      </div>
      <p className="mock-muted">
        <b>Uczestnicy (bez statusów innych osób):</b> Anna Nowak, Katarzyna Nowak, Marta
        Wiśniewska, Ewa Kowalska
      </p>
      <div className="mock-actions">
        <button className="secondary">Zgłoś nieobecność</button>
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
          <span className="mock-pill">Panel ADMIN</span>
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
                Limit: {session.capacity} ·{' '}
                {session.covered ? 'Pokryte pakietami' : 'Uwaga: brak pokrycia'}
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
        <h2>Alerty administratora</h2>
        <div className="mock-session-row">
          <div>
            <b>Fit Matki — 18:15</b>
            <br />
            <small className="mock-muted">
              1 uczestnik nie ma przypisanego pakietu na nadchodzące zajęcia.
            </small>
          </div>
          <span className="mock-status warning">Brak pokrycia</span>
        </div>
        <div className="mock-session-row">
          <div>
            <b>Kolejka e-mail (DLQ)</b>
            <br />
            <small className="mock-muted">
              Wyczerpano ponowienia dla 1 powiadomienia o odwołaniu.
            </small>
          </div>
          <button className="secondary">Ponów</button>
        </div>
      </section>
      <section className="mock-card">
        <h2>Grafik kolejnego miesiąca</h2>
        <div className="mock-session-row">
          <div>
            <b>Luty 2027</b>
            <br />
            <small className="mock-muted">
              Wersja robocza — niewidoczna dla użytkowników do czasu publikacji.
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
          <small>Pon i śr, 18:15 · Limit 6 osób (zakres 3–8)</small>
        </div>
        <div className="mock-actions">
          <button onClick={() => setInviteOpen(!inviteOpen)}>+ Zaproś użytkownika</button>
          <button className="secondary">Edycja grupy</button>
        </div>
      </div>
      {inviteOpen && (
        <div className="mock-invite">
          <h3>Nowe zaproszenie (nie przypisuje grupy automatycznie)</h3>
          <div className="mock-profile-grid">
            <label>
              E-mail (wymagany)
              <input className="mock-input" type="email" placeholder="janina@example.pl" />
            </label>
            <label>
              Rola (niezmienna po utworzeniu)
              <select className="mock-input" defaultValue="USER">
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>
          </div>
          <div className="mock-actions">
            <button>Wyślij e-mail z zaproszeniem</button>
            <button className="secondary">Kopiuj link (WhatsApp)</button>
          </div>
        </div>
      )}
      <h3>Członkowie</h3>
      {mockMembers.map((member) => (
        <div className="mock-session-row" key={member.name}>
          <div className="mock-person">
            <span className="mock-avatar">{member.initials}</span>
            <div>
              <b>{member.name}</b>
              <br />
              <small>
                {member.status} · Pakiet: {member.packageRemaining} (ważny do {member.packageExpiry}
                )
              </small>
            </div>
          </div>
          <div className="mock-actions">
            <span
              className={`mock-status ${member.packageRemaining.startsWith('0') ? 'warning' : 'success'}`}
            >
              {member.invitationStatus}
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
