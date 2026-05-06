import { readConfig, setUser } from "./config.js";

function main() {
  setUser("Dimitar");
  const config = readConfig();
  console.log(config);
}

main();