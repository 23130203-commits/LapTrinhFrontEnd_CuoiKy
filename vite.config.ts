import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/vnn': {
                target: 'https://vietnamnet.vn',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/vnn/, ''),
            },
        },
    },
})
