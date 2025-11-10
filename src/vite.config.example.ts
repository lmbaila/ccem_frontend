import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Configuração de resolução de módulos
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
      '@components': path.resolve(__dirname, './components'),
      '@services': path.resolve(__dirname, './services'),
      '@utils': path.resolve(__dirname, './utils'),
      '@types': path.resolve(__dirname, './types'),
      '@hooks': path.resolve(__dirname, './hooks'),
    },
  },

  // Configuração do servidor de desenvolvimento
  server: {
    port: 5173,
    host: true, // Permite acesso externo (0.0.0.0)
    strictPort: false, // Tenta próxima porta se 5173 estiver ocupada
    
    // Proxy para API (opcional - se quiser evitar CORS em dev)
    // proxy: {
    //   '/api': {
    //     target: 'http://localhost:3000',
    //     changeOrigin: true,
    //     rewrite: (path) => path.replace(/^\/api/, '')
    //   }
    // }
  },

  // Configuração de build
  build: {
    outDir: 'dist',
    sourcemap: false, // true para debug em produção
    minify: 'esbuild', // 'terser' para minificação mais agressiva
    
    // Configuração de chunks
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['lucide-react'],
          'chart-vendor': ['recharts'],
        },
      },
    },
    
    // Limite de aviso de tamanho de chunk (em KB)
    chunkSizeWarningLimit: 1000,
  },

  // Otimização de dependências
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'axios',
      'lucide-react',
      'recharts',
    ],
  },

  // Definir variáveis globais
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
})
