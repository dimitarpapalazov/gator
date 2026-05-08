import { getRegistry, runCommand } from "./commands/commands.js";

async function main() {
  const registry = getRegistry();
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.log("No command provided");
    process.exit(1);
  }

  const cmdName = args[0];
  const otherArgs = args.slice(1);

  try {
    await runCommand(registry, cmdName, ...otherArgs);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
    } else {
      console.error(error);
    }

    process.exit(1);
  }

  process.exit(0);
}

main();