import { setUser, readConfig } from "src/config.js";
import { getUserByName, createUser, getUsers } from "src/lib/db/queries/users.js";

export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error("No arguments provided for login");
    }

    const username = args[0];
    const userInDatabase = await getUserByName(username);

    if (!userInDatabase) {
        throw new Error(`No user registered with name: ${username}`);
    }

    setUser(username);
    console.log("Current username set to:", username);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (args.length === 0) {
        throw new Error("No arguments provided for register");
    }

    const name = args[0];
    const alreadyExists = await getUserByName(name);

    if (alreadyExists) {
        throw new Error(`User with name: ${name} already exists`);
    }

    const user = await createUser(name);
    console.log("Registered user with data:", user);
    setUser(name);
    console.log("Current username set to:", name);
}

export async function handlerUsers(cmdName: string, ...args: string[]) {
    const users = await getUsers();
    const config = readConfig();

    for (const user of users) {
        let line = `* ${user.name}`;

        if (user.name === config.currentUserName) {
            line += " (current)";
        }

        console.log(line);
    }
}
