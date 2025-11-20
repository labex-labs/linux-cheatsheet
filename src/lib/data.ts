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
  const langCommands = data.commands[lang] || data.commands.en;
  
  // 如果是英文版本，直接返回
  if (lang === 'en') {
    return langCommands;
  }
  
  // 对于其他语言，从英文版本获取 example 字段
  const englishCommands = data.commands.en;
  
  // 创建一个 alias 到 example 的映射
  const aliasToExampleMap = new Map<string, string[]>();
  englishCommands.forEach((category) => {
    category.commands.forEach((cmd) => {
      if (cmd.example && cmd.example.length > 0) {
        aliasToExampleMap.set(cmd.alias, cmd.example);
      }
    });
  });
  
  // 为其他语言的命令添加 example 字段
  return langCommands.map((category) => ({
    ...category,
    commands: category.commands.map((cmd) => {
      const example = aliasToExampleMap.get(cmd.alias);
      return example ? { ...cmd, example } : cmd;
    }),
  }));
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

