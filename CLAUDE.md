@AGENTS.md

## Nur in Claude Code

- **Mod „lazi-cockpit“:** Rechts neben dem Chat zeigt ein Bereich das AI-Hub-Budget, die letzten Projekte und
  Werke mit ihrem Freigabestatus und nützliche Links. Er öffnet sich beim Start, sobald das Fenster breit genug
  ist, sonst mit `/lazi`. Der Code liegt in `mods/lazi-cockpit/`; eingeschaltet wird er über
  `.claude/settings.json`.
  > 💡 **Mod** – eine Erweiterung, die Claude Code selbst verändert: neue Bereiche, Befehle oder Reaktionen auf
  > Ereignisse. Skills ändern, was ich *weiß*; ein Mod ändert, was du *siehst*.
- `/init-project` startet die Einrichtung dieses Ordners (Skill `init-project`).
- Den MCP-Server `lazi` beim ersten Mal anmelden: `/mcp` → `lazi` → *Authenticate*.
