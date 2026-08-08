import jwt, { SignOptions } from 'jsonwebtoken';

export interface JwtPayload {
  userId: string;
  role: 'student' | 'mentor';
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined');
  }

  return secret;
}

function isJwtPayload(payload: unknown): payload is JwtPayload {
  if (!payload || typeof payload !== 'object') {
    return false;
  }

  const value = payload as Record<string, unknown>;

  return (
    typeof value.userId === 'string' &&
    value.userId.length > 0 &&
    (value.role === 'student' || value.role === 'mentor')
  );
}

export function signToken(payload: JwtPayload): string {
  const secret = getJwtSecret();

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(payload, secret, {
    expiresIn,
    algorithm: 'HS256',
  } as SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  const secret = getJwtSecret();

  const payload = jwt.verify(token, secret, {
    algorithms: ['HS256'],
  });

  if (!isJwtPayload(payload)) {
    throw new Error('Invalid JWT payload');
  }

  return payload;
}