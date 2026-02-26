import express from 'express';
import { PrismaClient } from '@prisma/client';
import PDFDocument from 'pdfkit';

const router = express.Router();
const prisma = new PrismaClient();

/**
 * POST /api/courses/:courseId/certificate
 * Generates a PDF certificate if the course is complete.
 */
router.post('/:courseId/certificate', async (req, res) => {
    const { courseId } = req.params;
    const userId = req.user.id;

    try {
        // 1. Fetch Course and User info
        const course = await prisma.course.findUnique({
            where: { id: courseId },
            include: { modules: { select: { id: true } } }
        });

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!course || !user) {
            return res.status(404).json({ error: 'Course or User not found' });
        }

        // 2. Verify Course Completion
        const totalModules = course.modules.length;

        const completedProgressCount = await prisma.userProgress.count({
            where: {
                userId,
                moduleId: { in: course.modules.map(m => m.id) },
                completed: true
            }
        });

        if (completedProgressCount < totalModules) {
            return res.status(403).json({
                error: 'Course Incomplete',
                details: `You have completed ${completedProgressCount} out of ${totalModules} modules.`
            });
        }

        // 3. Idempotency Check: Fetch or Create Certificate
        let certificate = await prisma.certificate.findUnique({
            where: {
                userId_courseId: {
                    userId,
                    courseId
                }
            }
        });

        if (!certificate) {
            certificate = await prisma.certificate.create({
                data: {
                    userId,
                    courseId
                }
            });
        }

        // 4. Generate PDF
        const doc = new PDFDocument({
            layout: 'landscape',
            size: 'A4',
            margin: 50
        });

        // Set Response Headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Certificate_${userId}.pdf`);

        // Stream the PDF directly to the response
        doc.pipe(res);

        // Styling the Certificate
        doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(5).stroke('#D4AF37'); // Gold border

        doc.moveDown(4);
        doc.fontSize(40).font('Helvetica-Bold').fillColor('#1a202c').text('CERTIFICATE', { align: 'center' });
        doc.fontSize(20).font('Helvetica').text('OF COMPLETION', { align: 'center' });

        doc.moveDown(2);
        doc.fontSize(16).text('This is to certify that', { align: 'center' });

        doc.moveDown(1);
        doc.fontSize(30).font('Helvetica-Bold').fillColor('#D4AF37').text(user.name, { align: 'center' });

        doc.moveDown(1);
        doc.fontSize(16).fillColor('#1a202c').font('Helvetica').text('has successfully completed the course', { align: 'center' });

        doc.moveDown(0.5);
        doc.fontSize(24).font('Helvetica-Bold').text(course.title, { align: 'center' });

        doc.moveDown(3);
        doc.fontSize(12).font('Helvetica').text(`Issued on: ${new Date(certificate.issuedAt).toLocaleDateString()}`, { align: 'center' });
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#718096').text(`Certificate UUID: ${certificate.uuid}`, { align: 'center' });
        doc.text(`Verify at: ${process.env.PUBLIC_URL || 'http://localhost:3000'}/verify/${certificate.uuid}`, { align: 'center' });

        doc.end();

    } catch (error) {
        console.error('Certificate Generation Error:', error);
        if (!res.headersSent) {
            return res.status(500).json({ error: 'Failed to generate certificate' });
        }
    }
});

/**
 * GET /api/certificates/verify/:uuid
 * Public verification endpoint
 */
router.get('/verify/:uuid', async (req, res) => {
    const { uuid } = req.params;

    try {
        const certificate = await prisma.certificate.findUnique({
            where: { uuid },
            include: {
                user: { select: { name: true } },
                course: { select: { title: true } }
            }
        });

        if (!certificate) {
            return res.status(404).json({
                valid: false,
                message: 'Certificate not found or invalid.'
            });
        }

        return res.json({
            valid: true,
            recipient: certificate.user.name,
            course: certificate.course.title,
            issuedAt: certificate.issuedAt,
            uuid: certificate.uuid
        });

    } catch (error) {
        console.error('Certificate Verification Error:', error);
        return res.status(500).json({ error: 'Internal server error during verification' });
    }
});

export default router;
