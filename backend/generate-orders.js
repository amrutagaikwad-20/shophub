require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');

async function generateRealisticOrders() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get all products
    const products = await Product.find();
    if (products.length === 0) {
      console.log('❌ No products found. Run seed.js first');
      mongoose.disconnect();
      return;
    }

    // Get or create users
    let customer = await User.findOne({ username: 'customer' });
    let customer2 = await User.findOne({ username: 'john_doe' });
    let customer3 = await User.findOne({ username: 'jane_smith' });

    if (!customer2) {
      customer2 = await User.create({ username: 'john_doe', password: 'pass123', role: 'customer' });
    }
    if (!customer3) {
      customer3 = await User.create({ username: 'jane_smith', password: 'pass123', role: 'customer' });
    }

    console.log('👥 Users ready. Creating realistic orders...\n');

    // Delete existing test orders (but keep the first one if it has valid data)
    await Order.deleteMany({});

    // Create 15 realistic orders with varied products
    const users = [customer, customer2, customer3];
    const orders = [];

    for (let i = 0; i < 15; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      
      // Random number of items (1-5 products per order)
      const numItems = Math.floor(Math.random() * 5) + 1;
      const selectedProducts = [];
      const items = [];
      let total = 0;

      // Randomly pick products
      for (let j = 0; j < numItems; j++) {
        const product = products[Math.floor(Math.random() * products.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        
        items.push({
          product: product._id,
          quantity,
          price: product.price
        });
        total += product.price * quantity;
      }

      // Create order with varied dates (last 30 days)
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));

      const order = await Order.create({
        user: user._id,
        items,
        total,
        date,
        status: 'completed'
      });

      orders.push(order);
      console.log(`📦 Order ${i + 1}: ${user.username} - $${total.toFixed(2)} (${items.length} items)`);
    }

    console.log(`\n✅ Created ${orders.length} realistic orders\n`);

    // Now analyze the data
    console.log('📊 ANALYTICS SUMMARY:\n');

    const populatedOrders = await Order.find()
      .populate('user', 'username')
      .populate({
        path: 'items.product',
        select: 'name category price'
      })
      .lean();

    const totalRevenue = populatedOrders.reduce((sum, order) => sum + order.total, 0);
    const uniqueCustomers = new Set(populatedOrders.map(o => o.user._id.toString())).size;
    const avgOrder = populatedOrders.length ? totalRevenue / populatedOrders.length : 0;

    console.log(`💰 Total Revenue: $${totalRevenue.toFixed(2)}`);
    console.log(`📦 Total Orders: ${populatedOrders.length}`);
    console.log(`👥 Unique Customers: ${uniqueCustomers}`);
    console.log(`📊 Average Order Value: $${avgOrder.toFixed(2)}`);

    // Revenue by category
    const catChart = {};
    populatedOrders.forEach(order => {
      if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
          if (item.product && item.product.category) {
            const cat = item.product.category;
            const revenue = item.price * item.quantity;
            catChart[cat] = (catChart[cat] || 0) + revenue;
          }
        });
      }
    });

    console.log('\n💵 Revenue by Category:');
    Object.entries(catChart)
      .sort((a, b) => b[1] - a[1])
      .forEach(([cat, revenue]) => {
        const percentage = ((revenue / totalRevenue) * 100).toFixed(1);
        console.log(`   ${cat}: $${revenue.toFixed(2)} (${percentage}%)`);
      });

    // Top selling products
    const prodChart = {};
    populatedOrders.forEach(order => {
      if (order.items && order.items.length > 0) {
        order.items.forEach(item => {
          if (item.product && item.product.name) {
            const name = item.product.name;
            prodChart[name] = (prodChart[name] || 0) + item.quantity;
          }
        });
      }
    });

    const topProducts = Object.entries(prodChart).sort((a, b) => b[1] - a[1]).slice(0, 5);
    console.log('\n🏆 Top 5 Best Sellers:');
    topProducts.forEach((p, idx) => {
      console.log(`   ${idx + 1}. ${p[0]}: ${p[1]} units sold`);
    });

    // Customer purchase frequency
    const customerOrders = {};
    populatedOrders.forEach(order => {
      const username = order.user.username;
      customerOrders[username] = (customerOrders[username] || 0) + 1;
    });

    console.log('\n👥 Customer Orders:');
    Object.entries(customerOrders)
      .sort((a, b) => b[1] - a[1])
      .forEach(([user, count]) => {
        console.log(`   ${user}: ${count} orders`);
      });

    console.log('\n✅ Analytics setup complete! Backend is ready to serve real data.\n');

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

generateRealisticOrders();