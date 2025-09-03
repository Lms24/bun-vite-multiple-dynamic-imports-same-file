import { defineConfig } from "vite";
import path from "node:path";
import url from "node:url";

const minimalLoadConfigPlugin = async () => {
  console.log("minimalLoadConfigPlugin");
  const config = await loadConfig();
  console.log("some.config.js:", config);
  return {
    name: "minimal-load-config-plugin",
  };
};

async function loadConfig() {
  const configFile = path.join(process.cwd(), "some.config.js");
  try {
    const configModule = await import(
      `${url.pathToFileURL(configFile).href}?ts=${Date.now()}`
    );

    return configModule?.default || {};
  } catch (e) {
    console.warn("[minimalLoadConfigPlugin] Couldn't load some.config.js:");
    throw e; // to make the error apparent
  }
}

export default defineConfig({
  plugins: [
    // adding this plugin more than once will cause the error:
    minimalLoadConfigPlugin(),
    minimalLoadConfigPlugin(),

    // awaiting one of the plugin functions causes the error to disappear:
    // await minimalLoadConfigPlugin(),
    // minimalLoadConfigPlugin(),
  ],
});
