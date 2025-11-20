#!/usr/bin/env python3
"""
独立脚本：导出 Linux Commands Cheat Sheet 数据为 JSON 文件
只包含数据获取和 JSON 导出功能，不涉及 HTML/README 生成
"""

import json
import requests
from collections import OrderedDict
from datetime import datetime


LANG_MAP = {
    "en": "English",
    "zh": "简体中文",
    "ja": "日本語",
    "ko": "한국어",
    "ru": "Русский",
    "es": "Español",
    "fr": "Français",
    "pt": "Português",
    "de": "Deutsch",
}


CATEGORY_TRANSLATIONS = {
    "Basic File and Directory Operations": {
        "en": "Basic File and Directory Operations",
        "zh": "基本文件和目录操作",
        "ja": "基本的なファイルとディレクトリ操作",
        "ko": "기본 파일 및 디렉토리 작업",
        "ru": "Основные операции с файлами и каталогами",
        "es": "Operaciones básicas de archivos y directorios",
        "fr": "Opérations de base sur les fichiers et répertoires",
        "pt": "Operações básicas de arquivos e diretórios",
        "de": "Grundlegende Datei- und Verzeichnisoperationen",
    },
    "Text Processing and Editing": {
        "en": "Text Processing and Editing",
        "zh": "文本处理和编辑",
        "ja": "テキスト処理と編集",
        "ko": "텍스트 처리 및 편집",
        "ru": "Обработка и редактирование текста",
        "es": "Procesamiento y edición de texto",
        "fr": "Traitement et édition de texte",
        "pt": "Processamento e edição de texto",
        "de": "Textverarbeitung und -bearbeitung",
    },
    "System Monitoring and Management": {
        "en": "System Monitoring and Management",
        "zh": "系统监控和管理",
        "ja": "システム監視と管理",
        "ko": "시스템 모니터링 및 관리",
        "ru": "Мониторинг и управление системой",
        "es": "Monitoreo y gestión del sistema",
        "fr": "Surveillance et gestion du système",
        "pt": "Monitoramento e gerenciamento do sistema",
        "de": "Systemüberwachung und -verwaltung",
    },
    "User and Permission Management": {
        "en": "User and Permission Management",
        "zh": "用户和权限管理",
        "ja": "ユーザーと権限管理",
        "ko": "사용자 및 권한 관리",
        "ru": "Управление пользователями и правами доступа",
        "es": "Gestión de usuarios y permisos",
        "fr": "Gestion des utilisateurs et des permissions",
        "pt": "Gerenciamento de usuários e permissões",
        "de": "Benutzer- und Berechtigungsverwaltung",
    },
    "Networking and Communication": {
        "en": "Networking and Communication",
        "zh": "网络和通信",
        "ja": "ネットワーキングと通信",
        "ko": "네트워킹 및 통신",
        "ru": "Сеть и коммуникации",
        "es": "Redes y comunicaciones",
        "fr": "Réseau et communication",
        "pt": "Rede e comunicação",
        "de": "Netzwerk und Kommunikation",
    },
    "Disk and File System Utilities": {
        "en": "Disk and File System Utilities",
        "zh": "磁盘和文件系统工具",
        "ja": "ディスクとファイルシステムユーティリティ",
        "ko": "디스크 및 파일 시스템 유틸리티",
        "ru": "Утилиты для дисков и файловых систем",
        "es": "Utilidades de disco y sistema de archivos",
        "fr": "Utilitaires de disque et de système de fichiers",
        "pt": "Utilitários de disco e sistema de arquivos",
        "de": "Festplatten- und Dateisystem-Utilities",
    },
    "Compression and Archiving": {
        "en": "Compression and Archiving",
        "zh": "压缩和归档",
        "ja": "圧縮とアーカイブ",
        "ko": "압축 및 아카이빙",
        "ru": "Сжатие и архивирование",
        "es": "Compresión y archivado",
        "fr": "Compression et archivage",
        "pt": "Compactação e arquivamento",
        "de": "Komprimierung und Archivierung",
    },
    "Process Management": {
        "en": "Process Management",
        "zh": "进程管理",
        "ja": "プロセス管理",
        "ko": "프로세스 관리",
        "ru": "Управление процессами",
        "es": "Gestión de procesos",
        "fr": "Gestion des processus",
        "pt": "Gerenciamento de processos",
        "de": "Prozessverwaltung",
    },
    "System Configuration and Settings": {
        "en": "System Configuration and Settings",
        "zh": "系统配置和设置",
        "ja": "システム設定と構成",
        "ko": "시스템 구성 및 설정",
        "ru": "Конфигурация и настройки системы",
        "es": "Configuración y ajustes del sistema",
        "fr": "Configuration et paramètres du système",
        "pt": "Configuração e configurações do sistema",
        "de": "Systemkonfiguration und -einstellungen",
    },
    "Package Management": {
        "en": "Package Management",
        "zh": "软件包管理",
        "ja": "パッケージ管理",
        "ko": "패키지 관리",
        "ru": "Управление пакетами",
        "es": "Gestión de paquetes",
        "fr": "Gestion des paquets",
        "pt": "Gerenciamento de pacotes",
        "de": "Paketverwaltung",
    },
    "Scripting and Programming": {
        "en": "Scripting and Programming",
        "zh": "脚本和编程",
        "ja": "スクリプトとプログラミング",
        "ko": "스크립팅 및 프로그래밍",
        "ru": "Скрипты и программирование",
        "es": "Scripting y programación",
        "fr": "Scripting et programmation",
        "pt": "Scripting e programação",
        "de": "Skripterstellung und Programmierung",
    },
    "Backup and Compression": {
        "en": "Backup and Compression",
        "zh": "备份和压缩",
        "ja": "バックアップと圧縮",
        "ko": "백업 및 압축",
        "ru": "Резервное копирование и сжатие",
        "es": "Respaldo y compresión",
        "fr": "Sauvegarde et compression",
        "pt": "Backup e compactação",
        "de": "Sicherung und Komprimierung",
    },
    "Miscellaneous Utilities": {
        "en": "Miscellaneous Utilities",
        "zh": "杂项工具",
        "ja": "その他のユーティリティ",
        "ko": "기타 유틸리티",
        "ru": "Различные утилиты",
        "es": "Utilidades varias",
        "fr": "Utilitaires divers",
        "pt": "Utilitários diversos",
        "de": "Verschiedene Utilities",
    },
}


