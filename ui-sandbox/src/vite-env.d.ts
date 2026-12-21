/// <reference types="vite/client" />

// The page picked with VITE_PAGE (see vite.config.ts); null when none is set.
declare module '@page' {
  const Page: React.ComponentType | null
  export default Page
}
