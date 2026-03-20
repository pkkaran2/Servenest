import sequelize from './server/config/db';

async function checkSchema() {
  try {
    const [results] = await sequelize.query("PRAGMA table_info(products)");
    console.log('Products Table Info:', JSON.stringify(results, null, 2));
    
    const [offersResults] = await sequelize.query("PRAGMA table_info(offers)");
    console.log('Offers Table Info:', JSON.stringify(offersResults, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking schema:', error);
    process.exit(1);
  }
}

checkSchema();
