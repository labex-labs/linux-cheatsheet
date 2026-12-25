import type { Locale } from './data'

export const COURSE = {
  baseUrl: 'https://labex.io',
  alias: 'linux-basic-commands-practice-online',
  cover: '/course-covers/linux-basic-commands-practice-online.png',
};

export const COURSE_I18N: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    description: string;
    meta: string;
    learners: string;
  }
> = {
  en: {
    eyebrow: 'Free Hands-On Course',
    title: 'Linux Commands Practice Online',
    description:
      'Hands-on practice for the most commonly used Linux commands in the LabEx online playground.',
    meta: 'Beginner • Certificate',
    learners: '51,907 learners',
  },
  zh: {
    eyebrow: '免费实操课程',
    title: 'Linux 命令在线练习',
    description:
      '在 LabEx 在线实验环境中动手练习最常用的 Linux 命令。',
    meta: '入门 • 含证书',
    learners: '51,907 学员',
  },
  ja: {
    eyebrow: '無料の実践コース',
    title: 'Linux コマンド実践オンライン',
    description:
      'LabEx のオンライン環境で、よく使う Linux コマンドを実践的に練習できます。',
    meta: '初級 • 修了証付き',
    learners: '51,907人受講',
  },
  ko: {
    eyebrow: '무료 실습 강좌',
    title: 'Linux 명령어 온라인 실습',
    description:
      'LabEx 온라인 환경에서 가장 자주 쓰는 Linux 명령어를 직접 연습할 수 있습니다.',
    meta: '입문 • 수료증 제공',
    learners: '수강생 51,907명',
  },
  ru: {
    eyebrow: 'Бесплатный практикум',
    title: 'Практика команд Linux онлайн',
    description:
      'Практикуйте самые востребованные команды Linux в онлайн-среде LabEx.',
    meta: 'Начальный • С сертификатом',
    learners: '51 907 учащихся',
  },
  es: {
    eyebrow: 'Curso práctico gratis',
    title: 'Práctica de Comandos Linux Online',
    description:
      'Practica los comandos de Linux más usados en el entorno online de LabEx.',
    meta: 'Principiante • Certificado',
    learners: '51,907 estudiantes',
  },
  fr: {
    eyebrow: 'Cours pratique gratuit',
    title: 'Pratique des Commandes Linux en Ligne',
    description:
      "Entraînez-vous aux commandes Linux les plus utilisées dans l'environnement en ligne LabEx.",
    meta: 'Débutant • Certificat',
    learners: '51 907 apprenants',
  },
  pt: {
    eyebrow: 'Curso prático grátis',
    title: 'Prática de Comandos Linux Online',
    description:
      'Pratique os comandos Linux mais usados no ambiente online da LabEx.',
    meta: 'Iniciante • Certificado',
    learners: '51.907 alunos',
  },
  de: {
    eyebrow: 'Kostenloser Praxiskurs',
    title: 'Linux-Befehle online üben',
    description:
      'Üben Sie die wichtigsten Linux-Befehle direkt im Online-Playground von LabEx.',
    meta: 'Einsteiger • Zertifikat',
    learners: '51.907 Lernende',
  },
};
