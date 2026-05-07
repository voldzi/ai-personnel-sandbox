import * as bcrypt from 'bcryptjs';

const PASSWORD_RULES = [
  { test: (value: string) => value.length >= 12, message: 'Heslo musí mít alespoň 12 znaků.' },
  { test: (value: string) => /[a-z]/.test(value), message: 'Heslo musí obsahovat malé písmeno.' },
  { test: (value: string) => /[A-Z]/.test(value), message: 'Heslo musí obsahovat velké písmeno.' },
  { test: (value: string) => /\d/.test(value), message: 'Heslo musí obsahovat číslici.' },
  { test: (value: string) => /[^A-Za-z0-9]/.test(value), message: 'Heslo musí obsahovat speciální znak.' }
];

export function validatePassword(password: string): string[] {
  return PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.message);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
