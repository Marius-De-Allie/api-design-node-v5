import type { Response } from 'express';
import type { AuthenticatedRequest, AuthenticatedRequestWithUser } from '../middleware/auth.ts';
import { db } from '../db/connection.ts';
import { type Tag, habits, entries, habitTags, tags } from '../db/schema.ts';
import { eq, and, desc, inArray } from 'drizzle-orm';

export async function createHabit(req: AuthenticatedRequest, res: Response) {
    try {
        const { name, description, frequency, targetCount, tagIds } = req.body;

        
        const result = await db.transaction(async function(tx) {
            // TODO - handle this better, since we are guaranteed to have the user on the request at this point because we run the authenticateToken middleware 
            // for this route at the router level.
            if (!req.user) return;

            const [newHabit] = await tx.insert(habits).values({
                userId: req.user.id,
                name,
                description,
                frequency,
                targetCount,
            }).returning();

            if (tagIds && tagIds.length > 0) {
                const habitTagValues = tagIds.map(
                    (tagId: Tag['id']) => ({
                    habitId: newHabit.id,
                    tagId,
                }));

                await tx.insert(habitTags).values(habitTagValues);
            }

            return newHabit;
        });

        res.status(201).json({ 
            message: 'Habit created', 
            habit: result 
        });
    } catch(err) {
        console.error('Create habit error', err);
        res.status(500).json({ error: 'Failed to create habit' });
    }
}

export async function getUserHabits(req: AuthenticatedRequest, res: Response) {
    try {
        const userHabitsWithTags = await db.query.habits.findMany({
            // TODO: Remove non null assertion and improves types to reflect that the request is guaranteed to have the user object at this point.
            where: eq(habits.userId, req.user!.id),
            with: {
                habitTags: {
                    with: {
                        tag: true,
                    }
                }
            },
            orderBy: [desc(habits.createdAt)],
        })

        // Transform the data for response.
        const habitsWithTags = userHabitsWithTags.map(habit => ({
            ...habit,
            tag: habit.habitTags.map(ht => ht.tag),
            // If you mark a field for a JSON response as undefined, it gets removed from the JSON response when sent over the wire.
            habitTags: undefined,
        }));

        res.json({
            habits: habitsWithTags,
        });

    } catch(err) {
        console.error('Get habits error', err);
        res.status(500).json({ error:'Failed to fetch habits' });
    }

}