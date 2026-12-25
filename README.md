# Linux Commands Cheat Sheet

[Browse online](https://linux-commands.labex.io/) · [Download the PDF](https://labex.io/cheatsheets/pdf/linux-cheatsheet.pdf) · [Practice Linux commands](https://labex.io/courses/linux-basic-commands-practice-online) · [Contribute](CONTRIBUTING.md)

Look up **491 Linux commands** across 13 categories in nine languages. Each card has a short summary, one to three examples you can copy, and a link to a hands-on tutorial. For APT, Snap, Netplan and other Ubuntu administration tasks, see the [Ubuntu Commands Cheat Sheet](https://labex.io/cheatsheets/ubuntu).

Press `/` or `Ctrl+K` (`⌘K` on macOS) to search. Try a command like `find`, an option like `-mtime`, or a task like `port 8080`. Expand the summary for more detail. Press `Esc` in the search box to clear it.

[![Linux Commands Cheat Sheet homepage with search, the category index and six file command cards](docs/images/homepage.png)](https://linux-commands.labex.io/)

## Quick reference

| Category | Task | Example |
| --- | --- | --- |
| [Files and directories](https://linux-commands.labex.io/#files) | Find text files under the current directory | `find . -name '*.txt'` |
| [Text processing](https://linux-commands.labex.io/#text) | Find warnings regardless of case | `grep -i 'warning' *.log` |
| [System monitoring](https://linux-commands.labex.io/#monitor) | Find processes listening on TCP port 8080 | `lsof -nP -iTCP:8080 -sTCP:LISTEN` |
| [Users and permissions](https://linux-commands.labex.io/#users) | Print your user ID | `id -u` |
| [Networking](https://linux-commands.labex.io/#network) | Show IP addresses by interface | `ip -br addr` |
| [Disks and filesystems](https://linux-commands.labex.io/#disk) | List active swap devices and files | `swapon --show` |
| [Archives](https://linux-commands.labex.io/#archives) | List an archive without extracting it | `tar -tf docs.tar.gz` |
| [Processes](https://linux-commands.labex.io/#processes) | Find process IDs by exact name | `pgrep -x nginx` |
| [Configuration](https://linux-commands.labex.io/#config) | List failed systemd units | `systemctl --failed` |
| [Packages](https://linux-commands.labex.io/#packages) | Read package details on Debian or Ubuntu | `apt show nginx` |
| [Scripting](https://linux-commands.labex.io/#scripts) | Check a Bash script for syntax errors | `bash -n script.sh` |
| [Backups](https://linux-commands.labex.io/#backup) | List the contents of a dump backup | `restore -tf backup.dump` |
| [Other utilities](https://linux-commands.labex.io/#other) | Search manual page names and descriptions | `man -k copy` |

Examples use Bash syntax. Tools and options vary by distribution. Check paths, device names and permissions before running a command, especially one that changes files or system settings.

## Languages

[English](https://linux-commands.labex.io/) · [中文](https://linux-commands.labex.io/zh) · [日本語](https://linux-commands.labex.io/ja) · [한국어](https://linux-commands.labex.io/ko) · [Русский](https://linux-commands.labex.io/ru) · [Español](https://linux-commands.labex.io/es) · [Français](https://linux-commands.labex.io/fr) · [Português](https://linux-commands.labex.io/pt) · [Deutsch](https://linux-commands.labex.io/de)

## Run locally

Use Node.js 24 and the pnpm version pinned in [package.json](package.json). Local development requires no Cloudflare account or environment file.

```sh
git clone https://github.com/labex-labs/linux-cheatsheet.git
cd linux-cheatsheet
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4321](http://localhost:4321/). Astro renders the full reference as static HTML. Search, copying and theme selection run in the browser with TypeScript.

| Command | Purpose |
| --- | --- |
| `pnpm check` | Check Astro and TypeScript |
| `pnpm test` | Build the site and verify all nine languages, search, links and metadata |
| `pnpm build` | Write the static site to `dist/` |
| `pnpm preview --port 8790` | Build and serve a [local Workers preview](http://localhost:8790/) with Wrangler |

## Contributing

Found an incorrect flag, a broken link or a translation that could be clearer? [Open an issue](https://github.com/labex-labs/linux-cheatsheet/issues/new) or follow the [contribution guide](CONTRIBUTING.md) to send a fix.

## License

The source code, documentation and command data are available under the [MIT License](LICENSE). DM Sans is distributed under the [SIL Open Font License 1.1](public/fonts/dm-sans-OFL.txt).

LabEx branding, logos and course artwork are excluded from the MIT license, including where they appear in screenshots. Third-party marks belong to their respective owners.
