import { prisma } from './prisma';

export async function checkProjectAccess(projectId: string, userId: string, requiredRole: 'VIEWER' | 'EDITOR' | 'OWNER' = 'VIEWER') {
  const project = await prisma.project.findFirst({
    where: { id: projectId, deleted_at: null },
    include: { members: true }
  });

  if (!project) return { hasAccess: false, project: null, role: null };

  if (project.user_id === userId) {
    return { hasAccess: true, project, role: 'OWNER' };
  }

  const member = project.members.find(m => m.user_id === userId && m.aceito_em !== null);
  
  if (!member) {
    return { hasAccess: false, project: null, role: null };
  }

  const roleWeights = { VIEWER: 1, MENTOR: 1, EDITOR: 2, OWNER: 3 };
  if (roleWeights[member.papel] >= roleWeights[requiredRole]) {
    return { hasAccess: true, project, role: member.papel };
  }

  return { hasAccess: false, project: null, role: null };
}
