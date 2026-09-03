import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";
import { env } from "../config/env";

function generateToken(user: {
  id: string;
  email: string;
  role: "ADMIN" | "STAFF" | "COMPANY" | "CANDIDATE";
}) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwtSecret,
    {
      expiresIn: "8h",
    }
  );
}

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.isActive) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);

  if (!passwordValid) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      mustChangePassword: user.mustChangePassword,
    },
  };
};

export const registerCandidate = async (data: {
  email: string;
  password: string;
  firstName: string;
  paternalSurname: string;
  maternalSurname?: string;
  birthDate?: string;
  gender?: string;
  mobilePhone?: string;
  educationLevel?: string;
  desiredPosition?: string;
}) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: "CANDIDATE",
      candidateProfile: {
        create: {
          firstName: data.firstName,
          paternalSurname: data.paternalSurname,
          maternalSurname: data.maternalSurname,
          birthDate: data.birthDate ? new Date(data.birthDate) : undefined,
          gender: data.gender,
          mobilePhone: data.mobilePhone,
          educationLevel: data.educationLevel,
          desiredPosition: data.desiredPosition,
        },
      },
    },
    include: {
      candidateProfile: true,
    },
  });

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    profile: user.candidateProfile,
  };
};

export const registerCompany = async (data: {
  email: string;
  password: string;
  businessName: string;
  commercialName?: string;
  rfc?: string;
  businessSector?: string;
  phone?: string;
  interviewHours?: string;
  recruiterName?: string;
  street?: string;
  postalCode?: string;
  colony?: string;
  municipality?: string;
  state?: string;
}) => {
  const passwordHash = await bcrypt.hash(data.password, 10);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: "COMPANY",
      companyProfile: {
        create: {
          businessName: data.businessName,
          commercialName: data.commercialName,
          rfc: data.rfc,
          businessSector: data.businessSector,
          phone: data.phone,
          email: data.email,
          interviewHours: data.interviewHours,
          recruiterName: data.recruiterName,
          street: data.street,
          postalCode: data.postalCode,
          colony: data.colony,
          municipality: data.municipality,
          state: data.state,
          status: "PENDING",
        },
      },
    },
    include: {
      companyProfile: true,
    },
  });

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    profile: user.companyProfile,
  };
};
