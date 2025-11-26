export interface Command {
  name: string;
  alias: string;
  link: string;
  description: string;
  example?: string[];
}

export interface Category {
  category: string;
  commands: Command[];
}

export interface CommandsData {
  [lang: string]: Category[];
}

export interface Translations {
  [lang: string]: {
    title: string;
    description: string;
    keywords: string;
    og_title: string;
    og_description: string;
    twitter_title: string;
    twitter_description: string;
    h1: string;
    h1_sub: string;
    download_pdf: string;
    add_to_bookmarks: string;
    more_cheatsheets: string;
    copyright: string;
    readme_command: string;
    readme_description: string;
    example: string;
    practice_text: string;
  };
}

export interface Meta {
  generated_at: string;
  year: number;
  total_commands: number;
  languages: string[];
  base_url: string;
  pdf_url: string;
  version: string;
}

export interface LinuxCommandsData {
  meta: Meta;
  translations: Translations;
  commands: CommandsData;
}

