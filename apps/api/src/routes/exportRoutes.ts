import { formatoPitch } from '@gcanvas/shared';
import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { checkProjectAccess } from '../lib/projectAccess';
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

    // Exportação em PDF saiu da API (Puppeteer não roda em função serverless).
    return reply.status(501).send({ error: { code: 'NOT_IMPLEMENTED', message: 'Exportação em PDF indisponível no momento' } });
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
    pres.layout = 'LAYOUT_WIDE';
    const TINTA = '14110F';
    const CINZA = '5C554C';

    // Último pitch gerado na página Pitch: slides, tópicos e roteiro (vai nas anotações do apresentador).
    const ultimo = await prisma.pitch.findFirst({ where: { project_id: id }, orderBy: { created_at: 'desc' } });
    const conteudo = (ultimo?.conteudo ?? {}) as any;
    const formato = formatoPitch(conteudo.formatoId ?? ultimo?.formato);
    const slides: any[] = Array.isArray(conteudo.slides) ? conteudo.slides : [];

    const capa = pres.addSlide();
    capa.addText(project.nome, { x: 0.8, y: 2.2, w: 11.7, fontSize: 40, bold: true, color: TINTA, fontFace: 'Arial' });
    capa.addText(
      formato ? `Pitch · ${formato.nome}` : 'Pitch',
      { x: 0.8, y: 3.3, w: 11.7, fontSize: 20, color: CINZA, fontFace: 'Arial' },
    );
    if (typeof conteudo.elevatorPitch === 'string' && conteudo.elevatorPitch) capa.addNotes(conteudo.elevatorPitch);

    if (slides.length === 0) {
      const aviso = pres.addSlide();
      aviso.addText('Gere o pitch na página Pitch da plataforma para exportar os slides.', { x: 0.8, y: 3, w: 11.7, fontSize: 20, color: CINZA, fontFace: 'Arial' });
    }
    for (const s of slides) {
      const sl = pres.addSlide();
      sl.addText(String(s.titulo || 'Slide'), { x: 0.8, y: 0.5, w: 11.7, h: 1, fontSize: 32, bold: true, color: TINTA, fontFace: 'Arial' });
      const bullets: string[] = Array.isArray(s.bullets) ? s.bullets : [];
      if (bullets.length) {
        sl.addText(
          bullets.map((t) => ({ text: String(t), options: { bullet: true, breakLine: true } })),
          { x: 0.8, y: 1.7, w: 11.7, h: 5, fontSize: 22, color: TINTA, fontFace: 'Arial', valign: 'top', paraSpaceAfter: 10 },
        );
      }
      if (s.notas) sl.addNotes(String(s.notas));
    }

    const buffer = await pres.write({ outputType: 'nodebuffer' }) as Buffer;

    reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    reply.header('Content-Disposition', `attachment; filename="${project.nome}-pitch.pptx"`);
    return reply.send(buffer);
  });
}
