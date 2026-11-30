import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Configuración de pruebas: entorno DOM para probar formularios y hooks.
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.js'],
        restoreMocks: true,
        clearMocks: true,
    },
})
