# Contributing to Linux Commands Cheat Sheet

Corrections to a single command or translation are welcome. For a bug report, include the page URL, language, expected result and what you saw. If a command behaves differently on your system, include the distribution and tool version. Remove private paths, hostnames and credentials from examples and screenshots.

## Edit a command

Start with the [local setup](README.md#run-locally). Search for the command name in the file that matches your change.

| What to change | Where to edit |
| --- | --- |
| Descriptions, tutorial links, categories and page metadata | [Command catalog](public/linux-commands-data.json) |
| Shell examples and their English labels | [Examples](src/lib/examples.json) |
| Short summaries and translations of example labels | [Card text](src/lib/quick.json) |
| Extra search terms for the sample catalog | [Search hints](src/lib/hints.json) |
| Quiz questions and labels | [Question bank](src/lib/challenges.ts) and [quiz interface](src/lib/challenge-ui.json) |
| Navigation, buttons and messages | [Interface](src/lib/ui.json), [footer](src/lib/footer.json) and [course](src/lib/course.ts) |

To fix a `find` example, edit its command line under `find` in [examples.json](src/lib/examples.json). The change applies to all nine languages. If the label changes, update its key in each language’s `actions` map. Check for other examples that share the old label before removing it. Technical labels such as `IPv4` can stay untranslated.

- Write a short task summary of up to 72 characters. Use the expanded description for context, prerequisites or a useful caveat.
- Keep one to three single-line examples per command. Prefer read-only operations and disposable files. Flag distribution-specific behavior.
- Translate explanations and labels. Keep command names, flags and shell syntax intact. Use English for project documentation and code comments.
- Keep existing command names, category anchors and tutorial URLs stable. When adding a command, use the same category and position in all languages and update `meta.total_commands` and the count in the README.

The [sample catalog](src/pages/linux-commands-data-with-example.json.ts) includes only commands with search hints. Its English entries hold the example arrays for all languages. Keep this format intact and leave `dist/` out of your commits.

## Send a change

Run the checks from the repository root.

```sh
pnpm check
pnpm test
```

The tests inspect the generated pages and data without executing the shell examples. For command corrections, cite the relevant manual or upstream documentation in your pull request. For visual changes, include a screenshot of the affected layout. Keep unrelated formatting changes out of the diff.
