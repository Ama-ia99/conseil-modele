#!/bin/bash
# Installe le widget « conseil de modèle » dans Claude Code, pour tous les projets de ce Mac.
# Une copie est gardée dans ~/.claude/mods-perso : le widget reste quand le disque est débranché.
cd "$(dirname "$0")" || exit 1
DEST="$HOME/.claude/mods-perso"
rm -rf "$DEST" && mkdir -p "$DEST" && cp -R .claude-plugin conseil-modele "$DEST/" || exit 1
CLAUDE="$(command -v claude || ls "$HOME/.local/bin/claude" "$HOME"/.vscode/extensions/anthropic.claude-code-*/resources/native-binary/claude 2>/dev/null | tail -1)"
if [ -z "$CLAUDE" ]; then echo "Claude Code est introuvable. Installe-le, puis relance ce fichier."; exit 1; fi
"$CLAUDE" plugin marketplace remove mods-perso >/dev/null 2>&1
"$CLAUDE" plugin marketplace add "$DEST" && "$CLAUDE" plugin install conseil-modele@mods-perso &&
echo "Installé. Ferme puis rouvre VS Code."
