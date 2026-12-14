import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

const PLUGIN = 'cimaru-theme'
const COMMAND = 'cimaru'
const OFF_KEY = 'isOff'

// The brand manual's palette: Niebla and white by day, Azul Noche by night, Azul Cimaru for the accent.
const { theme } = makeColors({
  label: 'CIMARU',
  roles: { accent: '#0066ff', danger: '#d43d51', success: '#1f9d6b', warning: '#c98a1b', pro: '#5b5be6' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#eff6ff',
        'surface-1': '#f6faff',
        'surface-2': '#fbfdff',
        'text-primary': '#0b1f44',
        'text-secondary': '#33456a',
        'text-muted': '#506079',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#081730',
        'surface-1': '#0b1f44',
        'surface-2': '#0f264f',
        'surface-3': '#122b58',
        'text-primary': '#f6faff',
        'text-secondary': '#c8d7ee',
        'text-muted': '#9fb3d3',
      },
    },
  },
})

const BASE: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'cumbre', glass: { blur: 20, opacity: 0.68 } },
}

const LOOK: ThemeSetArgs = {
  ...BASE,
  style: {
    UserMessage: {
      color: '#ffffff',
      backgroundColor: '#005ae6',
      fill: { gradient: { angle: 135, stops: [{ color: '#0066ff', at: 0 }, { color: '#004be0', at: 1 }] } },
      radius: [18, 18, 4, 18],
    },
  },
}

async function show($: EngineInterface) {
  try {
    return await $.theme.set(LOOK)
  } catch (error) {
    // An older build takes no `style`: keep the scene and the colors.
    $.ui.log(String(error))

    return await $.theme.set(BASE)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Tema de CIMARU: "on" lo pone, "off" lo quita.',
    })

    if ((await $.store.get(OFF_KEY)) !== true) {
      await show($)
    }

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === 'off') {
      await $.store.set(OFF_KEY, true)
      await $.theme.clear()

      return { text: 'Tema de CIMARU apagado. Escribe /cimaru on para volver a ponerlo.' }
    }

    if (word !== '' && word !== 'on') {
      return { text: 'Usa /cimaru on o /cimaru off.' }
    }

    await $.store.delete(OFF_KEY)
    const set = await show($)

    return { text: set.isDrawn ? 'Tema de CIMARU puesto.' : `Tema de CIMARU guardado, pero esta ventana no lo dibuja: ${set.reason}` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    // Every plugin's backdrop comes through here: draw this one's alone.
    if (e.props.plugin !== PLUGIN || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Cumbres azules en capas con el isotipo de CIMARU" isInteractive />
  })
}
