import { LinuxCommandsData, CommandsData } from '@/types';
import data from '@/../public/linux-commands-data.json';
import dataWithExample from '@/../public/linux-commands-data-with-example.json';

let cachedData: LinuxCommandsData | null = null;
let cachedDataWithExample: { commands: CommandsData } | null = null;

export function getLinuxCommandsData(): LinuxCommandsData {
  if (!cachedData) {
    cachedData = data as LinuxCommandsData;
  }
  return cachedData;
}

export function getLinuxCommandsDataWithExample(): { commands: CommandsData } {
  if (!cachedDataWithExample) {
    cachedDataWithExample = dataWithExample as unknown as { commands: CommandsData };
  }
  return cachedDataWithExample;
}

export function getCommandsByLang(lang: string) {
  const data = getLinuxCommandsData();
  const dataWithExample = getLinuxCommandsDataWithExample();
  const langCommands = data.commands[lang] || data.commands.en;

  const aliasToExampleMap = new Map<string, string[]>();
  dataWithExample.commands.en.forEach((category) => {
    category.commands.forEach((cmd) => {
      if (cmd.example && cmd.example.length > 0) {
        aliasToExampleMap.set(cmd.alias, cmd.example);
      }
    });
  });

  if (lang === 'en') {
    return langCommands.map((category) => ({
      ...category,
      commands: category.commands.map((cmd) => {
        const example = aliasToExampleMap.get(cmd.alias);
        return example ? { ...cmd, example } : cmd;
      }),
    }));
  }

  return langCommands
    .map((category) => ({
      ...category,
      commands: category.commands.map((cmd) => {
        const example = aliasToExampleMap.get(cmd.alias);
        return {
          ...cmd,
          ...(example ? { example } : {}),
        };
      }),
    }))
    .filter((category) => category.commands.length > 0);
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
