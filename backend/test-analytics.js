require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./models/Order');
const User = require('./models/User');
const Product = require('./models/Product');

async function testAnalytics() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    const orders = await Order.find()
      .populate('user', 'username')
      .populate({
        path: 'items.product',
        select: 'name category price'
      })
      .lean();

    console.log('📊 ANALYTICS DATA TEST:\n');
    console.log('Total Orders:', orders.length);
    
    if (orders.length > 0) {
      console.log('\nFirst Order:');
      console.log(JSON.stringify(orders[0], null, 2));
      
      // Test category chart data
      const catChart = {};
      orders.forEach(order => {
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
      
      console.log('\n💰 Revenue by Category:');
      Object.entries(catChart).forEach(([cat, revenue]) => {
        console.log(`   ${cat}: $${revenue.toFixed(2)}`);
      });
      
      // Test top products
      const prodChart = {};
      orders.forEach(order => {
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
        console.log(`   ${idx + 1}. ${p[0]}: ${p[1]} sold`);
      });
    }

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
}

testAnalytics();