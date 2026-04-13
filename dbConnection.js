const mongoose = require("mongoose");

// 二选一：本地数据库/老师给的远程数据库
const CONNECTION_STRING = 'mongodb://localhost:27017/CmpWrld';
// const CONNECTION_STRING = 'mongodb://User:User@isit.my.to:27017/CmpWrld';

const connectDb = async () => {
  try {
    console.log("正在连接数据库...");
    const connect = await mongoose.connect(CONNECTION_STRING, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log(
      "✅ 数据库连接成功！",
      `主机: ${connect.connection.host}`,
      `数据库名: ${connect.connection.name}`
    );
  } catch (err) {
    console.error("❌ 数据库连接失败：", err);
    process.exit(1);
  }
};

module.exports = connectDb;