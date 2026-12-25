export function defaults() {
  return {
    general: {
      silentStart: false,
    },

    example: {
      text: '',
      tags: [] as string[],
    },
  }
}

export type Settings = ReturnType<typeof defaults>
export type SettingsPatch = { [K in keyof Settings]?: Partial<Settings[K]> }

// 仅合并本次修改的字段，数组整体替换。
export function mergeSettings(current: Settings, changes: SettingsPatch): Settings {
  const next = structuredClone(current)
  for (const key of Object.keys(current) as (keyof Settings)[])
    Object.assign(next[key], changes[key])
  return next
}
