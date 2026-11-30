import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { loadEnv } from 'vite'

const raiz = process.cwd()
const plantilla = path.join(raiz, 'src/firebase/firebase-messaging-sw.template.js')
const destino = path.join(raiz, 'public/firebase-messaging-sw.js')

const variables = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
]

const entorno = loadEnv('development', raiz, 'VITE_FIREBASE_')
const faltantes = variables.filter((nombre) => !entorno[nombre])

if (faltantes.length) {
    throw new Error(`Faltan variables en .env: ${faltantes.join(', ')}`)
}

let contenido = await readFile(plantilla, 'utf8')
for (const nombre of variables) {
    contenido = contenido.replaceAll(`__${nombre}__`, entorno[nombre])
}

await writeFile(destino, contenido, 'utf8')
console.log('public/firebase-messaging-sw.js generado desde VITE_FIREBASE_*')
