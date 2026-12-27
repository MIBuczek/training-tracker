import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      brand: 'Bardzo Ludzki Trener',
      tagline: 'Your training. Your rhythm.',
      demoBadge: 'Demo · fictional data',
      lightTheme: '☀ Light',
      darkTheme: '☾ Dark',
      language: 'Language',
      navigation: 'Demo view selector',
      footer: '“Bardzo Ludzki Trener” interface demo. No backend or real accounts.',
      views: {
        login: 'Sign in',
        client: 'Trainee',
        profile: 'Profile',
        details: 'Training',
        coach: 'Coach',
        group: 'Group',
      },
      login: {
        heading: 'Sign in',
        description: 'Choose how to sign in to your account.',
        method: 'Sign-in method',
        email: 'Email',
        phone: 'Phone',
        emailAddress: 'Email address',
        password: 'Password',
        phoneNumber: 'Phone number',
        smsNotice: 'Demo only — no SMS codes are sent.',
        submit: 'Sign in (demo)',
        invitation:
          'New here? Registration is available through an invitation link from your coach.',
      },
      client: {
        previousMonth: 'Previous month',
        nextMonth: 'Next month',
        currentMonth: 'Current month',
        schedule: 'My schedule',
        absence: 'Planned absence',
      },
    },
  },
  pl: {
    translation: {
      brand: 'Bardzo Ludzki Trener',
      tagline: 'Twoje treningi. Twój rytm.',
      demoBadge: 'Makieta · dane fikcyjne',
      lightTheme: '☀ Jasny',
      darkTheme: '☾ Ciemny',
      language: 'Język',
      navigation: 'Przełącznik widoków makiety',
      footer: 'Makieta interfejsu „Bardzo Ludzki Trener”. Bez backendu i rzeczywistych kont.',
      views: {
        login: 'Logowanie',
        client: 'Podopieczny',
        profile: 'Profil',
        details: 'Trening',
        coach: 'Trener',
        group: 'Grupa',
      },
      login: {
        heading: 'Zaloguj się',
        description: 'Wybierz sposób logowania do swojego panelu.',
        method: 'Sposób logowania',
        email: 'E-mail',
        phone: 'Telefon',
        emailAddress: 'Adres e-mail',
        password: 'Hasło',
        phoneNumber: 'Numer telefonu',
        smsNotice: 'Makieta demonstracyjna — nie wysyła kodów SMS.',
        submit: 'Zaloguj się (makieta)',
        invitation: 'Pierwszy raz? Rejestracja odbywa się przez link zaproszenia od trenera.',
      },
      client: {
        previousMonth: 'Poprzedni miesiąc',
        nextMonth: 'Następny miesiąc',
        currentMonth: 'Bieżący miesiąc',
        schedule: 'Mój grafik',
        absence: 'Planowana nieobecność',
      },
    },
  },
} as const;

void i18n.use(initReactI18next).init({
  resources,
  lng: 'pl',
  fallbackLng: 'pl',
  interpolation: { escapeValue: false },
});

export default i18n;
