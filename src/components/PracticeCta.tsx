import Image from 'next/image';

type SupportedLang = 'en' | 'zh' | 'ja' | 'ko' | 'ru' | 'es' | 'fr' | 'pt' | 'de';

const COURSE = {
  baseUrl: 'https://labex.io',
  alias: 'linux-basic-commands-practice-online',
  cover: '/course-covers/linux-basic-commands-practice-online.png',
};

const COURSE_I18N: Record<
  SupportedLang,
  {
    eyebrow: string;
    title: string;
    description: string;
    meta: string;
    cta: string;
  }
> = {
  en: {
    eyebrow: 'Featured Course',
    title: 'Linux Commands Practice Online',
    description:
      'Hands-on practice for the most commonly used Linux commands in the LabEx online playground.',
    meta: 'Beginner • Free • 51,907 learners • Certificate',
    cta: 'Start This Course',
  },
  zh: {
    eyebrow: '精选课程',
    title: 'Linux 命令在线练习',
    description:
      '在 LabEx 在线实验环境中动手练习最常用的 Linux 命令。',
    meta: '入门 • 免费 • 51,907 学员 • 含证书',
    cta: '开始学习',
  },
  ja: {
    eyebrow: '注目のコース',
    title: 'Linux コマンド実践オンライン',
    description:
      'LabEx のオンライン環境で、よく使う Linux コマンドを実践的に練習できます。',
    meta: '初級 • 無料 • 51,907人受講 • 修了証付き',
    cta: 'コースを始める',
  },
  ko: {
    eyebrow: '추천 코스',
    title: 'Linux 명령어 온라인 실습',
    description:
      'LabEx 온라인 환경에서 가장 자주 쓰는 Linux 명령어를 직접 연습할 수 있습니다.',
    meta: '입문 • 무료 • 수강생 51,907명 • 수료증 제공',
    cta: '코스 시작하기',
  },
  ru: {
    eyebrow: 'Рекомендуемый курс',
    title: 'Практика команд Linux онлайн',
    description:
      'Практикуйте самые востребованные команды Linux в онлайн-среде LabEx.',
    meta: 'Начальный • Бесплатно • 51,907 учащихся • С сертификатом',
    cta: 'Начать курс',
  },
  es: {
    eyebrow: 'Curso Destacado',
    title: 'Práctica de Comandos Linux Online',
    description:
      'Practica los comandos de Linux más usados en el entorno online de LabEx.',
    meta: 'Principiante • Gratis • 51,907 estudiantes • Certificado',
    cta: 'Empezar el curso',
  },
  fr: {
    eyebrow: 'Cours À La Une',
    title: 'Pratique des Commandes Linux en Ligne',
    description:
      "Entraînez-vous aux commandes Linux les plus utilisées dans l'environnement en ligne LabEx.",
    meta: 'Débutant • Gratuit • 51,907 apprenants • Certificat',
    cta: 'Commencer ce cours',
  },
  pt: {
    eyebrow: 'Curso Em Destaque',
    title: 'Prática de Comandos Linux Online',
    description:
      'Pratique os comandos Linux mais usados no ambiente online da LabEx.',
    meta: 'Iniciante • Grátis • 51.907 alunos • Certificado',
    cta: 'Começar o curso',
  },
  de: {
    eyebrow: 'Empfohlener Kurs',
    title: 'Linux-Befehle online üben',
    description:
      'Üben Sie die wichtigsten Linux-Befehle direkt im Online-Playground von LabEx.',
    meta: 'Einsteiger • Kostenlos • 51.907 Lernende • Zertifikat',
    cta: 'Kurs starten',
  },
};

interface PracticeCtaProps {
  lang: string;
}

export function PracticeCta({ lang }: PracticeCtaProps) {
  const copy = COURSE_I18N[(lang as SupportedLang) || 'en'] ?? COURSE_I18N.en;
  const courseUrl =
    lang === 'en'
      ? `${COURSE.baseUrl}/courses/${COURSE.alias}`
      : `${COURSE.baseUrl}/${lang}/courses/${COURSE.alias}`;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      <div className="overflow-hidden rounded-2xl border border-[#2e7eee]/12 bg-gradient-to-r from-white via-[#f8fbff] to-[#eef5ff] shadow-sm shadow-blue-100/40">
        <div className="grid items-stretch gap-0 md:grid-cols-[280px_minmax(0,1fr)]">
          <div className="relative flex h-full items-center overflow-hidden bg-[#dceff0] p-3 sm:p-4">
            <div className="relative aspect-[35/18] w-full overflow-hidden rounded-xl">
              <Image
                src={COURSE.cover}
                alt={copy.title}
                width={1400}
                height={720}
                className="h-full w-full object-cover"
                sizes="(max-width: 768px) 100vw, 280px"
                unoptimized
              />
            </div>
          </div>

          <div className="px-5 py-5 sm:px-6 sm:py-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1e6ede]">
                  {copy.eyebrow}
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight">
                  {copy.title}
                </h2>
                <p className="mt-2 max-w-3xl text-sm text-gray-600 leading-6">
                  {copy.description}
                </p>
              </div>
              <a
                href={courseUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2e7eee] to-[#1e6ede] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:from-[#1e6ede] hover:to-[#2e7eee] hover:shadow-md hover:shadow-blue-200/50 whitespace-nowrap"
              >
                <span>{copy.cta}</span>
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h4m0 0v4m0-4-8 8"
                  />
                </svg>
              </a>
            </div>

            <div className="mt-4 border-t border-gray-200/70 pt-4 text-sm text-gray-500">
              <span>{copy.meta}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
