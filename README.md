# Linux Commands Cheat Sheet

[Browse online](https://linux-commands.labex.io/) · [Download the PDF](https://labex.io/cheatsheets/pdf/linux-cheatsheet.pdf) · [Practice Linux commands](https://labex.io/courses/linux-basic-commands-practice-online) · [Contribute](CONTRIBUTING.md)

Look up **491 Linux commands** across 13 categories in nine languages. Each card has a short summary, one to three examples you can copy, and a link to a hands-on tutorial. For APT, Snap, Netplan and other Ubuntu administration tasks, see the [Ubuntu Commands Cheat Sheet](https://labex.io/cheatsheets/ubuntu).

Press `/` or `Ctrl+K` (`⌘K` on macOS) to search. Try a command like `find`, an option like `-mtime`, or a task like `port 8080`. Expand the summary for more detail. Press `Esc` in the search box to clear it.

[![Linux Commands Cheat Sheet homepage with search, Play Quiz, the category index and six file command cards](docs/images/homepage.png)](https://linux-commands.labex.io/)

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

Use Node.js 24 and the pnpm version pinned in [package.json](package.json). The reference runs without a Cloudflare account or environment file.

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
| `pnpm test` | Build and test all nine languages, search, links, metadata and the quiz |
| `pnpm build` | Write the static site to `dist/` |
| `pnpm preview` | Build and serve a [local Workers preview](http://localhost:8790/) with Wrangler |

## Linux quiz

Select **Play Quiz** to see the all-time top ten. Press **Start game** to start the clock. Answer ten questions with the buttons or keys 1–3. Each correct answer earns one point. Faster times break ties. All languages share the same questions, which rotate at midnight UTC. A round in progress keeps its original questions.

After finishing, review mistakes and see where your score would place. Posting is optional and displays your nickname and a flag if Cloudflare can estimate your country or region. The leaderboard stores the country code and omits the IP address. Searching for a supported command also offers three practice questions outside the rankings.

### Local preview

For a local game preview, generate a local secret once and start Wrangler. The Astro dev server also forwards game calls to this preview on port 8790.

```sh
test -f .dev.vars || (umask 077 && node -e "console.log('GAME_SECRET='+require('node:crypto').randomBytes(32).toString('hex'))" > .dev.vars)
pnpm preview
```

### Worker configuration

Wrangler simulates `GAME_KV` locally. Production uses `LINUX_COMMANDS_GAME_KV`. Set a separate random `GAME_SECRET` of at least 32 characters on the Worker before the first deployment.

- The Worker signs game tickets, checks answers and measures time between the start and finish requests. Network latency at those two boundaries can affect the result. Tickets expire after 15 minutes. Zero scores and runs under 2.5 seconds are ineligible.
- An anonymous HttpOnly cookie renews for one year when a game starts. Clearing cookies or switching browsers creates a new identity. This casual game cannot guarantee one entry per person or globally single-use tickets.
- Only submitted personal bests that qualify for the top ten write to KV. Scores have no expiration. A successful write replaces the superseded personal best or displaced tenth place.
- Each edge location caches the top ten for five minutes. A miss reads sorted key metadata in pages of 32 until ten distinct players are found or the list ends. Concurrent submissions and propagation delays can temporarily change rankings. Expanding the list requires no additional request.

## Contributing

Found an incorrect flag, a broken link or a translation that could be clearer? [Open an issue](https://github.com/labex-labs/linux-cheatsheet/issues/new) or follow the [contribution guide](CONTRIBUTING.md) to send a fix.

## License

The source code, documentation and command data are available under the [MIT License](LICENSE). DM Sans is distributed under the [SIL Open Font License 1.1](public/fonts/dm-sans-OFL.txt).

LabEx branding, logos and course artwork are excluded from the MIT license, including where they appear in screenshots. Third-party marks belong to their respective owners. The [sharing image](public/linux-commands-open-graph.png) features Tux by Larry Ewing, via [SVG Logos](https://github.com/gilbarbara/logos).
