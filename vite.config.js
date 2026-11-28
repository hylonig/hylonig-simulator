import { defineConfig } from 'vite'
import fs from 'node:fs'

export default defineConfig({
    server: {
        host: "0.0.0.0",
        port: 8080,
        https: {
            key: fs.readFileSync('./security/localhost+3-key.pem'),
            cert: fs.readFileSync('./security/localhost+3.pem'),
        },
    },
})
