import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/MindWeave/', // <--- УБЕДИТЕСЬ, ЧТО ИМЯ РЕПОЗИТОРИЯ ПРАВИЛЬНОЕ
});