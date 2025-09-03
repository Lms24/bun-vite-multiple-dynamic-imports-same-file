import { execSync } from "node:child_process";

const config = {
  version: {
    name: execSync("git rev-parse HEAD").toString().trimEnd().substring(0, 7),
  },
};

export default config;
