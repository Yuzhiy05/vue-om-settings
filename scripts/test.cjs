const fs = require('fs');
const path = require('path');

const model_names = ['xr-pssmlg', 'xr-mmsmlg', 'xr-ymsmlg', 'xr-smsmlg'];

const modelEnvPaths = model_names.map(name => {
    return path.resolve(__dirname, '../Client', name, '.env.development');
});

// 添加一个默认的 .env.development 路径（上一级目录）
const defaultEnvPath = path.resolve(__dirname, '..', '.env.development');

// 合并两者
const modelpath = [...modelEnvPaths, defaultEnvPath];

// 打印查看结果（调试用）

// 打印结果（调试用）
console.log('📦 所有环境配置文件路径:', modelpath);

// 后续你可以直接使用 modelpath 数组，比如遍历读取每个文件
modelpath.forEach((envPath, index) => {
    if (fs.existsSync(envPath)) {
        console.log(`[${index}] 使用环境文件:`, envPath);
    } else {
        console.warn(`⚠️ [${index}] 文件不存在: ${envPath}`);
    }
});