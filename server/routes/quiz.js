import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * GET /api/quizzes/:quizId
 * Fetches quiz questions and options (excludes isCorrect flag for security).
 */
router.get('/:quizId', async (req, res) => {
    const { quizId } = req.params;
    try {
        const quiz = await prisma.quiz.findUnique({
            where: { id: quizId },
            include: {
                questions: {
                    include: {
                        options: {
                            select: {
                                id: true,
                                text: true
                            }
                        }
                    }
                }
            }
        });

        if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch quiz' });
    }
});

/**
 * POST /api/quizzes/:quizId/submit
 * Handles user quiz submission, grading, and progress updates.
 */
router.post('/:quizId/submit', async (req, res) => {
    const { quizId } = req.params;
    const { selectedOptionIds } = req.body; // Array of AnswerOption IDs
    const userId = req.user.id;

    try {
        // 1. Fetch the Quiz along with passing criteria and max attempts
        const quiz = await prisma.quiz.findUnique({
            where: { id: quizId },
            include: {
                questions: {
                    include: {
                        options: true
                    }
                },
                module: true
            }
        });

        if (!quiz) {
            return res.status(404).json({ error: 'Quiz not found' });
        }

        // 2. Check current attempts count
        const attemptCount = await prisma.quizAttempt.count({
            where: {
                userId,
                quizId
            }
        });

        if (attemptCount >= quiz.maxAttempts) {
            return res.status(403).json({
                error: 'Max attempts reached',
                details: `You have already used your ${quiz.maxAttempts} attempts.`
            });
        }

        // 3. Grading Logic
        const totalQuestions = quiz.questions.length;
        let correctAnswersCount = 0;

        // We compare selected options against correct options in the DB
        quiz.questions.forEach((question) => {
            const correctOption = question.options.find(o => o.isCorrect);
            const isSelectedCorrect = selectedOptionIds.includes(correctOption.id);

            if (isSelectedCorrect) {
                correctAnswersCount++;
            }
        });

        const score = Math.round((correctAnswersCount / totalQuestions) * 100);
        const passed = score >= quiz.passingScore;

        // 4. Create the QuizAttempt record
        const attempt = await prisma.quizAttempt.create({
            data: {
                userId,
                quizId,
                score,
                passed,
            }
        });

        // 5. If passed, update UserProgress for the parent module
        if (passed) {
            await prisma.userProgress.upsert({
                where: {
                    userId_moduleId: {
                        userId,
                        moduleId: quiz.moduleId
                    }
                },
                update: { completed: true },
                create: {
                    userId,
                    moduleId: quiz.moduleId,
                    completed: true
                }
            });
        }

        return res.json({
            attemptId: attempt.id,
            score,
            passed,
            attemptsRemaining: quiz.maxAttempts - (attemptCount + 1),
            correctAnswersCount,
            totalQuestions
        });

    } catch (error) {
        console.error('Quiz Submission Error:', error);
        return res.status(500).json({ error: 'An error occurred during grading' });
    }
});

export default router;
