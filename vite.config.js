import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: resolve(__dirname, "index.html"),
        about: resolve(__dirname, "about.html"),
        programs: resolve(__dirname, "programs.html"),
        principal: resolve(__dirname, "principal.html"),
        notices: resolve(__dirname, "notices.html"),
        gallery: resolve(__dirname, "gallery.html"),
        admissions: resolve(__dirname, "admissions.html"),
        contact: resolve(__dirname, "contact.html")
      }
    }
  }
});
