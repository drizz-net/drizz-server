import { createDefaultEsmPreset } from "ts-jest";

const preset = createDefaultEsmPreset({
  tsconfig: {
    // Tests live outside `src/`, so ts-jest cannot use the app `rootDir`.
    rootDir: ".",
  },
});

/** @type {import("jest").Config} */
export default {
  ...preset,
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.ts"],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
};
