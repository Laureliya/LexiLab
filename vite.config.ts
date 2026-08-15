import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "/LexiLab/",
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/@firebase/auth")) return "firebase-auth";
          if (id.includes("node_modules/@firebase/firestore")) return "firebase-firestore";
          if (id.includes("node_modules/@firebase")) return "firebase-core";
          if (id.includes("node_modules/firebase")) return "firebase-entry";
          if (id.includes("node_modules/react")) return "react-vendor";
          if (id.includes("node_modules/lucide-react")) return "icons";
        },
      },
    },
  },
});