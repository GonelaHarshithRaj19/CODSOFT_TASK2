import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const menuItems = [
  { name: 'Crispy Paneer Tikka', category: 'Starters', price: 290, isVeg: true, description: 'Char-grilled cottage cheese marinated in spiced yogurt, mint chutney on the side.' },
  { name: 'Smoky Chicken Wings', category: 'Starters', price: 340, isVeg: false, description: 'Crispy wings tossed in house garlic-pepper and smoky BBQ glaze.' },
  { name: 'Truffle Mushroom Bruschetta', category: 'Starters', price: 260, isVeg: true, description: 'Toasted sourdough topped with roasted wild mushrooms, herbs, and garlic butter.' },
  { name: 'Garlic Butter Prawns', category: 'Starters', price: 420, isVeg: false, description: 'Pan-seared tiger prawns in lemon garlic butter with toasted chili flakes.' },
  { name: 'Margherita Wood-Fired Pizza', category: 'Mains', price: 380, isVeg: true, description: 'San Marzano tomato sauce, fresh mozzarella, basil leaves, and extra-virgin olive oil.' },
  { name: 'Paneer Butter Masala & Naan', category: 'Mains', price: 360, isVeg: true, description: 'Creamy tomato-cashew gravy served with two buttery garlic naans.' },
  { name: 'Hyderabadi Chicken Dum Biryani', category: 'Mains', price: 420, isVeg: false, description: 'Slow-cooked saffron basmati rice layered with spiced chicken, served with raita.' },
  { name: 'Classic Cheeseburger', category: 'Mains', price: 350, isVeg: false, description: 'Juicy grilled patty, aged cheddar, caramelized onions, house sauce, and crispy fries.' },
  { name: 'Penne Alfredo Pasta', category: 'Mains', price: 340, isVeg: true, description: 'Al dente penne tossed in silky parmesan cream sauce with broccoli and garlic bread.' },
  { name: 'Thai Green Curry & Rice', category: 'Mains', price: 390, isVeg: true, description: 'Fragrant coconut curry with seasonal vegetables and steamed jasmine rice.' },
  { name: 'Fresh Lime Soda', category: 'Beverages', price: 110, isVeg: true, description: 'Refreshing sweet or salted lime soda served chilled over crushed ice.' },
  { name: 'Iced Caramel Latte', category: 'Beverages', price: 190, isVeg: true, description: 'Double-shot espresso poured over cold milk and house caramel syrup.' },
  { name: 'Mango Mint Cooler', category: 'Beverages', price: 160, isVeg: true, description: 'Alphonso mango puree muddled with fresh mint and sparkling water.' },
  { name: 'Belgian Chocolate Brownie', category: 'Desserts', price: 240, isVeg: true, description: 'Warm fudgy dark chocolate brownie topped with vanilla bean gelato.' },
  { name: 'Classic Tiramisu', category: 'Desserts', price: 280, isVeg: true, description: 'Espresso-soaked savoiardi layered with whipped mascarpone and cocoa.' },
  { name: 'Gulab Jamun Cheesecake', category: 'Desserts', price: 260, isVeg: true, description: 'Creamy cardamom cheesecake finished with warm syrup-soaked jamun.' },
];

async function main() {
  await prisma.menuItem.createMany({ data: menuItems });

  await prisma.reservation.createMany({
    data: [
      { guestName: 'Aarav Sharma', phone: '9876543210', partySize: 4, date: '2026-12-22', timeSlot: '7:30 PM', notes: 'Window table if available' },
      { guestName: 'Priya Reddy', phone: '9123456780', partySize: 2, date: '2026-12-22', timeSlot: '8:00 PM', notes: 'Anniversary dinner' },
      { guestName: 'Rohan Verma', phone: '9988776655', partySize: 6, date: '2026-12-23', timeSlot: '1:00 PM', notes: 'Team lunch' },
    ],
  });

  console.log('Seeded 16 menu items and 3 reservations successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
