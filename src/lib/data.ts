import { LinuxCommandsData } from '@/types';
import data from '@/../public/linux-commands-data.json';

let cachedData: LinuxCommandsData | null = null;

export function getLinuxCommandsData(): LinuxCommandsData {
  if (!cachedData) {
    cachedData = data as LinuxCommandsData;
  }
  return cachedData;
}

export function getCommandsByLang(lang: string) {
  const data = getLinuxCommandsData();
  return data.commands[lang] || data.commands.en;
}

export function getTranslationsByLang(lang: string) {
  const data = getLinuxCommandsData();
  return data.translations[lang] || data.translations.en;
}

export function getAllLanguages() {
  const data = getLinuxCommandsData();
  return data.meta.languages;
}

export function getBaseUrl() {
  const data = getLinuxCommandsData();
  return data.meta.base_url;
}

export function getPdfUrl() {
  const data = getLinuxCommandsData();
  return data.meta.pdf_url;
}

