import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { checkProjectAccess } from '../lib/projectAccess';
import puppeteer from 'puppeteer';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import pptxgen from 'pptxgenjs';

export async function exportRoutes(app: FastifyInstance) {
  app.addHook('onRequest', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.status(401).send({ error: { code: 'UNAUTHORIZED', message: 'Não autorizado' } });
    }
  });

  app.get('/:id/export/pdf', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    // Simplistic PDF Generation using Puppeteer
    const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
    const page = await browser.newPage();
    
    // We can generate a simple HTML for the project summary
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: sans-serif; padding: 40px; }
            h1 { color: #333; }
            .section { margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <h1>${project.nome}</h1>
          <p><strong>Setor:</strong> ${project.setor}</p>
          <p><strong>Estágio:</strong> ${project.estagio}</p>
          <p><strong>Objetivo:</strong> ${project.objetivo}</p>
          <div class="section">
            <h2>G-Canvas</h2>
            <p>Exportação gerada pela central de exportação do G-Canvas.</p>
          </div>
        </body>
      </html>
    `;

    await page.setContent(htmlContent);
    const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
    await browser.close();

    reply.header('Content-Type', 'application/pdf');
    reply.header('Content-Disposition', `attachment; filename="${project.nome}-canvas.pdf"`);
    return reply.send(pdfBuffer);
  });

  app.get('/:id/export/docx', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            text: `Plano de Negócios: ${project.nome}`,
            heading: HeadingLevel.TITLE,
          }),
          new Paragraph({
            text: `Setor: ${project.setor}`,
          }),
          new Paragraph({
            text: `Estágio: ${project.estagio}`,
          }),
          new Paragraph({
            text: `Objetivo: ${project.objetivo}`,
          }),
        ],
      }],
    });

    const buffer = await Packer.toBuffer(doc);

    reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    reply.header('Content-Disposition', `attachment; filename="${project.nome}-plano.docx"`);
    return reply.send(buffer);
  });

  app.get('/:id/export/pptx', async (request, reply) => {
    const userId = (request.user as any).sub;
    const { id } = request.params as { id: string };

    const { hasAccess, project } = await checkProjectAccess(id, userId, 'VIEWER');
    if (!hasAccess || !project) return reply.status(404).send({ error: { code: 'NOT_FOUND', message: 'Projeto não encontrado' } });

    const pres = new pptxgen();

    const slide = pres.addSlide();
    slide.addText(`Pitch Deck: ${project.nome}`, { x: 1, y: 1, fontSize: 24, bold: true, color: '363636' });
    slide.addText(`Setor: ${project.setor}`, { x: 1, y: 2, fontSize: 18, color: '666666' });
    slide.addText(`Estágio: ${project.estagio}`, { x: 1, y: 2.5, fontSize: 18, color: '666666' });

    // Try to get pitch data if available
    const modules = await prisma.moduleData.findMany({ where: { project_id: id } });
    const pitchModule = modules.find(m => m.modulo === 'pitch_gerado');
    
    if (pitchModule && pitchModule.campos) {
      const pitchData = pitchModule.campos as any;
      if (pitchData.slides && Array.isArray(pitchData.slides)) {
        pitchData.slides.forEach((s: any) => {
          const newSlide = pres.addSlide();
          newSlide.addText(s.titulo || 'Slide', { x: 1, y: 0.5, fontSize: 24, bold: true });
          newSlide.addText(s.topicos?.join('\n') || '', { x: 1, y: 1.5, fontSize: 18 });
        });
      }
    }

    const buffer = await pres.write({ outputType: 'nodebuffer' }) as Buffer;

    reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    reply.header('Content-Disposition', `attachment; filename="${project.nome}-pitch.pptx"`);
    return reply.send(buffer);
  });
}
