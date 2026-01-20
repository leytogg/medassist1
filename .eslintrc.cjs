module.exports = {
  root: true,
  env: { es2021: true },
  overrides: [
    {
      files: ["backend/**/*.js"],
      env: { node: true },
      globals: { process: 'readonly' }
    },
    {
      files: ["frontend/**/*.js", "frontend/**/*.jsx"],
      env: { browser: true },
    }
  ],
  extends: ["eslint:recommended", "plugin:react/recommended"],
  parserOptions: { ecmaVersion: "latest", sourceType: "module" },
  settings: { react: { version: "detect" } },
  rules: { "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }] }
};
