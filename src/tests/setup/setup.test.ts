import { createTestUser, createTestHabit, cleanupDatabase } from "./dbHelpers.ts";


describe('Test setup', function() {
    test('should connect to test db', async function() {
        const { user, token } = await createTestUser();

        expect(user).toBeDefined();
        await cleanupDatabase();
    });
});