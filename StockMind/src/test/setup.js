import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Las animaciones no aportan a las pruebas y dejan nodos en el DOM al cerrar.
vi.mock('motion/react', () => ({
    motion: new Proxy({}, { get: (_, etiqueta) => etiqueta }),
    AnimatePresence: ({ children }) => children,
}))

// jsdom no habilita localStorage con un archivo válido en este entorno.
const almacenLocal = new Map()
Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
        getItem: (clave) => almacenLocal.get(clave) ?? null,
        setItem: (clave, valor) => almacenLocal.set(clave, String(valor)),
        removeItem: (clave) => almacenLocal.delete(clave),
        clear: () => almacenLocal.clear(),
    },
})

// Vitest no expone hooks globales, así que limpiamos el DOM explícitamente.
afterEach(() => {
    cleanup()
    almacenLocal.clear()
})
