# Bun Vite Config With `readFileSync` Bug Reproduction

This repo shows a minimal reproduction for a bug that appears if all of the following conditions are met:

- Two or more vite plugins dynamically `import` a JS file in their creation function
- These vite plugins are called in the vite config's `plugins` array without being `await`ed
  (which is perfectly fine according to Vite docs)
- The imported JS file's `default` export, when evaluated, makes an `execSync` call
- `vite build` is called via `bun --bun run build` (`--bun` being the important part here)

## How to reproduce

1. `bun install`
2. `bun --bun run build`

## Expected Result

- All Vite plugins are initialized correctly
- All Vite plugins can import, read and log the JS file
- The build succeeds

## Actual Result

The second dynamic `import` call seems to trigger the following error:

```
ReferenceError: Cannot access 'default' before initialization.
    at loadConfig (/Users/lukas/code/test-projects/bun-vite-multiple-dynamic-imports-same-file/node_modules/.vite-temp/vite.config.js.timestamp-1756893511221-f529708bf04f88.mjs:16:92)
    at processTicksAndRejections (native:7:39)
    at spawnSync (unknown)
    at spawnSync (node:child_process:226:22)
    at execSync (node:child_process:275:109)
    at /Users/lukas/code/test-projects/bun-vite-multiple-dynamic-imports-same-file/some.config.js:5:11
    at moduleEvaluation (native:1:11)
    at requestImportModule (native:2)
    at processTicksAndRejections (native:7:39)
```

## Notes/Observations

- The bug disappears as soon as one of the plugin function calls is `await`ed
  - This leads me to guess there could be a race condition somehow in combination with `execSync`
- The bug disappears if the `execSync` call is removed
  - Meaning, this must be related to `execSync`
- The bug disappears, if running `bun run build` without `--bun`
- I'm not sure if this is a bug in bun or a bug in Vite that's surfaced when executing `vite` with bun.
  - Managed to reduce this issue from initially Sentry + SvelteKit + Vite + Bun to Vite + Bun.
  - Not sure what to do further to check if vite is causing this or Bun alone.
