import { defineConfig } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypeScript from 'eslint-config-next/typescript'

const layers = ['app', 'views', 'widgets', 'features', 'entities', 'shared']

const boundaries = layers.map((layer, index) => ({
  files: [`src/${layer}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        ...layers.slice(0, index).map(upper => ({
          group: [`@/${upper}/**`],
          message: `Слой ${layer} не должен зависеть от ${upper}.`,
        })),
        {
          group: ['@/views/*/**', '@/widgets/*/**', '@/features/*/**', '@/entities/*/model/**', '@/entities/*/api/**', '@/entities/*/ui/**'],
          message: 'Используйте публичный API среза. Внутри среза используйте относительный импорт.',
        },
      ],
    }],
  },
}))

export default defineConfig(nextVitals, nextTypeScript, ...boundaries)

