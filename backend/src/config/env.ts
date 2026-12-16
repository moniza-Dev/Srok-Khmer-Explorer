import 'dotenv/config';

function withDefault(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : fallback;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(withDefault('PORT', '3001')),
  corsOrigin: withDefault('CORS_ORIGIN', 'http://localhost:3000'),
  dbUser: withDefault('DB_USER', 'srok'),
  dbPassword: withDefault('DB_PASSWORD', 'srok'),
  dbConnectString: withDefault('DB_CONNECT_STRING', 'localhost:1521/XEPDB1'),
  jwtSecret: withDefault('JWT_SECRET', 'dev-only-secret-change-me-before-deploying'),
  jwtExpiresIn: withDefault('JWT_EXPIRES_IN', '7d'),
  pdfKhmerFontPath: withDefault('PDF_KHMER_FONT_PATH', ''),
};

if (env.nodeEnv === 'production' && !process.env.JWT_SECRET) {
  console.warn('[api] JWT_SECRET is not set. Refusing to rely on the development secret in production.');
}