TRANSLATIONS = {
    "en": {
        "title": "Linux Commands Cheat Sheet PDF - {year} | LabEx",
        "description": "A full list of essential Linux commands with detailed explanations and examples. Download the best linux commands cheat sheet PDF for beginners and advanced users.",
        "keywords": "Linux commands, Linux cheat sheet, linux commands cheat sheet pdf, command-line guide, Linux tips, Linux reference, Linux tutorials",
        "og_title": "Linux Commands Cheat Sheet PDF - {year} | LabEx",
        "og_description": "A full list of essential Linux commands with detailed explanations and examples. Download the best linux commands cheat sheet PDF for beginners and advanced users.",
        "twitter_title": "Linux Commands Cheat Sheet PDF - {year} | LabEx",
        "twitter_description": "A comprehensive Linux commands cheat sheet with detailed explanations and examples. Download the best linux commands reference PDF for beginners and advanced users.",
        "h1": "Linux Commands Cheat Sheet",
        "h1_sub": "A clean and minimal guide to {total_commands} Linux commands",
        "download_pdf": "Download PDF",
        "add_to_bookmarks": "Add to Bookmarks",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. All rights reserved.",
        "readme_command": "Command",
        "readme_description": "Description",
    },
    "zh": {
        "title": "Linux 命令大全速查表 PDF - {year} | LabEx",
        "description": "一份包含详细解释和示例的 Linux 命令大全。为初学者和高级用户提供最佳的 Linux 命令速查表 PDF 下载。",
        "keywords": "Linux 命令，Linux 速查表，linux 命令速查表 pdf, 命令行指南，Linux 技巧，Linux 参考，Linux 教程",
        "og_title": "Linux 命令大全速查表 PDF - {year} | LabEx",
        "og_description": "一份包含详细解释和示例的 Linux 命令大全。为初学者和高级用户提供最佳的 Linux 命令速查表 PDF 下载。",
        "twitter_title": "Linux 命令大全速查表 PDF - {year} | LabEx",
        "twitter_description": "一份包含详细解释和示例的综合性 Linux 命令速查表。为初学者和高级用户提供最佳的 Linux 命令参考 PDF 下载。",
        "h1": "Linux 命令大全速查表",
        "h1_sub": "一份包含 {total_commands} 个 Linux 命令的极简指南",
        "download_pdf": "下载 PDF",
        "add_to_bookmarks": "添加到书签",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. 版权所有。",
        "readme_command": "命令",
        "readme_description": "描述",
    },
    "ja": {
        "title": "Linux コマンドチートシート PDF - {year} | LabEx",
        "description": "詳細な説明と例を含む必須 Linux コマンドの完全なリスト。初心者から上級者向けの最高の Linux コマンドチートシート PDF をダウンロードしてください。",
        "keywords": "Linux コマンド，Linux チートシート，linux コマンド チートシート pdf, コマンドラインガイド，Linux ヒント，Linux リファレンス，Linux チュートリアル",
        "og_title": "Linux コマンドチートシート PDF - {year} | LabEx",
        "og_description": "詳細な説明と例を含む必須 Linux コマンドの完全なリスト。初心者から上級者向けの最高の Linux コマンドチートシート PDF をダウンロードしてください。",
        "twitter_title": "Linux コマンドチートシート PDF - {year} | LabEx",
        "twitter_description": "詳細な説明と例を含む包括的な Linux コマンドチートシート。初心者から上級者向けの最高の Linux コマンドリファレンス PDF をダウンロードしてください。",
        "h1": "Linux コマンドチートシート",
        "h1_sub": "{total_commands} 個の Linux コマンドをまとめたクリーンでミニマルなガイド",
        "download_pdf": "PDF をダウンロード",
        "add_to_bookmarks": "ブックマークに追加",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. 無断複写・転載を禁じます。",
        "readme_command": "コマンド",
        "readme_description": "説明",
    },
    "ko": {
        "title": "리눅스 명령어 치트 시트 PDF - {year} | LabEx",
        "description": "자세한 설명과 예제가 포함된 필수 리눅스 명령어 전체 목록. 초보자와 고급 사용자를 위한 최고의 리눅스 명령어 치트 시트 PDF 를 다운로드하세요。",
        "keywords": "리눅스 명령어, 리눅스 치트 시트, 리눅스 명령어 치트 시트 pdf, 명령줄 가이드, 리눅스 팁, 리눅스 참조, 리눅스 튜토리얼",
        "og_title": "리눅스 명령어 치트 시트 PDF - {year} | LabEx",
        "og_description": "자세한 설명과 예제가 포함된 필수 리눅스 명령어 전체 목록. 초보자와 고급 사용자를 위한 최고의 리눅스 명령어 치트 시트 PDF 를 다운로드하세요。",
        "twitter_title": "리눅스 명령어 치트 시트 PDF - {year} | LabEx",
        "twitter_description": "자세한 설명과 예제가 포함된 포괄적인 리눅스 명령어 치트 시트. 초보자와 고급 사용자를 위한 최고의 리눅스 명령어 참조 PDF 를 다운로드하세요。",
        "h1": "리눅스 명령어 치트 시트",
        "h1_sub": "{total_commands}개의 리눅스 명령어에 대한 깔끔하고 최소한의 가이드",
        "download_pdf": "PDF 다운로드",
        "add_to_bookmarks": "북마크에 추가",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. 모든 권리 보유.",
        "readme_command": "명령어",
        "readme_description": "설명",
    },
    "ru": {
        "title": "Шпаргалка по командам Linux PDF - {year} | LabEx",
        "description": "Полный список основных команд Linux с подробными объяснениями и примерами. Скачайте лучшую шпаргалку по командам Linux в формате PDF для начинающих и опытных пользователей.",
        "keywords": "Команды Linux, шпаргалка Linux, шпаргалка по командам linux pdf, руководство по командной строке, советы по Linux, справочник по Linux, уроки по Linux",
        "og_title": "Шпаргалка по командам Linux PDF - {year} | LabEx",
        "og_description": "Полный список основных команд Linux с подробными объяснениями и примерами. Скачайте лучшую шпаргалку по командам Linux в формате PDF для начинающих и опытных пользователей.",
        "twitter_title": "Шпаргалка по командам Linux PDF - {year} | LabEx",
        "twitter_description": "Подробная шпаргалка по командам Linux с подробными объяснениями и примерами. Скачайте лучший справочник по командам Linux в формате PDF для начинающих и опытных пользователей.",
        "h1": "Шпаргалка по командам Linux",
        "h1_sub": "Краткое и минималистичное руководство по {total_commands} командам Linux",
        "download_pdf": "Скачать PDF",
        "add_to_bookmarks": "Добавить в закладки",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. Все права защищены.",
        "readme_command": "Команда",
        "readme_description": "Описание",
    },
    "es": {
        "title": "Hoja de trucos de comandos de Linux PDF - {year} | LabEx",
        "description": "Una lista completa de comandos esenciales de Linux con explicaciones y ejemplos detallados. Descargue la mejor hoja de trucos de comandos de Linux en PDF para principiantes y usuarios avanzados.",
        "keywords": "Comandos de Linux, hoja de trucos de Linux, hoja de trucos de comandos de linux pdf, guía de línea de comandos, consejos de Linux, referencia de Linux, tutoriales de Linux",
        "og_title": "Hoja de trucos de comandos de Linux PDF - {year} | LabEx",
        "og_description": "Una lista completa de comandos esenciales de Linux con explicaciones y ejemplos detallados. Descargue la mejor hoja de trucos de comandos de Linux en PDF para principiantes y usuarios avanzados.",
        "twitter_title": "Hoja de trucos de comandos de Linux PDF - {year} | LabEx",
        "twitter_description": "Una completa hoja de trucos de comandos de Linux con explicaciones y ejemplos detallados. Descargue la mejor referencia de comandos de Linux en PDF para principiantes y usuarios avanzados.",
        "h1": "Hoja de trucos de comandos de Linux",
        "h1_sub": "Una guía limpia y mínima de {total_commands} comandos de Linux",
        "download_pdf": "Descargar PDF",
        "add_to_bookmarks": "Añadir a marcadores",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. Todos los derechos reservados.",
        "readme_command": "Comando",
        "readme_description": "Descripción",
    },
    "fr": {
        "title": "Aide-mémoire des commandes Linux PDF - {year} | LabEx",
        "description": "Une liste complète des commandes Linux essentielles avec des explications et des exemples détaillés. Téléchargez le meilleur aide-mémoire des commandes Linux en PDF pour les débutants et les utilisateurs avancés.",
        "keywords": "Commandes Linux, aide-mémoire Linux, aide-mémoire commandes linux pdf, guide de ligne de commande, astuces Linux, référence Linux, tutoriels Linux",
        "og_title": "Aide-mémoire des commandes Linux PDF - {year} | LabEx",
        "og_description": "Une liste complète des commandes Linux essentielles avec des explications et des exemples détaillés. Téléchargez le meilleur aide-mémoire des commandes Linux en PDF pour les débutants et les utilisateurs avancés.",
        "twitter_title": "Aide-mémoire des commandes Linux PDF - {year} | LabEx",
        "twitter_description": "Un aide-mémoire complet des commandes Linux avec des explications et des exemples détaillés. Téléchargez la meilleure référence de commandes Linux en PDF pour les débutants et les utilisateurs avancés.",
        "h1": "Aide-mémoire des commandes Linux",
        "h1_sub": "Un guide propre et minimal pour {total_commands} commandes Linux",
        "download_pdf": "Télécharger le PDF",
        "add_to_bookmarks": "Ajouter aux favoris",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. Tous droits réservés.",
        "readme_command": "Commande",
        "readme_description": "Description",
    },
    "pt": {
        "title": "Folha de dicas de comandos do Linux PDF - {year} | LabEx",
        "description": "Uma lista completa de comandos essenciais do Linux com explicações e exemplos detalhados. Baixe a melhor folha de dicas de comandos do Linux em PDF para iniciantes e usuários avançados.",
        "keywords": "Comandos do Linux, folha de dicas do Linux, folha de dicas de comandos do linux pdf, guia de linha de comando, dicas do Linux, referência do Linux, tutoriais do Linux",
        "og_title": "Folha de dicas de comandos do Linux PDF - {year} | LabEx",
        "og_description": "Uma lista completa de comandos essenciais do Linux com explicações e exemplos detalhados. Baixe a melhor folha de dicas de comandos do Linux em PDF para iniciantes e usuários avançados.",
        "twitter_title": "Folha de dicas de comandos do Linux PDF - {year} | LabEx",
        "twitter_description": "Uma folha de dicas abrangente de comandos do Linux com explicações e exemplos detallados. Baixe a melhor referência de comandos do Linux em PDF para iniciantes e usuários avançados.",
        "h1": "Folha de dicas de comandos do Linux",
        "h1_sub": "Um guia limpo e mínimo para {total_commands} comandos do Linux",
        "download_pdf": "Baixar PDF",
        "add_to_bookmarks": "Adicionar aos Favoritos",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. Todos os direitos reservados.",
        "readme_command": "Comando",
        "readme_description": "Descrição",
    },
    "de": {
        "title": "Linux-Befehle Spickzettel PDF - {year} | LabEx",
        "description": "Eine vollständige Liste der wichtigsten Linux-Befehle mit detaillierten Erklärungen und Beispielen. Laden Sie den besten Linux-Befehle-Spickzettel als PDF für Anfänger und Fortgeschrittene herunter.",
        "keywords": "Linux-Befehle, Linux-Spickzettel, linux-befehle spickzettel pdf, Kommandozeilen-Anleitung, Linux-Tipps, Linux-Referenz, Linux-Tutorials",
        "og_title": "Linux-Befehle Spickzettel PDF - {year} | LabEx",
        "og_description": "Eine vollständige Liste der wichtigsten Linux-Befehle mit detaillierten Erklärungen und Beispielen. Laden Sie den besten Linux-Befehle-Spickzettel als PDF für Anfänger und Fortgeschrittene herunter.",
        "twitter_title": "Linux-Befehle Spickzettel PDF - {year} | LabEx",
        "twitter_description": "Ein umfassender Linux-Befehle-Spickzettel mit detaillierten Erklärungen und Beispielen. Laden Sie die beste Linux-Befehlsreferenz als PDF für Anfänger und Fortgeschrittene herunter.",
        "h1": "Linux-Befehle Spickzettel",
        "h1_sub": "Eine saubere und minimale Anleitung zu {total_commands} Linux-Befehlen",
        "download_pdf": "PDF herunterladen",
        "add_to_bookmarks": "Zu Lesezeichen hinzufügen",
        "copyright": "&copy; {year} <a href='https://labex.io'>LabEx</a>. Alle Rechte vorbehalten.",
        "readme_command": "Befehl",
        "readme_description": "Beschreibung",
    },
}


