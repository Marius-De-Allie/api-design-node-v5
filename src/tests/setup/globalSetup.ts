import { sql } from 'drizzle-orm';
import { execSync } from 'node:child_process';
import { db } from '../../db/connection.ts';
import { users, habits, entries, tags, habitTags } from '../../db/schema.ts';

async function dropTestTables() {
    await db.execute(sql`DROP TABLE IF EXISTS ${entries} CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS ${habits} CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS ${users} CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS ${tags} CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS ${habitTags} CASCADE`);
}

export default async function setup() {
    console.log('💾 Setting up the test DB');

    try {
        await dropTestTables();

        // Push the latest db schema to the test db.
        console.log('🚀 Pushing schema using drizzle-kit');
        // Use the process.env value here instead of the one from the env.ts file because 
        // we do not need the same typing/validation enforced in the tests.
        execSync(`npx drizzle-kit push --url="${process.env.DATABASE_URL}" --schema="./src/db/schema.ts" --dialect="postgresql"`,
            {
                stdio: "inherit",
                cwd: process.cwd(),
            },
        );

        console.log('✅ Test DB created');
    
    } catch(err) {
        console.error('❌ Failed to setup test DB', err);
        throw err;
    }

    // Returned funcion here is a cleanup fucntion that runs after tests are run
    return async function() {
        try {
            await dropTestTables();
            process.exit(0);
        } catch(err) {
            console.error('❌ Failed to teardown test DB', err);
            throw err;
        }
    }
}