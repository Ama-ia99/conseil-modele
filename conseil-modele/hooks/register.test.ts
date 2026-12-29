import { expect, test } from 'claude-code/testing'
import { advice, kindOf, nameOf } from './register'

test('nom lisible', () => {
  expect(nameOf('claude-opus-5-5')).toBe('Opus 5.5')
  expect(nameOf('claude-sonnet-5-6')).toBe('Sonnet 5.6')
})
test('type de tâche', () => {
  expect(kindOf('https://www.youtube.com/watch?v=x Education bonhomme')).toBe('long')
  expect(kindOf('copie le mp4 dans téléchargements')).toBe('mini')
  expect(kindOf('fais-moi un titre et une description')).toBe('court')
})
test('conseil', () => {
  expect(advice('claude-opus-5-5', 'long').ok).toBe(false)
  expect(advice('claude-opus-5-6', 'long').ok).toBe(true)
  expect(advice('claude-opus-5-6', 'court').text).toContain('/model sonnet')
  expect(advice('claude-sonnet-5-6', 'court').ok).toBe(true)
  expect(advice('claude-opus-5-5', 'long').text).toBe('Opus 5.5 → tape /model opus = Opus 5.6 (tâche longue)')
  expect(advice('claude-opus-5-6', 'mini').text).toContain('/model haiku = Haiku 5.5')
  expect(kindOf('liste les fichiers du dossier')).toBe('mini')
})
