import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // the api runs on 4000 (npm start in the repo root)
    proxy: {
      "/graphql": "http://localhost:4000",
      "/game/analyze": "http://localhost:4000",
      "/game/reset": "http://localhost:4000",
      // the REST endpoints, under /rest so they don't clash with the game's own paths
      "/rest/": { target: "http://localhost:4000", rewrite: (path) => path.replace(/^\/rest/, "") },
    },
  },
});
