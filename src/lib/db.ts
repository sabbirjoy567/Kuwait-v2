import { PrismaClient } from '@prisma/client'

// Ensure DATABASE_URL is set correctly from .env file
// (system env can override .env in some environments)
if (process.env.DATABASE_URL?.startsWith('file:')) {
  // Override system env with .env file value for PostgreSQL
  try {
    /* eslint-disable @typescript-eslint/no-require-imports */
    const fs = require('fs')
    const path = require('path')
    /* eslint-enable @typescript-eslint/no-require-imports */
    const envPath = path.join(process.cwd(), '.env')
    const envContent = fs.readFileSync(envPath, 'utf8')
    const match = envContent.match(/DATABASE_URL=(.*)/)
    if (match && match[1].trim().startsWith('postgresql')) {
      process.env.DATABASE_URL = match[1].trim()
    }
  } catch {
    // If .env can't be read, continue with existing DATABASE_URL
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