def fetch_commands_from_api(lang="en"):
    """
    从 API 获取指定语言的命令数据
    
    Args:
        lang: 语言代码，默认为 "en"
    
    Returns:
        命令列表，每个命令包含 category, name, alias, link, description
    """
    url = "https://labex.io/api/v2/courses/linux-commands-cheatsheet/labs"
    if lang != "en":
        url += f"?lang={lang}"
    print(f"Fetching commands from {url}...")
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        api_data = response.json()
    except requests.exceptions.RequestException as e:
        print(f"Error fetching data from API: {e}")
        return []

    commands = []
    for stage in api_data.get("stages", []):
        category = stage.get("name")
        for lab in stage.get("labs", []):
            lab_name = lab.get("name")
            lab_alias = lab.get("alias")

            if not all([lab_name, lab_alias]):
                continue

            command_name = ""
            # 解析命令名称，仅针对英文
            if lang == "en":
                command_parts = lab_name.split()
                if len(command_parts) > 1 and command_parts[0] == "Linux":
                    command_name = command_parts[1]
                else:
                    command_name = lab_name
            
            # 生成链接
            if lang == "en":
                lab_link = f"https://labex.io/tutorials/{lab_alias}"
            else:
                lab_link = f"https://labex.io/{lang}/tutorials/{lab_alias}"

            commands.append(
                {
                    "category": category,
                    "name": command_name,
                    "alias": lab_alias,
                    "link": lab_link,
                    "description": lab.get("description"),
                }
            )
    return commands


