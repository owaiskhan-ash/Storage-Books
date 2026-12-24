import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "storage-books-github/**"]),
  {
    // The 3D scene is imperative by design: React Three Fiber's useFrame callbacks write positions,
    // matrices and uniforms straight onto three.js objects every frame. Those writes are not React state,
    // so the React Compiler "immutability" rule does not apply inside src/components/scene.
    files: ["src/components/scene/**/*.{ts,tsx}"],
    rules: { "react-hooks/immutability": "off" },
  },
]);
