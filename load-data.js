const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// 连接数据库
mongoose.connect('mongodb://localhost:27017/CmpWrld2').then(async () => {
  console.log('✅ 连接数据库成功');
  
  const db = mongoose.connection.db;

  // 1. 清空现有集合（防止重复）
  await db.collection('Products').deleteMany({});
  await db.collection('Sales').deleteMany({});
  await db.collection('Suppliers').deleteMany({});
  console.log('🧹 已清空现有数据');

  // 2. 读取你的三个JSON文件
  const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'CmpWrld2.Products.json'), 'utf-8'));
  const sales = JSON.parse(fs.readFileSync(path.join(__dirname, 'CmpWrld2.Sales.json'), 'utf-8'));
  const suppliers = JSON.parse(fs.readFileSync(path.join(__dirname, 'CmpWrld2.Suppliers.json'), 'utf-8'));

  // 3. 转换 _id 格式（把 $oid 转换成真正的 ObjectId）
  const transformId = (obj) => {
    if (Array.isArray(obj)) return obj.map(transformId);
    if (obj && typeof obj === 'object') {
      if (obj.$oid) return new mongoose.Types.ObjectId(obj.$oid);
      if (obj.$date) return new Date(obj.$date);
      const newObj = {};
      for (const key in obj) {
        newObj[key] = transformId(obj[key]);
      }
      return newObj;
    }
    return obj;
  };

  // 4. 插入数据
  await db.collection('Products').insertMany(transformId(products));
  await db.collection('Sales').insertMany(transformId(sales));
  await db.collection('Suppliers').insertMany(transformId(suppliers));

  console.log('✅ 数据导入成功！');
  console.log(`   - Products: ${products.length} 条`);
  console.log(`   - Sales: ${sales.length} 条`);
  console.log(`   - Suppliers: ${suppliers.length} 条`);

  // 5. 验证一下
  console.log('\n🔍 验证查询：');
  console.log('Products 第一条：', await db.collection('Products').findOne());
  
  process.exit(0);
}).catch(err => {
  console.error('❌ 出错：', err);
  process.exit(1);
});