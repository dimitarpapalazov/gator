import { CommandsRegistry, handlerAddfeed, handlerAgg, handlerFeeds, handlerFollow, handlerFollowing, handlerLogin, handlerRegister, handlerReset, handlerUnfollow, handlerUsers, registerCommand, runCommand } from "./commands.js";
import { middlewareLoggedIn } from "./middlewares.js";

async function main() {
  const registry = {} as CommandsRegistry;
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddfeed));
  registerCommand(registry, "feeds", handlerFeeds);
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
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