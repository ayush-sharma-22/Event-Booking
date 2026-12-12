import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const DAY = 24 * 3600 * 1000;
const inDays = (n: number) => new Date(Date.now() + n * DAY);

async function main() {
  const users = [
    { name: 'Ayush Sharma', email: 'admin@example.com', password: 'admin123', role: 'ADMIN' as const },
    { name: 'Priya Nair', email: 'user@example.com', password: 'user123', role: 'USER' as const },
  ];
  for (const u of users) {
    const hashed = await bcrypt.hash(u.password, 10);
    await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name },
      create: { name: u.name, email: u.email, password: hashed, role: u.role },
    });
  }

  const events = [
    { code: 'CON-001', name: 'Bollywood Night Live', venue: 'EKA Arena, Ahmedabad', category: 'concert', date: inDays(5), price: 1500, seatsAvailable: 120 },
    { code: 'CON-002', name: 'Sufi Evening', venue: 'Siri Fort Auditorium, Delhi', category: 'concert', date: inDays(12), price: 900, seatsAvailable: 60 },
    { code: 'CNF-001', name: 'India Tech Summit 2027', venue: 'HICC, Hyderabad', category: 'conference', date: inDays(20), price: 2500, seatsAvailable: 300 },
    { code: 'SPT-001', name: 'Gujarat vs Mumbai T20 Match', venue: 'Narendra Modi Stadium, Ahmedabad', category: 'sports', date: inDays(9), price: 600, seatsAvailable: 500 },
    { code: 'THR-001', name: 'Mughal-e-Azam: The Musical', venue: 'NCPA, Mumbai', category: 'theatre', date: inDays(15), price: 1200, seatsAvailable: 0 },
    { code: 'THR-002', name: 'Navratri Garba Night', venue: 'GMDC Ground, Ahmedabad', category: 'theatre', date: inDays(-2), price: 500, seatsAvailable: 40 },
  ];
  for (const e of events) {
    await prisma.event.upsert({ where: { code: e.code }, update: e, create: e });
  }
}

main().finally(() => prisma.$disconnect());