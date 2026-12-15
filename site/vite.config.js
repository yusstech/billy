import { defineConfig } from 'vite'
import { resolve, relative, dirname } from 'node:path'
import { readdirSync } from 'node:fs'
import { render } from './layout.js'

const root = import.meta.dirname
const entries = readdirSync(root, {recursive:true})
  .filter(file => /(^|\/)index\.html$|^review\.html$/.test(file) && !file.startsWith('node_modules/'))
  .map(file => resolve(root, file))

export default defineConfig({
  appType: 'mpa',
  plugins: [{
    name: 'billy-layout',
    transformIndexHtml: {
      order: 'pre',
      handler(html, {filename}) {
        if (filename === resolve(root, 'review.html')) return html
        const directory = relative(root, dirname(filename))
        return render(html, directory ? '/' + directory + '/' : '/')
      }
    }
  }],
  build: { rolldownOptions: { input: entries } }
})