def generate_json(commands_by_lang, all_langs=None, year=None, output_file="linux-commands-data.json"):
    """
    生成结构化的 JSON 文件
    
    Args:
        commands_by_lang: 按语言组织的命令字典
        all_langs: 所有支持的语言列表
        year: 年份
        output_file: 输出文件名
    
    Returns:
        生成的 JSON 文件路径
    """
    if year is None:
        year = datetime.now().year
    if all_langs is None:
        all_langs = ["en", "zh", "ja", "ko", "ru", "es", "fr", "pt", "de"]
    
    # 计算命令总数（使用英文作为基准）
    total_commands = len(commands_by_lang.get("en", []))
    
    # 准备格式化后的翻译文本
    formatted_translations = {}
    for lang in all_langs:
        t_original = TRANSLATIONS.get(lang, TRANSLATIONS["en"])
        t_formatted = {}
        for key, value in t_original.items():
            if isinstance(value, str):
                t_formatted[key] = value.format(year=year, total_commands=total_commands)
            else:
                t_formatted[key] = value
        formatted_translations[lang] = t_formatted
    
    # 准备按语言组织的命令数据，保持 API 返回的原始顺序
    commands_data = {}
    for lang in all_langs:
        commands = commands_by_lang.get(lang, [])
        # 使用 OrderedDict 保持分类的顺序，使用英文 category 作为 key
        categories = OrderedDict()
        for cmd in commands:
            category_en = cmd.get("category", "Uncategorized")
            if category_en not in categories:
                categories[category_en] = []
            # 按照 commands 列表的顺序添加命令，保持原始顺序
            categories[category_en].append({
                "name": cmd.get("name", ""),
                "alias": cmd.get("alias", ""),
                "link": cmd.get("link", ""),
                "description": cmd.get("description", ""),
            })
        
        # 转换为列表格式，保持原始顺序（不排序），使用翻译后的 category 名称
        commands_list = []
        for category_en, cmd_list in categories.items():
            # 将英文 category 翻译成对应语言
            category_translated = CATEGORY_TRANSLATIONS.get(category_en, {}).get(lang, category_en)
            commands_list.append({
                "category": category_translated,
                "commands": cmd_list  # 保持原始顺序，不排序
            })
        
        commands_data[lang] = commands_list
    
    # 构建完整的 JSON 结构
    json_data = {
        "meta": {
            "generated_at": datetime.now().isoformat(),
            "year": year,
            "total_commands": total_commands,
            "languages": all_langs,
            "base_url": "https://linux-commands.labex.io",
            "pdf_url": "https://cdn.jsdelivr.net/gh/labex-labs/files/pdf/linux-commands-cheatsheet.pdf",
            "version": "1.0"
        },
        "translations": formatted_translations,
        "commands": commands_data,
        "language_map": LANG_MAP
    }
    
    # 写入 JSON 文件，使用格式化输出
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(json_data, f, ensure_ascii=False, indent=2)
    
    print(f"JSON file generated: {output_file}")
    return output_file


