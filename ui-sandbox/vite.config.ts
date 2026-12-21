import fs from "fs"
import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { viteSingleFile } from "vite-plugin-singlefile"

// VITE_PAGE=<Name> builds one page instead of the MV&G sample: src/pages/<Name>.tsx
// (git-ignored Studio pages) or src/mvg/shell15/<Name>.tsx. Only that page is bundled.
const pageName = process.env.VITE_PAGE
const pageFile = pageName
  ? [`src/pages/${pageName}.tsx`, `src/mvg/shell15/${pageName}.tsx`]
      .map(p => path.resolve(__dirname, p))
      .find(p => fs.existsSync(p))
  : path.resolve(__dirname, "src/no-page.tsx")
if (!pageFile) throw new Error(`VITE_PAGE=${pageName}: no such page in src/pages or src/mvg/shell15`)

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: [
      { find: /^@page$/, replacement: pageFile },
      { find: "@", replacement: path.resolve(__dirname, "./src") },
    ],
  },
})
