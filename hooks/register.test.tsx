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

test("another plugin's backdrop is left alone", async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const ui = await $.ui.mount({
    ...BACKDROP,
    props: { ...BACKDROP.props, plugin: 'theme-examples', scene: 'duck-pond' },
    surface: 'desktop',
  })

  expect(await ui.find({ type: 'Svg' })).toBe(undefined)
  await ui.unmount()
})
