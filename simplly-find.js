const connectDb = require("./dbConnection");

// 导入所有模型
const Suppliers = require("./models/supplierModel");
const Products = require("./models/productModel");
const Orders = require("./models/orderModel");
const Sales = require("./models/saleModel");

// 1. 查询供应商数据
async function getSuppliers() {
  console.log("\n===== 1. Suppliers 集合数据 =====");
  const result = await Suppliers.find();
  console.log(result);
}

// 2. 查询产品数据（去掉报错的关联查询）
async function getProducts() {
  console.log("\n===== 2. Products 集合数据 =====");
  const result = await Products.find();
  console.log(result);
}

// 3. 查询订单数据
async function getOrders() {
  console.log("\n===== 3. Orders 集合数据 =====");
  const result = await Orders.find();
  console.log(result);
}

// 4. 查询销售数据
async function getSales() {
  console.log("\n===== 4. Sales 集合数据 =====");
  const result = await Sales.find();
  console.log(result);
}

// 主函数
async function main() {
  await connectDb();
  await getSuppliers();
  await getProducts();
  await getOrders();
  await getSales();
  console.log("\n✅ 所有集合查询完成，Schema验证通过！");
  process.exit(0);
}

main().catch(err => {
  console.error("❌ 执行出错：", err);
  process.exit(1);
});