def main():
    """主函数：获取数据并生成 JSON 文件"""
    languages = ["en", "zh", "ja", "ko", "ru", "es", "fr", "pt", "de"]
    commands_by_lang = {}
    current_year = datetime.now().year

    print("=" * 60)
    print("Linux Commands Cheat Sheet - JSON Export")
    print("=" * 60)
    print()

    # 1. 获取英文版本作为基准
    print("Step 1: Fetching English commands as baseline...")
    english_commands = fetch_commands_from_api("en")
    alias_to_name_map = {cmd["alias"]: cmd["name"] for cmd in english_commands}
    commands_by_lang["en"] = english_commands
    print(f"Found {len(english_commands)} English commands\n")

    # 2. 获取其他语言版本
    print("Step 2: Fetching commands for other languages...")
    for lang in languages:
        if lang == "en":
            continue
        print(f"  - Fetching {lang} ({LANG_MAP.get(lang, lang)})...")
        lang_commands = fetch_commands_from_api(lang)
        # 使用英文的命令名称
        for cmd in lang_commands:
            cmd["name"] = alias_to_name_map.get(cmd["alias"], cmd["alias"])
        commands_by_lang[lang] = lang_commands
        print(f"    Found {len(lang_commands)} commands")
    print()

    # 3. 生成 JSON 文件
    print("Step 3: Generating JSON file...")
    output_file = generate_json(
        commands_by_lang,
        all_langs=languages,
        year=current_year
    )

    print()
    print("=" * 60)
    print("Export completed successfully!")
    print(f"Output file: {output_file}")
    print("=" * 60)


if __name__ == "__main__":
    main()

