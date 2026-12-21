import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const moreDishes = [
  { name: 'Crispy Corn & Chili', category: 'Starters', price: 220, isVeg: true, description: 'Golden fried sweet corn tossed with cracked pepper, scallions, and tangy lime.' },
  { name: 'Tandoori Chicken Skewers', category: 'Starters', price: 380, isVeg: false, description: 'Smoky clay-oven chicken tikka skewers with pickled onions and green chutney.' },
  { name: 'Peri-Peri Loaded Fries', category: 'Starters', price: 240, isVeg: true, description: 'Crispy hand-cut fries drizzled with melted cheese sauce and spicy peri-peri dust.' },
  { name: 'Butter Chicken & Garlic Naan', category: 'Mains', price: 410, isVeg: false, description: 'Velvety tomato-butter chicken simmered with kasuri methi, served with two naans.' },
  { name: 'Veggie Supreme Wood-Fired Pizza', category: 'Mains', price: 420, isVeg: true, description: 'Bell peppers, olives, jalapeños, roasted corn, and gooey mozzarella.' },
  { name: 'Schezwan Veg Fried Rice', category: 'Mains', price: 290, isVeg: true, description: 'Wok-tossed aromatic rice with crunchy vegetables and fiery house Schezwan sauce.' },
  { name: 'Grilled Peri-Peri Chicken Bowl', category: 'Mains', price: 390, isVeg: false, description: 'Flame-grilled chicken breast over herb rice with charred corn salsa and garlic dip.' },
  { name: 'Watermelon Basil Mojito', category: 'Beverages', price: 170, isVeg: true, description: 'Fresh pressed watermelon juice muddled with basil, lime, and chilled soda.' },
  { name: 'Belgian Dark Chocolate Shake', category: 'Beverages', price: 230, isVeg: true, description: 'Thick, velvety milkshake blended with dark chocolate ganache and whipped cream.' },
  { name: 'Rose Cardamom Lassi', category: 'Beverages', price: 150, isVeg: true, description: 'Chilled churned yogurt sweetened with fragrant rose syrup and crushed pistachios.' },
  { name: 'Sizzling Chocolate Walnut Brownie', category: 'Desserts', price: 290, isVeg: true, description: 'Served on a hot skillet with toasted walnuts, vanilla scoop, and fudge sauce.' },
  { name: 'Mango Panna Cotta', category: 'Desserts', price: 250, isVeg: true, description: 'Silky Italian cream custard topped with bright Alphonso mango coulis.' },
];

async function main() {
  await prisma.menuItem.createMany({ data: moreDishes });
  console.log('Added 12 more dishes! Total is now 28.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); await pool.end(); });
