import { Role } from "@prisma/client";

import { db } from "@/server/db/prisma";

export async function findUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
}

export async function createRegisteredUser(input: {
  email: string;
  passwordHash: string;
}) {
  const userCount = await db.user.count();

  return db.user.create({
    data: {
      email: input.email.trim().toLowerCase(),
      password: input.passwordHash,
      role: userCount === 0 ? Role.ADMIN : Role.STUDENT,
    },
  });
}
