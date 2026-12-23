import { db } from '../../db/connection.ts';
import { users, habits, entries, type NewUser, type NewHabit, habitTags, tags } from '../../db/schema.ts';
import { generateToken } from '../../utils/jwt.ts';
import { hashPassword } from '../../utils/passwords.ts';

export async function createTestUser(userData: Partial<NewUser> = {}) {
    
    const defaultData = {
        email: `test-${Date.now() - Math.random()}@example.com`,
        username: `testuser-${Date.now() - Math.random()}`,
        password: 'adminpassword1234',
        firstNamae: 'test',
        lastName: 'User',
        ...userData,
    }

    const hashedPassword = await hashPassword(defaultData.password);

    const [user] = await db.insert(users).values({
        ...defaultData,
        password: hashedPassword
    }).returning();

    const { id, email, username } = user;

    const token = generateToken({
        id,
        email,
        username,
    });

    return { token, user, rawPassword: defaultData.password };
}

export async function createTestHabit(userId: string, habitData: Partial<NewHabit> = {}) {
    const defaultData = {
        name: `Test habit ${Date.now()}`,
        description: 'A test habit',
        frequency: "daily",
        targetCount: 1,
        ...habitData,
    } satisfies Omit<NewHabit, 'userId'>;

    const [habit] = await db.insert(habits).values({
        userId,
        ...defaultData,
    }).returning();

    return habit;
}

export async function cleanupDatabase() {
    await db.delete(entries);
    await db.delete(habits);
    await db.delete(users);
    await db.delete(habitTags);
    await db.delete(tags);
}

