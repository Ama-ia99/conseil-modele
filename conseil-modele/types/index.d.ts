export type Kind = 'long' | 'court' | 'mini'

declare module 'claude-code' {
  interface PluginState {
    'conseil-modele': { kind: Kind; model: string }
  }
}
