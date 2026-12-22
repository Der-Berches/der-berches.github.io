// Decimal years. Skills that start with "skill." are translated in locales/.
export const timeline = { from: 2013.5, to: 2027, ticks: [2014, 2017, 2020, 2023, 2026] };

const list = (text) => text.split(', ');

export const jobs = [
  {
    company: 'Sparrow',
    role: 'Founder & Developer',
    from: 2025.92,
    to: 2027,
    skills: list(
      'Kotlin, Kotlin Multiplatform, Compose Multiplatform, Room, Ktor, Koin, Coroutines, libsodium, Docker, PostgreSQL, Redis, GitHub Actions, detekt, skill.classifier, skill.embeddings, skill.search, Whisper, ML Kit, skill.claude',
    ),
  },
  {
    company: 'Audi Business Innovation',
    role: 'Application Architect',
    from: 2023.75,
    to: 2027,
    skills: list(
      'Android, Android Automotive, Kotlin, Compose, Kotlin Multiplatform, Ktor, Retrofit, Room, Koin, Hilt, Coroutines, Gemini, Firebase, Google Services, Adobe Analytics',
    ),
  },
  {
    company: 'ryd',
    role: 'Lead Software Developer',
    from: 2020.42,
    to: 2023.83,
    skills: list(
      'Android, Kotlin, Java, Swift, Compose, Kotlin Multiplatform, Ktor, Koin, Dagger, Bitrise, Firebase, Google Services, Adobe Analytics',
    ),
  },
  {
    company: 'HUK-COBURG',
    role: 'Lead Software Developer',
    from: 2018.25,
    to: 2020.5,
    skills: list('Android, Kotlin, Java, Xamarin, Clean Architecture, Dagger, Retrofit, Firebase, Google Services, Adobe Analytics'),
  },
  { company: 'HUK-COBURG', role: 'Software Developer', from: 2016.58, to: 2018.25, skills: ['Android'] },
  { company: 'Dell Software', role: 'Software Solutions Consultant', from: 2015.75, to: 2016.67, skills: ['Android'] },
  { company: 'ecsec', role: 'IT Consultant', from: 2014.5, to: 2015.75, skills: ['Android'] },
  { company: 'Fraunhofer IIS', role: 'Research Assistant', from: 2013.92, to: 2014.42, skills: ['Android'] },
];

export const skillGroups = {
  'group.mobile': list('Kotlin, Java, Swift, Android, Android Automotive, Compose, Kotlin Multiplatform, Compose Multiplatform, Xamarin'),
  'group.libraries': list('Ktor, Retrofit, GraphQL, Room, Koin, Hilt, Dagger, Coroutines, ReactiveX, Google Services, libsodium'),
  'group.quality': list('Clean Code, Clean Architecture, MVVM, MVI, JUnit, Mockito, Espresso, Lint, detekt, LeakCanary'),
  'group.delivery': list('Docker, PostgreSQL, Redis, Firebase, Adobe Analytics, GitHub Actions, Bitrise, Jira, Confluence, Agile'),
  'group.ai': list('skill.classifier, skill.embeddings, skill.search, Whisper, ML Kit, Gemini, skill.copilot, skill.claude'),
  'group.leadership': list('skill.team, skill.mentoring, skill.communication, skill.teamwork, skill.quality'),
};
