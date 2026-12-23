import request from 'supertest';
import app from '../server.ts';
import env from '../../env.ts';
import { cleanupDatabase, createTestHabit, createTestUser } from './setup/dbHelpers.ts'
import type { User } from '../db/schema.ts';

describe('Authentication Endpoints', function() {
    // Cleanup DB after each test.
    afterEach(async function() {
        await cleanupDatabase();
    });
    describe('POST /api/auth/register', function() {
        it('should register a new user with valid data', async function() {
            const userData = {
                email: 'testemail@test.com',
                username: 'testuser',
                password: 'admin1234',
            };
            const response = await request(app)
                .post('/api/auth/register')
                .send(userData)
                .expect(201);

                expect(response.body).toHaveProperty('user');
                expect(response.body).toHaveProperty('token');
                expect(response.body.user).not.toHaveProperty('password');
        });
    });

    describe('POST /api/auth/login', function() {
        it('should login with valid credentials', async function() {
            const { user: testUser, rawPassword } = await createTestUser();

            const credentials = {
                email: testUser.email,
                password: rawPassword,
            };

            const response = await request(app)
                .post('/api/auth/login')
                .send(credentials)
                expect(201);

                expect(response.body).toHaveProperty('message');
                expect(response.body).toHaveProperty('user');
                expect(response.body).toHaveProperty('token');
                expect(response.body).not.toHaveProperty('password');
        });
    });
});