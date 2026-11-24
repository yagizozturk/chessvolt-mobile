// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierConfig = require("eslint-config-prettier");

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  {
    ignores: ["dist/*", "ios/*", "android/*", ".expo/*", "scripts/*"],
  },
  {
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      // Metro tree-shaking yapmıyor; barrel import tüm lucide ikonlarını (~2.400) bundle'a ekler.
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "lucide-react-native", message: "Import icons one by one: lucide-react-native/icons/<name>." },
          ],
        },
      ],
    },
  },
]);
