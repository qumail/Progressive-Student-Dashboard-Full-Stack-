import bcrypt from 'bcryptjs';
import { User } from '../../models/User';
import { AppError, ErrorCodes } from '../../utils/errors';
import { signToken } from '../../utils/jwt';
import { RegisterInput, LoginInput } from './auth.schema';

function sanitizeUser(user: InstanceType<typeof User>) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: RegisterInput) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError(409, ErrorCodes.CONFLICT, 'Email already registered');
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: 'student',
  });

  const token = signToken({ userId: user._id.toString(), role: user.role });
  return { token, user: sanitizeUser(user) };
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email });
  if (!user) {
    throw new AppError(401, ErrorCodes.UNAUTHORIZED, 'Invalid email or password');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, ErrorCodes.UNAUTHORIZED, 'Invalid email or password');
  }

  const token = signToken({ userId: user._id.toString(), role: user.role });
  return { token, user: sanitizeUser(user) };
}

export async function getMe(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(404, ErrorCodes.NOT_FOUND, 'User not found');
  }
  return sanitizeUser(user);
}
