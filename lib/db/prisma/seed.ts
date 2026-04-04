import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "demo1234";

const transactions: Array<{
  type: "income" | "expense";
  amount: number;
  date: string;
  category: string;
  note?: string;
}> = [
  { type: "income",  amount: 85000, date: "2026-03-01", category: "Зарплата",          note: "Зарплата за февраль" },
  { type: "income",  amount: 15000, date: "2026-03-05", category: "Фриланс",            note: "Разработка лендинга" },
  { type: "expense", amount: 3200,  date: "2026-03-02", category: "Еда и рестораны",   note: "Продукты в Перекрёстке" },
  { type: "expense", amount: 1800,  date: "2026-03-04", category: "Транспорт",          note: "Такси и метро" },
  { type: "expense", amount: 25000, date: "2026-03-01", category: "Жильё",              note: "Аренда квартиры" },
  { type: "expense", amount: 4500,  date: "2026-03-07", category: "Покупки",            note: "Одежда в Zara" },
  { type: "expense", amount: 2100,  date: "2026-03-10", category: "Еда и рестораны",   note: "Ужин в ресторане" },
  { type: "income",  amount: 5000,  date: "2026-03-12", category: "Подарок",            note: "Подарок на день рождения" },
  { type: "expense", amount: 890,   date: "2026-03-13", category: "Коммунальные услуги",note: "Интернет и мобильная связь" },
  { type: "expense", amount: 3600,  date: "2026-03-15", category: "Здоровье",           note: "Аптека и врач" },
  { type: "expense", amount: 1500,  date: "2026-03-18", category: "Развлечения",        note: "Кино и стриминг" },
  { type: "expense", amount: 6000,  date: "2026-03-20", category: "Образование",        note: "Онлайн-курс по Python" },
  { type: "income",  amount: 12000, date: "2026-03-25", category: "Инвестиции",         note: "Дивиденды по акциям" },
  { type: "expense", amount: 980,   date: "2026-03-28", category: "Транспорт",          note: "Бензин" },
  { type: "expense", amount: 2700,  date: "2026-03-30", category: "Еда и рестораны",   note: "Доставка еды" },
];

async function main() {
  console.log("Seeding database...");

  const existingUser = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });

  if (existingUser) {
    await prisma.transaction.deleteMany({ where: { userId: existingUser.id } });
    await prisma.user.delete({ where: { id: existingUser.id } });
    console.log("Removed existing demo user.");
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      phone: "+7 999 000 00 00",
      passwordHash,
      transactions: {
        create: transactions.map((tx) => ({
          type: tx.type,
          amount: tx.amount,
          date: tx.date,
          category: tx.category,
          note: tx.note ?? null,
        })),
      },
    },
  });

  console.log(`Created demo user: ${user.email} (password: ${DEMO_PASSWORD})`);
  console.log(`Created ${transactions.length} sample transactions.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
