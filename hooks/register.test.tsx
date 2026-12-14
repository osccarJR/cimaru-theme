import { expect, test } from 'claude-code/testing'

const BACKDROP = {
  plugin: 'cimaru-theme',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { plugin: 'cimaru-theme', scene: 'cumbre', glass: { blur: 20, opacity: 0.68 } },
} as const

test('desktop and mobile windows get the scene', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })

    expect((await ui.find({ type: 'Svg' })) !== undefined).toBe(true)
    await ui.unmount()
  }
})
