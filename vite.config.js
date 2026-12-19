import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => {
  const offline = mode === 'offline'
  return {
    base: './',
    plugins: [react(), offline && viteSingleFile()],
    build: {
      outDir: offline ? 'offline' : 'dist',
      // Keep the 3D engine cacheable across menu and layout updates.
      rolldownOptions: offline
        ? {}
        : {
            output: {
              codeSplitting: {
                groups: [
                  { name: 'webgl', test: /three\.module\.js/ },
                  { name: 'geometry', priority: 10, test: /three\.core\.js/ },
                  { name: 'react', test: /node_modules[\\/]react(-dom)?[\\/]/ },
                ],
              },
            },
          },
    },
  }
})
