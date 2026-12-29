import { atom, read, update } from 'claude-code'
import type { EngineInterface as Engine, Register } from 'claude-code'

import type { Kind } from '../types'

const kindA = atom({ plugin: 'conseil-modele', key: 'kind' } as const, 'long' as Kind)
const modelA = atom({ plugin: 'conseil-modele', key: 'model' } as const, '')

// shortcut: keyword guess on the prompt, no model call (free); widen the list if advice misses
const LONG = /remake|montage|storyboard|planche|chapitre|rendu|render|vid[ée]o|\bscript|go\b|continue|lien|youtube\.com|youtu\.be|tout le reste|projet|skill|workflow|refai/i
const MINI = /^(liste|lister|renomme|ouvre|montre|affiche|copie|d[ée]place|supprime|efface|combien|o[uù] est|c'est quoi|traduis|reformule)\b/i
export const kindOf = (text: string): Kind => (LONG.test(text) || text.length > 400 ? 'long' : MINI.test(text.trim()) && text.length < 120 ? 'mini' : 'court')
const PICK: Record<Kind, [string, string, string]> = { long: ['Opus 5.6', 'opus', 'tâche longue'], court: ['Sonnet 5.6', 'sonnet', 'petite tâche'], mini: ['Haiku 5.5', 'haiku', 'tâche minuscule'] }

export const nameOf = (m: string) => {
  const s = m.toLowerCase()
  const fam = s.includes('opus') ? 'Opus' : s.includes('sonnet') ? 'Sonnet' : s.includes('haiku') ? 'Haiku' : s.includes('fable') ? 'Fable' : m
  const v = /(\d)[-.](\d)/.exec(s)
  return v ? `${fam} ${v[1]}.${v[2]}` : fam
}

export const advice = (model: string, kind: Kind) => {
  const n = nameOf(model)
  const [want, cmd, label] = PICK[kind]
  if (n === want) return { ok: true, text: `${n} : bon choix (${label})` }
  return { ok: false, text: `${n} → tape /model ${cmd} = ${want} (${label})` }
}

// consigne donnée à Claude : voyage avec le widget, sans dépendre du CLAUDE.md de l'ordinateur
export const CONSIGNE = `# Conseil de modèle
L'utilisatrice ne sait pas quel modèle choisir. Au début de chaque nouvelle tâche, comparer le modèle actif à la tâche :
tâche longue (remake, montage, storyboard, rendu, gros code) : Opus 5.6, /model opus ; petite tâche (1 à 5 min) : Sonnet 5.6, /model sonnet ; tâche minuscule (lister, ouvrir, renommer, copier) : Haiku 5.5, /model haiku. Si Opus 5.5 est actif, conseiller de le quitter.
Si le modèle ne convient pas, mettre UNE ligne en haut de la réponse puis faire la tâche sans attendre : "🔁 Modèle : tu es sur X, tape /model ... = Y (type de tâche)". S'il convient, ne rien dire. Pas deux fois pour la même tâche.`

async function refresh($: Engine) {
  const m = await $.session.model()
  await update($, modelA, () => m)
  const a = advice(m, await read($, kindA))
  $.ui.status(`${a.ok ? '✅' : '🔁'} ${a.text}`)
}

export const register: Register = on => {

  on('prompt.compose', async ($, e, next) => {
    const r = await next(e)
    return { sections: [...r.sections, { id: 'conseil-modele:consigne', text: CONSIGNE, scope: 'session' as const }] }
  })

  on('session.start', async ($, e, next) => {
    const r = await next(e)
    await refresh($)
    return r
  })

  on('prompt.submit', async ($, e, next) => {
    if (!e.text.trim().startsWith('/')) await update($, kindA, () => kindOf(e.text))
    await refresh($)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const m = await read($, modelA)
    if (!m) return next(e)
    const a = advice(m, await read($, kindA))
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box gap="sm">
        <Text color={a.ok ? 'success' : 'warning'}>{a.ok ? '✅' : '🔁'} Modèle : {a.text}</Text>
      </Box>
    )
  })
}
