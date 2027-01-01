import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'prompts-conhecendoia',
    compatibilityDate: '2026-12-01',
    domains: ['prompts.conhecendoia.com.br'],
    workersDev: false,
    previewUrls: false,
    triggers: [],
    assets: { notFoundHandling: 'none' }
  }
})
