import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting database seeding...');

    // 1. Teardown: Clear existing data in reverse order of dependencies
    // We use deleteMany() to handle multiple records safely
    await prisma.certificate.deleteMany();
    await prisma.quizAttempt.deleteMany();
    await prisma.userProgress.deleteMany();
    await prisma.answerOption.deleteMany();
    await prisma.question.deleteMany();
    await prisma.quiz.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();

    console.log('🧹 Database cleared.');

    // 2. Create Tenant
    const tenant = await prisma.tenant.create({
        data: {
            name: 'Acme EdTech',
            slug: 'acme-edtech',
        },
    });

    // 3. Create User tied to Tenant
    const user = await prisma.user.create({
        data: {
            email: 'student@example.com',
            name: 'Jane Student',
            tenantId: tenant.id,
            role: 'STUDENT',
        },
    });

    // 4. Create Course tied to Tenant
    const course = await prisma.course.create({
        data: {
            title: 'Web Development Foundations',
            description: 'Master the basics of HTML, CSS, and JavaScript in this mini-course.',
            tenantId: tenant.id,
        },
    });

    // 5. Create Modules

    // Module 1: Video
    const module1 = await prisma.module.create({
        data: {
            title: 'Introduction to Web Architecture',
            content: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder video
            type: 'VIDEO',
            order: 1,
            courseId: course.id,
        },
    });

    // Module 2: Text (Markdown)
    const module2 = await prisma.module.create({
        data: {
            title: 'Deep Dive into HTML Semantic Tags',
            content: '# Semantic HTML\n\nSemantic elements clearly describe their meaning to both the browser and the developer.\n\nExamples: `<header>`, `<footer>`, `<article>`, and `<section>`.',
            type: 'TEXT',
            order: 2,
            courseId: course.id,
        },
    });

    // Module 3: Quiz
    const module3 = await prisma.module.create({
        data: {
            title: 'Final Assessment: Fundamentals Quiz',
            type: 'QUIZ',
            order: 3,
            courseId: course.id,
        },
    });

    // 6. Create Quiz for Module 3
    const quiz = await prisma.quiz.create({
        data: {
            moduleId: module3.id,
            passingScore: 100, // Requires perfect score
            maxAttempts: 5,
        },
    });

    // 7. Add Questions to Quiz

    // Question 1
    await prisma.question.create({
        data: {
            text: 'Which HTML tag is used to define the most important heading?',
            type: 'MCQ',
            quizId: quiz.id,
            options: {
                create: [
                    { text: '<h6>', isCorrect: false },
                    { text: '<h1>', isCorrect: true },
                    { text: '<head>', isCorrect: false },
                ]
            }
        },
    });

    // Question 2
    await prisma.question.create({
        data: {
            text: 'In the Model-View-Controller (MVC) architecture, which part handles the database logic?',
            type: 'MCQ',
            quizId: quiz.id,
            options: {
                create: [
                    { text: 'Controller', isCorrect: false },
                    { text: 'View', isCorrect: false },
                    { text: 'Model', isCorrect: true },
                ]
            }
        },
    });

    console.log('✅ Seeding completed successfully!');
    console.log('------------------------------------');
    console.log(`Tenant ID: ${tenant.id}`);
    console.log(`User ID:   ${user.id}`);
    console.log(`Course ID: ${course.id}`);
    console.log('------------------------------------');
    console.log('Use these IDs to generate your test JWT.');
}

main()
    .catch((e) => {
        console.error('❌ Error during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
