import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma";

export const getUsers = async () => {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const createUser = async (data: {
  email: string;
  password: string;
  role: "ADMIN" | "STAFF" | "COMPANY" | "CANDIDATE";
}) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: data.role,
    },
  });
};

export const resetUserPassword = async (
  userId: string,
  newPassword: string
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      passwordHash,
      mustChangePassword: true,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      updatedAt: true,
    },
  });
};

export const setUserActiveStatus = async (
  userId: string,
  isActive: boolean
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  return prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      isActive,
    },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      updatedAt: true,
    },
  });
};

export const updateUserData = async (
  userId: string,
  fields: { email?: string }
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("USER_NOT_FOUND");
  }

  if (fields.email !== undefined && fields.email === user.email) {
    throw new Error("NO_CHANGES");
  }

  const data: { email?: string } = {};

  if (fields.email !== undefined) {
    data.email = fields.email;
  }

  return prisma.user.update({
    where: { id: userId },
    data,
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      updatedAt: true,
    },
  });
};
