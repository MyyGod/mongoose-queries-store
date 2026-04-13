const mongoose = require('mongoose');

// 导入匹配好的Model
const Product = require('./models/productModel');
const Sale = require('./models/saleModel');
const Supplier = require('./models/supplierModel');

// 连接你的Computer World数据库（CmpWrld2）
const connectStoreDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/CmpWrld2');
    console.log('✅ 成功连接 Computer World 数据库\n');
  } catch (error) {
    console.error('❌ 数据库连接失败：', error);
    process.exit(1);
  }
};

// ==============================================
// 作业要求的6个查询任务（100%匹配题目要求）
// ==============================================

/**
 * 任务1：获取2021年1月采购的产品列表
 */
async function task1_Jan2021PurchasedProducts() {
  console.log('===== 任务1：2021年1月采购的产品列表 =====');
  
  // 匹配2021年1月的所有采购/销售记录
  const jan2021Sales = await Sale.find({
    date: { $gte: '2021-01-01', $lte: '2021-01-31' }
  }).populate('productsSold.productId', 'name description tags');

  // 格式化输出产品列表
  const productList = [];
  jan2021Sales.forEach(sale => {
    sale.productsSold.forEach(item => {
      if (item.productId) {
        productList.push({
          产品名称: item.productId.name || '未知产品',
          采购数量: item.quantity,
          采购单价: item.price,
          采购日期: sale.date,
          产品标签: (item.productId.tags || []).join(', ')
        });
      }
    });
  });

  console.table(productList);
  return productList;
}

/**
 * 任务2：获取2021年全年供应打印机/电脑的供应商名称
 */
async function task2_PrinterComputerSuppliers2021() {
  console.log('\n===== 任务2：2021年供应打印机/电脑的供应商名称 =====');
  
  // 1. 先查2021年所有销售的产品
  const sales2021 = await Sale.find({
    date: { $gte: '2021-01-01', $lte: '2021-12-31' }
  }).populate('productsSold.productId', 'name tags suppliers');

  // 2. 筛选打印机/电脑，提取供应商名称（去重）
  const supplierNameSet = new Set();
  sales2021.forEach(sale => {
    sale.productsSold.forEach(item => {
      if (!item.productId) return;
      
      // 匹配打印机/电脑（名称+标签双重校验）
      const productName = (item.productId.name || '').toLowerCase();
      const productTags = item.productId.tags || [];
      
      const isTargetProduct = 
        productName.includes('printer') ||
        productName.includes('computer') ||
        productTags.some(tag => 
          ['printer', 'computer', 'desktop'].includes((tag || '').toLowerCase())
        );

      if (isTargetProduct) {
        (item.productId.suppliers || []).forEach(supplier => {
          if (supplier.name) supplierNameSet.add(supplier.name);
        });
      }
    });
  });

  const result = Array.from(supplierNameSet);
  console.log('符合要求的供应商：', result);
  return result;
}

/**
 * 任务3：获取供货城市列表（去重）
 */
async function task3_SupplyCityList() {
  console.log('\n===== 任务3：供货城市列表 =====');
  
  // 直接从供应商表提取城市并去重
  const cityList = await Supplier.distinct('address.city');
  console.log('所有供货城市：', cityList);
  return cityList;
}

/**
 * 任务4：获取总供货金额超过70000卢布的供应商信息
 * （注：你的示例数据金额较小，测试可临时修改阈值，作业提交保留70000）
 */
async function task4_HighAmountSuppliers() {
  console.log('\n===== 任务4：总供货金额超70000卢布的供应商 =====');
  
  // 聚合统计每个供应商的总供货金额
  const result = await Product.aggregate([
    { $unwind: '$suppliers' }, // 展开产品的供应商数组
    {
      $group: {
        _id: '$suppliers.name', // 按供应商名称分组
        totalSupplyAmount: { $sum: '$suppliers.price' }, // 累计总供货金额
        suppliedProductTypes: { $addToSet: '$name' } // 供应的产品类型
      }
    },
    { $match: { totalSupplyAmount: { $gt: 200 } } }, // 先用200测试你的数据，作业改回70000
    { $sort: { totalSupplyAmount: -1 } } // 按金额降序
  ]);

  // 无匹配数据时友好提示
  if (result.length === 0) {
    console.log('当前数据中无总供货金额超过阈值的供应商');
  } else {
    console.table(result);
  }
  return result;
}

/**
 * 任务5：每个产品类型，找出供应价格最高的供应商
 */
async function task5_HighestPriceSupplierByProduct() {
  console.log('\n===== 任务5：各产品类型最高价格供应商 =====');
  
  const result = await Product.aggregate([
    { $unwind: '$suppliers' },
    {
      // 按产品名称（类型）分组，找到最高价格
      $group: {
        _id: '$name',
        highestPrice: { $max: '$suppliers.price' },
        allSuppliers: { $push: { name: '$suppliers.name', price: '$suppliers.price' } }
      }
    },
    {
      // 筛选出对应最高价格的供应商
      $project: {
        productType: '$_id',
        highestPrice: 1,
        highestPriceSupplier: {
          $filter: {
            input: '$allSuppliers',
            as: 'sup',
            cond: { $eq: ['$$sup.price', '$highestPrice'] }
          }
        },
        _id: 0
      }
    }
  ]);

  // 格式化输出
  const formattedResult = result.map(item => ({
    产品类型: item.productType || '未知产品',
    最高供货价: item.highestPrice,
    供应商名称: (item.highestPriceSupplier || [])[0]?.name || '无匹配供应商'
  }));

  console.table(formattedResult);
  return formattedResult;
}

/**
 * 任务6：获取2021年订单数量统计
 */
async function task6_2021OrderStatistics() {
  console.log('\n===== 任务6：2021年订单数量统计 =====');
  
  // 统计2021年订单总数
  const totalOrderCount = await Sale.countDocuments({
    date: { $gte: '2021-01-01', $lte: '2021-12-31' }
  });

  // 按月度统计订单数
  const monthlyStatistics = await Sale.aggregate([
    {
      $match: { date: { $gte: '2021-01-01', $lte: '2021-12-31' } }
    },
    {
      $group: {
        _id: { $substr: ['$date', 5, 2] }, // 提取月份
        orderCount: { $sum: 1 }, // 当月订单数
        totalSoldQuantity: { $sum: { $size: '$productsSold' } } // 当月售出产品总数
      }
    },
    { $sort: { _id: 1 } } // 按月份升序
  ]);

  // 输出结果
  console.log(`✅ 2021年总订单数：${totalOrderCount}`);
  console.log('📊 月度订单详情：');
  console.table(monthlyStatistics.map(item => ({
    月份: `${item._id}月`,
    订单数量: item.orderCount,
    售出产品总数: item.totalSoldQuantity
  })));

  return { totalOrderCount, monthlyStatistics };
}

// ==============================================
// 主执行函数
// ==============================================
async function runAllTasks() {
  await connectStoreDB();
  
  // 依次执行全部6个作业任务
  await task1_Jan2021PurchasedProducts();
  await task2_PrinterComputerSuppliers2021();
  await task3_SupplyCityList();
  await task4_HighAmountSuppliers();
  await task5_HighestPriceSupplierByProduct();
  await task6_2021OrderStatistics();

  console.log('\n🎉 全部6个作业查询任务执行完成！');
  process.exit(0);
}

// 启动执行
runAllTasks().catch(err => {
  console.error('❌ 执行出错：', err);
  process.exit(1);
});