import { users } from "src/schema.js";
import { db } from "../index.js";
import { eq } from "drizzle-orm";

export async function createUser(name: string) {
    const [result] = await db.insert(users).values({ name }).returning();
    return result;
}

export async function getUserByName(name: string) {
    const [result] = await db.select().from(users).where(eq(users.name, name));
    return result;
}

export async function getUserById(id: string) {
    const [result] = await db.select().from(users).where(eq(users.id, id));
    return result;
}

export async function truncateUsers() {
    try {
        await db.delete(users).returning();
    } catch (e) {
        console.error(e);
        return false;
    }

    return true;
}

export async function getUsers() {
    const result = await db.select().from(users);
    return result;
}
