import { Gender, Role } from "@prisma/client";

import { db } from "@/server/db/prisma";

export async function findUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
}

export async function getUserProfile(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      gender: true,
      birthDate: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function findUserCredentialsById(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, password: true },
  });
}

export async function createRegisteredUser(input: {
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  birthDate: Date;
  passwordHash: string;
}) {
  const userCount = await db.user.count();

  return db.user.create({
    data: {
      name: input.name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      gender: input.gender,
      birthDate: input.birthDate,
      password: input.passwordHash,
      role: userCount === 0 ? Role.ADMIN : Role.STUDENT,
    },
  });
}

export async function listAdministrators() {
  return db.user.findMany({
    where: { role: Role.ADMIN },
    orderBy: [{ createdAt: "asc" }, { email: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      gender: true,
      birthDate: true,
      createdAt: true,
    },
  });
}

export async function createAdministrator(input: {
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  birthDate: Date;
  passwordHash: string;
}) {
  return db.user.create({
    data: {
      name: input.name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      gender: input.gender,
      birthDate: input.birthDate,
      password: input.passwordHash,
      role: Role.ADMIN,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
}

export async function updateUserProfile(input: {
  userId: string;
  name: string;
  email: string;
  phone: string;
  gender: Gender;
  birthDate: Date;
}) {
  return db.user.update({
    where: { id: input.userId },
    data: {
      name: input.name,
      email: input.email.trim().toLowerCase(),
      phone: input.phone,
      gender: input.gender,
      birthDate: input.birthDate,
    },
    select: {
      name: true,
      email: true,
      phone: true,
      gender: true,
      birthDate: true,
    },
  });
}
