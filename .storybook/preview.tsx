import type { Preview } from '@storybook/react-vite'
import '../src/shared/ui/kit/tokens.css'

const preview: Preview = {
  globalTypes: {
    theme: { toolbar: { icon: 'contrast', items: ['light', 'dark'] } },
  },
  initialGlobals: { theme: 'light' },
  decorators: [(Story, context) => (
    <div data-pd-theme={context.globals.theme} style={{padding: 32, background:'var(--pd-paper)',color:'var(--pd-ink)',font:'var(--pd-body)'}}>
      <Story />
    </div>
  )],
}
export default preview
