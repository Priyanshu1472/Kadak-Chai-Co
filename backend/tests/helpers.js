import { Prisma } from '@prisma/client';

export const validEntry = {
  fullName: 'Ananya Rao',
  city: 'Pune',
  contact: 'Ananya@Example.com',
  story: 'A cutting chai at the tapri fixed my whole Monday.',
  consent: true,
};

export function prismaUniqueError(field = 'slug') {
  return new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: Prisma.prismaVersion.client,
    meta: { modelName: 'Entry', target: [field] },
  });
}

export function prismaConnectionError() {
  return new Prisma.PrismaClientInitializationError(
    "Can't reach database server at localhost:5432",
    Prisma.prismaVersion.client
  );
}
