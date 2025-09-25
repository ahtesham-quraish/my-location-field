import { defineConfig } from 'tsup'

export default defineConfig({
  clean: true,
  dts: true,
  entry: ['src/index.ts'],
  external: ['react', 'leaflet', '@payloadcms/ui'],
  format: ['esm', 'cjs'],
  outDir: 'dist',
  sourcemap: true,
  target: 'esnext',
})
