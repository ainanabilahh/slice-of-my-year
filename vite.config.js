import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// Relative paths, so the build also works from a subfolder
export default defineConfig({ base: './', plugins: [svelte()] });
