import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

import quizRoutes from './routes/quiz.js';
import certificateRoutes from './routes/certificates.js';

dotenv.config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-fallback-secret';
console.log('JWT_SECRET configured:', JWT_SECRET.substring(0, 3) + '...');

app.use(cors());
app.use(express.json());

/**
 * JWT Verification Middleware
 * Expects header: Authorization: Bearer <token>
 */
const authenticateJWT = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log('Incoming Token:', token.substring(0, 10) + '...');

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        // Attach user and tenant context to the request
        req.user = {
            id: decoded.userId,
            role: decoded.role,
            tenantId: decoded.tenantId
        };

        next();
    } catch (err) {
        console.error('JWT Verification Error:', err.message);
        return res.status(403).json({ error: 'Forbidden: Invalid or expired token' });
    }
};

// Routes
app.use('/api/quizzes', authenticateJWT, quizRoutes);
app.use('/api/courses', authenticateJWT, certificateRoutes);
app.use('/api/certificates', certificateRoutes); // Public verification

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ status: 'active', timestamp: new Date() });
});

// Example Protected Route
app.get('/api/courses', authenticateJWT, async (req, res) => {
    try {
        const courses = await prisma.course.findMany({
            where: { tenantId: req.user.tenantId },
            include: {
                modules: {
                    orderBy: { order: 'asc' },
                    include: {
                        quiz: { select: { id: true } },
                        progress: {
                            where: { userId: req.user.id },
                            select: { completed: true }
                        }
                    }
                }
            }
        });

        // Flatten progress for easier frontend consumption
        const formattedCourses = courses.map(course => ({
            ...course,
            modules: course.modules.map(module => ({
                ...module,
                completed: module.progress.length > 0 ? module.progress[0].completed : false,
                progress: undefined // Remove raw progress data
            }))
        }));

        res.json(formattedCourses);
    } catch (error) {
        console.error('Fetch Courses Error:', error);
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
});

app.listen(PORT, () => {
    console.log(`LMS Backend running on http://localhost:${PORT}`);
});

export default app;
