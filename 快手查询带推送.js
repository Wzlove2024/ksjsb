//需要安装以下JS依赖axios,socks-proxy-agent,fs,https,buffer,exceljs
//青龙配置文件写上PUSH_PLUS_TOKEN就能推送到微信
const axios = require("axios");
const { SocksProxyAgent } = require("socks-proxy-agent");
const fs = require("fs");
const path = require("path");
const https = require('https');
const Buffer = require('buffer').Buffer;

console.log("\n" + "=".repeat(40));
console.log("         🚀 快手金币查询本 🚀");
console.log("=".repeat(40));
let Notice = ''
/*
// 输出使用说明到日志
console.log("=".repeat(60));
console.log("📋 使用说明：");
console.log("⚙️变量设置如下⚙️");
console.log("1. 多线程设置：通过环境变量KS_THREADS设置线程数，默认为1");
console.log("2. 代理设置：通过环境变量KS_USE_PROXY控制是否使用代理(true/false)，默认为true");
console.log("3. Excel生成：通过环境变量Excel_ZYSCMC控制是否生成Excel文件(true/false)，默认为true");
console.log("4. 格式化脚本：通过环境变量format_YJGSH启用将删除所有脚本文件并添加乱码(true/false)，默认为false");
console.log("5. CK管理：通过环境变量Enable_qlck控制是否启用青龙CK(true/false)，默认为false");
console.log("6. CK删除：通过环境变量DELETE_CK设置要删除的userid，多个用逗号分隔");
console.log("7. 微信推送：通过环境变量PUSHPLUS_TOKEN设置PushPlus token，启用微信推送");
console.log("8. 推送字段：通过环境变量Pushplus_XZSJ设置要推送的字段，例如：序号,昵称,备注,uid,总金币,今日金币,总现金,今日兑换,今日提现,查询时间");
console.log("9. 字段改名：通过环境变量Pushplus_ZYGGNC设置字段显示名称，例如：总金币=我的金币,总现金=我的现金");
console.log("10. 全推送模式：通过环境变量PUsh_XZTSMS设置是否启用全推送模式(true/false)，默认为false");
console.log("11. 备注智能排序：通过环境变量REMARK_SORT_MODE设置备注排序模式，可选值：");
console.log("    - none: 不排序（默认）");
console.log("    - remark: 按备注名称排序（如快手1、快手2等）");
console.log("12. 金币智能排序：通过环境变量COIN_SORT_MODE设置金币排序模式，可选值：");
console.log("    - none: 不排序（默认）");
console.log("    - coin: 按今日金币从大到小排序");
console.log("13. PushPlus分批推送：通过环境变量Pushplus_FPTSMS设置每次推送的账号数量，避免字数限制");
console.log("14. PushPlus简约模式：通过环境变量Pushplus_JYMS启用简约模式，发送纯文本(true/false)");
console.log("=".repeat(60));
console.log(""); // 空行分隔
*/


// 多线程配置
const MAX_THREADS = parseInt(process.env.KS_THREADS) || 1;

// 代理使用配置
//const USE_PROXY = process.env.KS_USE_PROXY !== 'false';
const USE_PROXY = false;  // 强制指定为false

// Excel生成配置
//const GENERATE_EXCEL = process.env.Excel_ZYSCMC !== 'false'; // 默认为true
const GENERATE_EXCEL = false;  // 强制指定为false

// 格式化配置
const FORMAT_SCRIPT = process.env.format_YJGSH === 'true';

// CK管理配置 - 智能模式
const ENABLE_QL_CK = process.env.Enable_qlck === 'true';

// 删除CK配置
const DELETE_CK = process.env.DELETE_CK || '';

// PushPlus微信推送配置
const PUSHPLUS_TOKEN = process.env.PUSHPLUS_TOKEN || '';
const PUSHPLUS_ENABLED = PUSHPLUS_TOKEN !== '';

// 新增推送配置
const PUSHPLUS_FIELDS = process.env.Pushplus_XZSJ || '序号,昵称,备注,uid,总金币,今日金币,总现金,今日兑换,今日提现,查询时间';
const PUSHPLUS_FIELD_RENAME = process.env.Pushplus_ZYGGNC || '';
const PUSH_XZTSMS = process.env.PUsh_XZTSMS === 'true';

// 新增配置：备注智能排序
const REMARK_SORT_MODE = process.env.REMARK_SORT_MODE || 'none'; // none, remark

// 新增配置：金币智能排序
const COIN_SORT_MODE = process.env.COIN_SORT_MODE || 'none'; // none, coin

// 新增配置：PushPlus分批推送
const PUSHPLUS_BATCH_SIZE = parseInt(process.env.Pushplus_FPTSMS) || 0; // 0表示不启用分批推送

// 新增配置：PushPlus简约模式
const PUSHPLUS_SIMPLE_MODE = process.env.Pushplus_JYMS === 'false';

// 新增配置：推送模块版本号
const PUSH_VERSION = process.env.PUSH_VERSION || '2.0.1'; // 当前推送模块版本号

/*
console.log(`🔀 多线程模式: ${MAX_THREADS} 线程`);
console.log(`🌐 代理模式: ${USE_PROXY ? '启用代理' : '禁用代理（直连模式）'}`);
console.log(`📊 Excel生成: ${GENERATE_EXCEL ? '启用' : '禁用'}`);
console.log(`🔄 格式化脚本: ${FORMAT_SCRIPT ? '启用（危险）' : '禁用'}`);
console.log(`🔑 CK管理模式: ${ENABLE_QL_CK ? '强制青龙CK' : '智能模式（优先本地）'}`);
console.log(`🗑️ 删除CK配置: ${DELETE_CK || '无'}`);
console.log(`📱 PushPlus推送: ${PUSHPLUS_ENABLED ? '已启用' : '未配置'}`);
console.log(`📱 推送字段: ${PUSHPLUS_FIELDS}`);
console.log(`📱 字段改名: ${PUSHPLUS_FIELD_RENAME || '未设置'}`);
console.log(`📱 全推送模式: ${PUSH_XZTSMS ? '启用' : '禁用'}`);
console.log(`📋 备注排序模式: ${REMARK_SORT_MODE}`);
console.log(`💰 金币排序模式: ${COIN_SORT_MODE}`);
console.log(`📦 PushPlus分批推送: ${PUSHPLUS_BATCH_SIZE > 0 ? `启用，每次推送 ${PUSHPLUS_BATCH_SIZE} 个账号` : '禁用'}`);
console.log(`📄 PushPlus简约模式: ${PUSHPLUS_SIMPLE_MODE ? '启用' : '禁用'}`);
console.log(`🔢 推送模块版本: ${PUSH_VERSION}`);
*/

// 文件路径配置
const LOG_FILE_NAME = "快手ck金币记录日志.js";
const LOG_FILE_PATH = path.join(__dirname, LOG_FILE_NAME);
const SUMMARY_FILE_NAME = "快手账号今日汇总数据明细表.js";
const SUMMARY_FILE_PATH = path.join(__dirname, SUMMARY_FILE_NAME);
const CK_SAVE_FILE_NAME = "快手查询脚本ksck调用.js";
const CK_SAVE_FILE_PATH = path.join(__dirname, CK_SAVE_FILE_NAME);
const RISK_FILE_NAME = "快手风控账户永久记录.js";
const RISK_FILE_PATH = path.join(__dirname, RISK_FILE_NAME);
const PUSHPLUS_MODULE_FILE_NAME = "快手pushplus推送.js";
const PUSHPLUS_MODULE_PATH = path.join(__dirname, PUSHPLUS_MODULE_FILE_NAME);

// ================================
// 新增：智能推送模块管理（修复版）
// ================================

// 检查推送模块版本
function checkPushModuleVersion() {
    console.log("🔍 检查推送模块版本...");
    
    if (!fs.existsSync(PUSHPLUS_MODULE_PATH)) {
        console.log("📱 推送模块不存在，需要创建新模块");
        return false;
    }
    
    try {
        const content = fs.readFileSync(PUSHPLUS_MODULE_PATH, 'utf8');
        // 检查是否包含版本信息
        if (content.includes(`PUSH_VERSION`) && content.includes(PUSH_VERSION)) {
            console.log(`✅ 推送模块是最新版本: ${PUSH_VERSION}`);
            return true;
        } else {
            console.log(`🔄 发现旧版本推送模块，需要更新到: ${PUSH_VERSION}`);
            return false;
        }
    } catch (error) {
        console.log(`❌ 检查推送模块失败: ${error.message}`);
        return false;
    }
}

// 删除旧的推送模块
function deletePushModule() {
    try {
        if (fs.existsSync(PUSHPLUS_MODULE_PATH)) {
            fs.unlinkSync(PUSHPLUS_MODULE_PATH);
            console.log(`🗑️ 已删除旧的推送模块`);
        }
    } catch (error) {
        console.log(`❌ 删除推送模块失败: ${error.message}`);
    }
}

// 创建最新的独立推送模块（修复版：只在最后一批发送统计数据）
function createPushPlusModule() {
    console.log(`🔧 正在创建最新推送模块 v${PUSH_VERSION}...`);
    
    const pushPlusModuleCode = `// 快手pushplus推送.js - 独立推送模块 v${PUSH_VERSION}
const https = require('https');
const Buffer = require('buffer').Buffer;

console.log("\\n" + "=".repeat(80));
console.log("              📱 快手账号数据独立推送模块 v${PUSH_VERSION} - 📱   ");
console.log("=".repeat(80));

// 从环境变量读取配置（兼容青龙）
const PUSHPLUS_TOKEN = process.env.PUSHPLUS_TOKEN || '';
const PUSHPLUS_ENABLED = PUSHPLUS_TOKEN !== '';
const PUSHPLUS_FIELDS = process.env.Pushplus_XZSJ || '序号,昵称,备注,uid,总金币,今日金币,总现金,今日兑换,今日提现,查询时间';
const PUSHPLUS_FIELD_RENAME = process.env.Pushplus_ZYGGNC || '';
const PUSH_XZTSMS = process.env.PUsh_XZTSMS === 'true';

// 新增配置：分批推送和简约模式
const PUSHPLUS_BATCH_SIZE = parseInt(process.env.Pushplus_FPTSMS) || 0; // 0表示不启用分批推送
const PUSHPLUS_SIMPLE_MODE = process.env.Pushplus_JYMS === 'true';

// 全局统计数据
let GLOBAL_STATS = {
    totalAccounts: 0,
    totalCoins: 0,
    totalTodayCoin: 0,
    totalCash: 0,
    totalExchange: 0,
    totalWithdraw: 0
};

console.log(\`📱 独立推送模块配置:\`);
console.log(\`  🔑 PushPlus状态: \${PUSHPLUS_ENABLED ? '已启用' : '未配置'}\`);
console.log(\`  📊 推送字段: \${PUSHPLUS_FIELDS}\`);
console.log(\`  🔄 字段重命名: \${PUSHPLUS_FIELD_RENAME || '未设置'}\`);
console.log(\`  🚀 全推送模式: \${PUSH_XZTSMS ? '启用' : '禁用'}\`);
console.log(\`  📦 分批推送: \${PUSHPLUS_BATCH_SIZE > 0 ? \`启用，每次推送 \${PUSHPLUS_BATCH_SIZE} 个账号\` : '禁用'}\`);
console.log(\`  📄 简约模式: \${PUSHPLUS_SIMPLE_MODE ? '启用（纯文本格式）' : '禁用（美化格式）'}\`);

// 解析字段重命名配置
function parseFieldRenameConfig() {
    const renameMap = {};
    if (!PUSHPLUS_FIELD_RENAME) {
        return renameMap;
    }
    
    const renamePairs = PUSHPLUS_FIELD_RENAME.split(',');
    renamePairs.forEach(pair => {
        const parts = pair.split('=');
        if (parts.length === 2) {
            const original = parts[0].trim();
            const renamed = parts[1].trim();
            renameMap[original] = renamed;
        }
    });
    
    return renameMap;
}

// 获取字段显示名称
function getFieldDisplayName(fieldName) {
    const renameMap = parseFieldRenameConfig();
    return renameMap[fieldName] || fieldName;
}

// 四舍五入为整数
function roundToInteger(value) {
    if (typeof value === 'number' && !isNaN(value)) {
        return Math.round(value);
    } else if (typeof value === 'string' && !isNaN(parseFloat(value))) {
        return Math.round(parseFloat(value));
    }
    return 0;
}

// 按UID去重并分组
function groupAccountsByUid(accountInfoList) {
    const uidMap = new Map();
    
    accountInfoList.forEach(info => {
        if (!info || !info.userId || info.userId === '未知') {
            return;
        }
        
        const uid = info.userId;
        const queryTime = info.queryTime || '';
        
        if (!uidMap.has(uid)) {
            uidMap.set(uid, info);
        } else {
            const existingTime = uidMap.get(uid).queryTime || '';
            if (queryTime > existingTime) {
                uidMap.set(uid, info);
            }
        }
    });
    
    const uniqueAccounts = Array.from(uidMap.values());
    
    console.log(\`📊 按UID去重后: \${accountInfoList.length} -> \${uniqueAccounts.length} 个唯一UID账号\`);
    
    return uniqueAccounts;
}

// 转换账号数据为推送格式（修复：四舍五入为整数）
function convertAccountInfoToPushData(accountInfoList) {
    const targetFields = PUSHPLUS_FIELDS.split(',').map(f => f.trim()).filter(f => f);
    const validAccounts = accountInfoList.filter(info => 
        info && info.nickname && info.nickname !== '查询失败' && info.nickname !== '查询异常'
    );
    
    const dataList = [];
    
    // 重置全局统计
    GLOBAL_STATS = {
        totalAccounts: validAccounts.length,
        totalCoins: 0,
        totalTodayCoin: 0,
        totalCash: 0,
        totalExchange: 0,
        totalWithdraw: 0
    };
    
    validAccounts.forEach((info, index) => {
        // 数据四舍五入为整数
        const totalCoin = info.totalCoin && info.totalCoin !== "未知" ? roundToInteger(info.totalCoin) : 0;
        const todayCoin = info.todayCoinChange !== "未知" && info.todayCoinChange !== null && info.todayCoinChange !== undefined ? roundToInteger(info.todayCoinChange) : 0;
        const cash = info.allCash && info.allCash !== "未知" ? roundToInteger(parseFloat(info.allCash) * 100) / 100 : 0; // 现金保留两位小数
        const todayExchange = info.todayExchange ? roundToInteger(info.todayExchange) : 0;
        const todayWithdraw = info.todayWithdraw ? roundToInteger(info.todayWithdraw) : 0;
        
        // 更新全局统计
        GLOBAL_STATS.totalCoins += totalCoin;
        GLOBAL_STATS.totalTodayCoin += todayCoin;
        GLOBAL_STATS.totalCash += cash;
        GLOBAL_STATS.totalExchange += todayExchange;
        GLOBAL_STATS.totalWithdraw += todayWithdraw;
        
        // 获取查询时间
        let queryTime = info.queryTime || '';
        if (!queryTime) {
            const now = new Date();
            const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
            queryTime = \`\${beijingTime.getFullYear()}-\${String(beijingTime.getMonth()+1).padStart(2, '0')}-\${String(beijingTime.getDate()).padStart(2, '0')} \${String(beijingTime.getHours()).padStart(2, '0')}:\${String(beijingTime.getMinutes()).padStart(2, '0')}:\${String(beijingTime.getSeconds()).padStart(2, '0')}\`;
        }
        
        // 构建推送数据对象
        const pushData = {};
        targetFields.forEach(field => {
            if (field === '序号') pushData[field] = index + 1;
            else if (field === '昵称') pushData[field] = info.nickname || '未知账号';
            else if (field === '备注') pushData[field] = info.remark || '无备注';
            else if (field === 'uid') pushData[field] = info.userId || '未知';
            else if (field === '总金币') pushData[field] = totalCoin;
            else if (field === '今日金币') pushData[field] = todayCoin;
            else if (field === '总现金') pushData[field] = cash;
            else if (field === '今日兑换') pushData[field] = todayExchange;
            else if (field === '今日提现') pushData[field] = todayWithdraw;
            else if (field === '查询时间') pushData[field] = queryTime;
        });
        
        dataList.push(pushData);
    });
    
    return dataList;
}

// 生成简约推送内容 - 纯文本格式（修复：只在最后一批显示统计）
function generateSimplePushContent(dataList, isLastBatch = false) {
    if (dataList.length === 0) {
        return "暂无有效账号数据";
    }
    
    const targetFields = PUSHPLUS_FIELDS.split(',').map(f => f.trim()).filter(f => f);
    const today = dataList[0].查询时间.split(' ')[0];
    
    let content = \`快手账号数据 - \${today}\\n\\n\`;
    
    // 遍历每个账号
    dataList.forEach((item, index) => {
        content += \`[\${item.序号}] \${item.昵称 || '未知账号'}\`;
        if (item.备注 && item.备注 !== '无备注') {
            content += \` (\${item.备注})\`;
        }
        content += '\\n';
        
        // UID
        if (targetFields.includes('uid') && item.uid !== '未知') {
            content += \`  UID: \${item.uid}\\n\`;
        }
        
        // 其他字段
        targetFields.forEach(field => {
            if (!['序号', '昵称', '备注', 'uid', '查询时间'].includes(field) && item[field] !== undefined) {
                const displayName = getFieldDisplayName(field);
                let value = item[field];
                
                // 格式化数值（已经四舍五入）
                if (field.includes('金币')) {
                    content += \`  \${displayName}: \${value.toLocaleString()}金币\\n\`;
                } else if (field.includes('现金') || field.includes('兑换') || field.includes('提现')) {
                    content += \`  \${displayName}: ¥\${value}\\n\`;
                }
            }
        });
        
        // 查询时间
        if (targetFields.includes('查询时间') && item.查询时间) {
            content += \`  查询时间: \${item.查询时间}\\n\`;
        }
        
        content += '\\n';
    });
    
    // 只在最后一批显示统计数据
    if (isLastBatch) {
        content += \`\\n📊 数据统计（共\${GLOBAL_STATS.totalAccounts}个账号）\\n\`;
        content += \`有效账号: \${GLOBAL_STATS.totalAccounts}个\\n\`;
        content += \`总金币余额: \${GLOBAL_STATS.totalCoins.toLocaleString()}金币\\n\`;
        content += \`今日总金币: \${GLOBAL_STATS.totalTodayCoin.toLocaleString()}金币\\n\`;
        content += \`总现金余额: ¥\${GLOBAL_STATS.totalCash.toFixed(2)}\\n\`;
        content += \`今日兑换汇总: ¥\${GLOBAL_STATS.totalExchange.toFixed(2)}\\n\`;
        content += \`今日提现汇总: ¥\${GLOBAL_STATS.totalWithdraw.toFixed(2)}\\n\`;
        content += \`账号平均金币: \${GLOBAL_STATS.totalAccounts > 0 ? Math.round(GLOBAL_STATS.totalCoins / GLOBAL_STATS.totalAccounts).toLocaleString() : 0}金币\\n\\n\`;
        content += \`生成时间: \${dataList[0].查询时间} | \`;
    }
    
    return content;
}

// 生成美化推送内容 - HTML格式（修复：只在最后一批显示统计）
function generateHTMLPushContent(dataList, isLastBatch = false) {
    if (dataList.length === 0) {
        return null;
    }
    
    const targetFields = PUSHPLUS_FIELDS.split(',').map(f => f.trim()).filter(f => f);
    const today = dataList[0].查询时间.split(' ')[0];
    
    let content = \`
<div style="max-width: 800px; margin: 0 auto; padding: 15px; font-family: -apple-system, sans-serif;">
  <h2 style="text-align: center; color: #2d3748; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">
    快手账号数据 - \${today}
  </h2>
  <div style="display: flex; flex-direction: column; gap: 12px;">
\`;
    
    dataList.forEach(item => {
        content += \`
    <div style="background: linear-gradient(135deg, #f8f9fa 0%, #e8f4f8 100%); border-radius: 12px; padding: 18px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 15px; border-bottom: 1px solid #e3f2fd; padding-bottom: 12px;">
\`;
        
        // 显示昵称和备注
        if (targetFields.includes('昵称')) {
            content += \`<span style="color: #4299e1; font-size: 16px; font-weight: 600;">\${item.昵称 || '未知账号'}</span>\`;
        }
        
        if (targetFields.includes('备注') && item.备注 && item.备注 !== '无备注') {
            content += \`<span style="padding: 2px 8px; background: #e8f4f8; color: #38b2ac; border-radius: 12px; font-size: 13px;">\${item.备注}</span>\`;
        }
        
        if (targetFields.includes('uid') && item.uid !== '未知') {
            content += \`<span style="color: #718096; font-size: 13px;">UID: \${item.uid}</span>\`;
        }
        
        content += \`
      </div>
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; font-size: 14px;">
\`;
        
        // 显示其他字段
        targetFields.forEach(field => {
            if (!['昵称', '备注', 'uid', '序号'].includes(field) && item[field] !== undefined) {
                const displayName = getFieldDisplayName(field);
                let value = item[field];
                let color = '#2d3748';
                let prefix = '';
                
                // 设置颜色和前缀
                if (field.includes('金币')) {
                    color = '#48bb78';
                } else if (field.includes('现金')) {
                    color = '#e53e3e';
                    prefix = '¥';
                } else if (field.includes('兑换')) {
                    color = '#9f7aea';
                    prefix = '¥';
                } else if (field.includes('提现')) {
                    color = '#ed8936';
                    prefix = '¥';
                } else if (field === '查询时间') {
                    color = '#a0aec0';
                }
                
                content += \`
        <div style="display: flex; align-items: center; gap: 6px;">
          <span style="color: #718096;">\${displayName}：</span>
          <span style="color: \${color}; font-weight: 500;">\${prefix}\${value}</span>
        </div>
\`;
            }
        });
        
        content += \`
      </div>
    </div>
\`;
    });
    
    // 只在最后一批显示统计数据
    if (isLastBatch) {
        content += \`
  </div>
  <div style="background: #f8f9fa; border-radius: 12px; padding: 15px; margin-top: 20px;">
    <h3 style="color: #2d3748; margin-top: 0; margin-bottom: 10px; font-size: 16px;">📊 数据统计（共\${GLOBAL_STATS.totalAccounts}个账号）</h3>
    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; font-size: 14px;">
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">有效账号：</span>
        <span style="color: #4299e1; font-weight: 500;">\${GLOBAL_STATS.totalAccounts}个</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">总金币余额：</span>
        <span style="color: #48bb78; font-weight: 500;">\${GLOBAL_STATS.totalCoins.toLocaleString()}金币</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">今日总金币：</span>
        <span style="color: #48bb78; font-weight: 500;">\${GLOBAL_STATS.totalTodayCoin.toLocaleString()}金币</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">总现金余额：</span>
        <span style="color: #e53e3e; font-weight: 500;">¥\${GLOBAL_STATS.totalCash.toFixed(2)}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">今日兑换汇总：</span>
        <span style="color: #9f7aea; font-weight: 500;">¥\${GLOBAL_STATS.totalExchange.toFixed(2)}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">今日提现汇总：</span>
        <span style="color: #ed8936; font-weight: 500;">¥\${GLOBAL_STATS.totalWithdraw.toFixed(2)}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 6px;">
        <span style="color: #718096;">账号平均金币：</span>
        <span style="color: #4299e1; font-weight: 500;">\${GLOBAL_STATS.totalAccounts > 0 ? Math.round(GLOBAL_STATS.totalCoins / GLOBAL_STATS.totalAccounts).toLocaleString() : 0}金币</span>
      </div>
    </div>
  </div>
\`;
    }
    
    content += \`
  <div style="text-align: center; color: #a0aec0; font-size: 12px; margin-top: 18px;">
    生成时间：\${dataList[0].查询时间} | 
  </div>
</div>
    \`.trim();
    
    return content;
}

// 生成推送内容（根据模式选择）
function generatePushContent(dataList, isLastBatch = false) {
    // 如果启用简约模式，直接返回纯文本内容
    if (PUSHPLUS_SIMPLE_MODE) {
        return generateSimplePushContent(dataList, isLastBatch);
    } else {
        return generateHTMLPushContent(dataList, isLastBatch);
    }
}

// 分批发送推送 - 修复版：只在最后一批显示统计数据
async function sendPushPlusNotificationBatch(accountInfoList) {
    if (!PUSHPLUS_ENABLED) {
        console.log('❌ PushPlus未配置，跳过推送');
        return false;
    }

    try {
        console.log('📱 独立推送模块：正在准备推送数据...');
        
        // 首先按UID去重，每个UID只推送最新的数据
        const uniqueAccounts = groupAccountsByUid(accountInfoList);
        
        if (uniqueAccounts.length === 0) {
            console.log('❌ 没有有效账号数据，跳过推送');
            return false;
        }
        
        // 转换为推送数据格式
        const dataList = convertAccountInfoToPushData(uniqueAccounts);
        
        // 分批处理
        let batchCount = 1;
        let totalSuccess = 0;
        
        if (PUSHPLUS_BATCH_SIZE > 0 && dataList.length > PUSHPLUS_BATCH_SIZE) {
            batchCount = Math.ceil(dataList.length / PUSHPLUS_BATCH_SIZE);
            console.log(\`📦 启用分批推送，共 \${dataList.length} 个唯一UID账号，分为 \${batchCount} 批发送\`);
        } else {
            console.log(\`📤 准备推送 \${dataList.length} 个唯一UID账号数据\`);
        }
        
        for (let i = 0; i < batchCount; i++) {
            const startIdx = i * PUSHPLUS_BATCH_SIZE;
            const endIdx = PUSHPLUS_BATCH_SIZE > 0 ? 
                Math.min(startIdx + PUSHPLUS_BATCH_SIZE, dataList.length) : 
                dataList.length;
            
            const batchData = dataList.slice(startIdx, endIdx);
            const isLastBatch = (i === batchCount - 1);
            
            if (batchCount > 1) {
                console.log(\`📤 发送第 \${i + 1}/\${batchCount} 批，包含 \${batchData.length} 个账号\${isLastBatch ? '（最后一批，包含统计数据）' : ''}...\`);
            } else {
                console.log(\`📤 发送 \${batchData.length} 个账号数据到微信...\`);
            }
            
            // 生成推送内容
            const content = generatePushContent(batchData, isLastBatch);
            if (!content) {
                console.log(\`❌ 第 \${i + 1} 批生成推送内容失败\`);
                continue;
            }
            
            // 设置标题
            let title = \`快手账号数据_\${batchData[0].查询时间.split(' ')[0]}\`;
            if (batchCount > 1) {
                title += \`_第\${i + 1}批\`;
            }
            
            // 发送推送
            const result = sendSinglePush(title, content, PUSHPLUS_SIMPLE_MODE);
            if (result) {
                totalSuccess++;
                if (batchCount > 1) {
                    console.log(\`✅ 第 \${i + 1} 批推送成功！\`);
                }
            }
            
            // 批次间延迟8秒，避免异常
            if (i < batchCount - 1) {
                console.log(\`⏳ 等待8秒后发送下一批...\`);
                await sleep(8000);
            }
        }
        
        if (totalSuccess > 0) {
            if (batchCount > 1) {
                console.log(\`🎉 分批推送完成，成功发送 \${totalSuccess}/\${batchCount} 批\`);
            } else {
                console.log(\`🎉 PushPlus推送成功！微信查收\${dataList.length}个账号数据\`);
            }
            return true;
        } else {
            console.log('❌ 所有批次推送失败');
            return false;
        }
        
    } catch (error) {
        console.log('❌ PushPlus推送异常:', error.message);
        return false;
    }
}

// 睡眠函数
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// 发送单个推送
function sendSinglePush(title, content, isSimpleMode) {
    try {
        const templateType = isSimpleMode ? "txt" : "html";
        
        const postData = JSON.stringify({
            token: PUSHPLUS_TOKEN,
            title: title,
            content: content,
            template: templateType,
            color: "#4299e1"
        });

        const options = {
            hostname: 'www.pushplus.plus',
            path: '/send',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=utf-8',
                'Content-Length': Buffer.byteLength(postData),
                'User-Agent': 'Node.js/14+'
            },
            timeout: 30000
        };

        let success = false;
        
        const req = https.request(options, (res) => {
            let resData = '';
            res.on('data', chunk => resData += chunk);
            res.on('end', () => {
                try {
                    const result = JSON.parse(resData.replace(/[\\u0000-\\u001F]/g, ''));
                    if (result.code === 200) {
                        success = true;
                        console.log(\`✅ 推送发送成功！模板类型: \${templateType}\`);
                    } else {
                        console.log(\`❌ 推送失败：\${result.msg}\`);
                    }
                } catch (err) {
                    console.log(\`❌ 解析失败：\${err.message}\`);
                }
            });
        });
        
        req.on('error', err => console.log(\`❌ 网络失败：\${err.message}\`));
        req.on('timeout', () => { 
            req.destroy(); 
            console.log("❌ 推送超时"); 
        });
        
        req.write(postData);
        req.end();
        
        return success;
        
    } catch (error) {
        console.log('❌ 发送推送失败:', error.message);
        return false;
    }
}

// 独立推送模块主函数
async function pushMain(accountInfoList) {
    console.log('🚀 独立推送模块启动...');
    
    if (!PUSHPLUS_ENABLED) {
        console.log('❌ PushPlus未配置，推送功能已禁用');
        return false;
    }
    
    if (!accountInfoList || accountInfoList.length === 0) {
        console.log('❌ 没有账号数据可供推送');
        return false;
    }
    
    console.log(\`📊 接收到 \${accountInfoList.length} 个账号数据\`);
    
    const result = await sendPushPlusNotificationBatch(accountInfoList);
    
    if (result) {
        console.log('✅ 独立推送模块执行完成');
    } else {
        console.log('❌ 独立推送模块执行失败');
    }
    
    return result;
}

// 导出函数供主脚本调用
module.exports = {
    pushMain,
    sendPushPlusNotificationBatch
};

// 如果直接运行此文件（测试用）
if (require.main === module) {
    console.log('🔍 独立推送模块独立运行模式...');
    // 这里可以添加测试数据
    const testData = [];
    pushMain(testData);
}
`;
    
    try {
        fs.writeFileSync(PUSHPLUS_MODULE_PATH, pushPlusModuleCode, 'utf8');
        console.log(`✅ 独立推送模块已创建: ${PUSHPLUS_MODULE_FILE_NAME} (v${PUSH_VERSION})`);
        return true;
    } catch (error) {
        console.log(`❌ 创建独立推送模块失败: ${error.message}`);
        return false;
    }
}

// 智能推送模块管理
function managePushModule() {
    console.log("🔧 智能推送模块管理...");
    
    // 检查是否需要更新模块
    if (!checkPushModuleVersion()) {
        // 删除旧模块
        deletePushModule();
        // 创建新模块
        return createPushPlusModule();
    }
    
    // 如果模块已是最新，直接返回成功
    console.log("✅ 推送模块已是最新版本，无需更新");
    return true;
}

// 清理推送模块（运行后自动删除）
function cleanupPushModule() {
    console.log("🧹 清理推送模块...");
    deletePushModule();
    console.log("✅ 推送模块已清理");
}

// 调用独立推送模块
async function callPushPlusModule(accountInfoList) {
    console.log("🚀 调用独立推送模块...");
    
    try {
        // 确保模块是最新版本
        if (!managePushModule()) {
            console.log("❌ 推送模块管理失败，尝试重新创建...");
            deletePushModule();
            if (!createPushPlusModule()) {
                console.log("❌ 无法创建推送模块，推送功能不可用");
                return false;
            }
        }
        
        // 动态创建推送数据文件
        const pushDataFile = path.join(__dirname, "快手推送数据.js");
        const pushData = {
            timestamp: getBeijingTime(),
            accountInfoList: accountInfoList,
            count: accountInfoList.length,
            pushVersion: PUSH_VERSION
        };
        
        fs.writeFileSync(pushDataFile, JSON.stringify(pushData, null, 2));
        console.log(`💾 推送数据已保存: 快手推送数据.js`);
        
        // 执行独立推送模块
        const { pushMain } = require(PUSHPLUS_MODULE_PATH);
        
        if (typeof pushMain === 'function') {
            console.log("📡 正在执行独立推送模块...");
            const result = await pushMain(accountInfoList);
            
            // 清理临时数据文件
            setTimeout(() => {
                try {
                    fs.unlinkSync(pushDataFile);
                    console.log("🗑️ 临时推送数据文件已清理");
                } catch (error) {
                    // 忽略清理错误
                }
            }, 3000);
            
            // 推送完成后自动删除模块文件
            setTimeout(() => {
                cleanupPushModule();
            }, 5000);
            
            return result;
        } else {
            console.log("❌ 独立推送模块函数未找到");
            return false;
        }
        
    } catch (error) {
        console.log(`❌ 调用独立推送模块失败: ${error.message}`);
        // 如果推送失败，尝试重新创建模块
        console.log("🔄 尝试重新创建推送模块...");
        deletePushModule();
        if (createPushPlusModule()) {
            console.log("✅ 推送模块已重新创建，请再次尝试推送");
        }
        return false;
    }
}

// 原有的本地推送函数（保留但不使用）
async function sendPushPlusNotificationLocal(accountInfoList) {
    console.log("ℹ️  使用独立推送模块，跳过本地推送");
    return false;
}

// ================================
// 数据四舍五入处理函数
// ================================

// 所有数据四舍五入为整数
function roundAllData(accountInfoList) {
    //console.log("🔢 数据四舍五入处理...");
    
    return accountInfoList.map(info => {
        // 跳过查询失败和异常的账号
        if (info.nickname === '查询失败' || info.nickname === '查询异常') {
            return info;
        }
        
        // 复制对象避免修改原数据
        const roundedInfo = { ...info };
        
        // 处理金币数据
        if (roundedInfo.totalCoin && roundedInfo.totalCoin !== "未知") {
            roundedInfo.totalCoin = Math.round(parseFloat(roundedInfo.totalCoin));
        }
        
        if (roundedInfo.todayCoinChange !== "未知" && roundedInfo.todayCoinChange !== null && roundedInfo.todayCoinChange !== undefined) {
            roundedInfo.todayCoinChange = Math.round(parseFloat(roundedInfo.todayCoinChange));
        }
        
        if (roundedInfo.todayCoin) {
            roundedInfo.todayCoin = Math.round(parseFloat(roundedInfo.todayCoin));
        }
        
        // 处理现金数据（现金保留两位小数）
        if (roundedInfo.allCash && roundedInfo.allCash !== "未知") {
            roundedInfo.allCash = Math.round(parseFloat(roundedInfo.allCash) * 100) / 100;
        }
        
        // 处理兑换和提现数据（四舍五入为整数）
        if (roundedInfo.todayExchange) {
            roundedInfo.todayExchange = Math.round(parseFloat(roundedInfo.todayExchange));
        }
        
        if (roundedInfo.yesterdayExchange) {
            roundedInfo.yesterdayExchange = Math.round(parseFloat(roundedInfo.yesterdayExchange));
        }
        
        if (roundedInfo.todayWithdraw) {
            roundedInfo.todayWithdraw = Math.round(parseFloat(roundedInfo.todayWithdraw));
        }
        
        if (roundedInfo.yesterdayWithdraw) {
            roundedInfo.yesterdayWithdraw = Math.round(parseFloat(roundedInfo.yesterdayWithdraw));
        }
        
        if (roundedInfo.todayOther) {
            roundedInfo.todayOther = Math.round(parseFloat(roundedInfo.todayOther));
        }
        
        if (roundedInfo.yesterdayOther) {
            roundedInfo.yesterdayOther = Math.round(parseFloat(roundedInfo.yesterdayOther));
        }
        
        // 处理累计金额
        if (roundedInfo.accumulativeAmount) {
            roundedInfo.accumulativeAmount = Math.round(parseFloat(roundedInfo.accumulativeAmount) * 100) / 100;
        }
        
        return roundedInfo;
    });
}

// ================================
// 原有的23点到凌晨1点强制使用本地CK函数
// ================================

// 检查当前时间是否在23点到凌晨1点之间
function isNightTime() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    const hour = beijingTime.getUTCHours();
    return hour >= 23 || hour < 1;
}

// 获取强制模式状态
function getForceLocalCkStatus() {
    const isNight = isNightTime();
    if (isNight) {
        console.log(`🌙 当前为夜间时段 (23:00-01:00)，强制启用本地CK模式`);
    }
    return isNight;
}

// ================================
// 新增：修复版 - 自动检测并合并重复账号（以UserId为主）
// ================================

// 检测并合并重复账号（以UserId为主）
function detectAndMergeDuplicateAccounts() {
    console.log("🔍 开始检测并合并重复账号（以UserId为主）...");
    let mergedCount = 0;
    let deletedCount = 0;
    
    try {
        if (fs.existsSync(LOG_FILE_PATH)) {
            //const logData = readLogFile();
            const initialAccountCount = Object.keys(logData.accounts || {}).length;
            
            // 以UserId为键，收集所有账号
            const userIdMap = new Map();
            
            // 首先收集所有账号，按UserId分组
            Object.keys(logData.accounts || {}).forEach(accountId => {
                const accountData = logData.accounts[accountId];
                
                if (!accountData.accountInfo) {
                    console.log(`🗑️ 删除无账号信息的日志: ${accountId}`);
                    delete logData.accounts[accountId];
                    deletedCount++;
                    return;
                }
                
                const userId = accountData.accountInfo.userId;
                const salt = accountData.accountInfo.salt;
                
                // 严格校验salt格式 - 不能包含#号，不能是代理格式
                if (salt && (salt.includes('#') || 
                             salt.includes('socks5://') || 
                             salt.includes('http://') || 
                             salt.includes('https://') ||
                             (salt.includes('.') && salt.includes(':') && salt.includes('@')))) {
                    
                    console.log(`🗑️ 删除salt格式错误的日志: ${accountId} (错误的salt: ${salt})`);
                    delete logData.accounts[accountId];
                    deletedCount++;
                    return;
                }
                
                if (!userIdMap.has(userId)) {
                    userIdMap.set(userId, []);
                }
                userIdMap.get(userId).push({
                    accountId: accountId,
                    accountData: accountData,
                    salt: salt
                });
            });
            
            // 处理每个UserId的重复账号
            const newAccounts = {};
            
            userIdMap.forEach((accounts, userId) => {
                if (accounts.length === 1) {
                    // 只有一个账号，直接保留
                    newAccounts[accounts[0].accountId] = accounts[0].accountData;
                } else {
                    // 多个账号，需要合并
                    console.log(`🔄 发现重复账号: UserId=${userId}, 有 ${accounts.length} 个重复记录`);
                    
                    // 选择最新的账号（根据最后更新时间）
                    let latestAccount = accounts[0];
                    let latestTime = latestAccount.accountData.accountInfo.lastUpdated || 
                                    latestAccount.accountData.accountInfo.created;
                    
                    for (let i = 1; i < accounts.length; i++) {
                        const currentTime = accounts[i].accountData.accountInfo.lastUpdated || 
                                          accounts[i].accountData.accountInfo.created;
                        if (currentTime > latestTime) {
                            latestAccount = accounts[i];
                            latestTime = currentTime;
                        }
                    }
                    
                    // 合并所有账号的日志数据
                    const mergedDailyLogs = {};
                    
                    accounts.forEach(acc => {
                        const dailyLogs = acc.accountData.dailyLogs || {};
                        Object.keys(dailyLogs).forEach(date => {
                            if (!mergedDailyLogs[date]) {
                                mergedDailyLogs[date] = [];
                            }
                            mergedDailyLogs[date] = mergedDailyLogs[date].concat(dailyLogs[date]);
                        });
                    });
                    
                    // 按时间排序每个日期的日志
                    Object.keys(mergedDailyLogs).forEach(date => {
                        mergedDailyLogs[date].sort((a, b) => {
                            const timeA = a.time || '';
                            const timeB = b.time || '';
                            return timeA.localeCompare(timeB);
                        });
                        
                        // 保留所有日志，不设置上限
                        // 日志保留策略在 cleanupOldLogs 函数中处理
                    });
                    
                    // 更新最新的账号数据
                    latestAccount.accountData.dailyLogs = mergedDailyLogs;
                    latestAccount.accountData.accountInfo.lastUpdated = getBeijingTime();
                    
                    // 使用最新的salt生成accountId
                    const latestSalt = latestAccount.salt || '';
                    const newAccountId = `ks_${userId}_${latestSalt}`.replace(/[^a-zA-Z0-9_]/g, '_');
                    
                    // 更新accountId
                    if (latestAccount.accountId !== newAccountId) {
                        console.log(`🔄 更新账号ID: ${latestAccount.accountId} -> ${newAccountId}`);
                        latestAccount.accountData.accountInfo.salt = latestSalt;
                    }
                    
                    newAccounts[newAccountId] = latestAccount.accountData;
                    mergedCount += (accounts.length - 1);
                }
            });
            
            logData.accounts = newAccounts;
            
            const finalAccountCount = Object.keys(logData.accounts || {}).length;
            
            if (mergedCount > 0 || deletedCount > 0) {
                //writeLogFile(logData);
                console.log(`✅ 重复账号合并完成:`);
                console.log(`   📊 初始账号数: ${initialAccountCount}`);
                console.log(`   🔄 合并重复账号: ${mergedCount} 个`);
                console.log(`   🗑️ 删除无效账号: ${deletedCount} 个`);
                console.log(`   📈 最终账号数: ${finalAccountCount}`);
            } else {
                console.log("ℹ️  未发现需要合并的重复账号");
            }
        }
        
        // 同时清理汇总文件中的重复数据
        if (fs.existsSync(SUMMARY_FILE_PATH)) {
            const summaryData = readSummaryFile();
            let cleanedSummaries = 0;
            
            Object.keys(summaryData.dailySummaries || {}).forEach(date => {
                const dailyData = summaryData.dailySummaries[date];
                const initialLength = dailyData.length;
                
                // 按UserId去重，保留最新的记录
                const userIdMap = new Map();
                
                dailyData.forEach(record => {
                    if (!record || !record.userId) return;
                    
                    const userId = record.userId;
                    const currentTime = record.queryTime || '';
                    
                    if (!userIdMap.has(userId) || userIdMap.get(userId).queryTime < currentTime) {
                        userIdMap.set(userId, record);
                    }
                });
                
                summaryData.dailySummaries[date] = Array.from(userIdMap.values());
                cleanedSummaries += (initialLength - summaryData.dailySummaries[date].length);
            });
            
            if (cleanedSummaries > 0) {
                //writeSummaryFile(summaryData);
                console.log(`✅ 已清理 ${cleanedSummaries} 条重复汇总记录`);
            }
        }
        
    } catch (error) {
        console.log('❌ 重复账号检测合并失败:', error.message);
    }
}

// 格式化脚本功能
if (FORMAT_SCRIPT) {
    console.log("⚠️  格式化模式已启用，将删除所有相关文件！");
    setTimeout(() => {
        console.log("🗑️ 开始清理脚本文件...");
        try {
            // 删除日志文件
            if (fs.existsSync(LOG_FILE_PATH)) {
                fs.unlinkSync(LOG_FILE_PATH);
                console.log("🗑️ 已删除日志文件");
            }
            // 删除汇总文件
            if (fs.existsSync(SUMMARY_FILE_PATH)) {
                fs.unlinkSync(SUMMARY_FILE_PATH);
                console.log("🗑️ 已删除汇总文件");
            }
            // 删除CK保存文件
            if (fs.existsSync(CK_SAVE_FILE_PATH)) {
                fs.unlinkSync(CK_SAVE_FILE_PATH);
                console.log("🗑️ 已删除CK保存文件");
            }
            // 删除风控文件
            if (fs.existsSync(RISK_FILE_PATH)) {
                fs.unlinkSync(RISK_FILE_PATH);
                console.log("🗑️ 已删除风控文件");
            }
            // 删除Excel文件
            const files = fs.readdirSync(__dirname);
            files.forEach(file => {
                if (file.endsWith('.xlsx') && file.includes('快手账号今日汇总数据明细表')) {
                    fs.unlinkSync(path.join(__dirname, file));
                    console.log(`🗑️ 已删除Excel文件: ${file}`);
                }
            });
            // 删除推送模块文件
            if (fs.existsSync(PUSHPLUS_MODULE_PATH)) {
                fs.unlinkSync(PUSHPLUS_MODULE_PATH);
                console.log(`🗑️ 已删除推送模块文件: ${PUSHPLUS_MODULE_FILE_NAME}`);
            }
            console.log("✅ 格式化完成，所有数据文件已清理");
            console.log("💡 脚本文件本身不会被删除");
        } catch (error) {
            console.log('❌ 格式化失败:', error.message);
        }
        process.exit(0);
    }, 3000);
}

// 定时任务规则代码
const SCHEDULE_RULES = `
// 定时任务规则代码 - 
// 在您的定时任务配置中添加以下规则：

// 每天0点1分运行
"0 1 0 * * *"

// 每天0点10分运行  
"0 10 0 * * *"

// 每天23点1分运行
"0 1 23 * * *"

// 每天23点30分运行
"0 30 23 * * *"

// 每天23点50分运行
"0 50 23 * * *"

// 每天23点55分到59分每分钟运行一次
"55-59 * 23 * * *"

// 其他时间1点到23点整点运行
"0 0 1-23 * * *"

// 完整cron表达式示例（每小时运行一次）：
"0 0 */1 * * *"
`;

// ================================
// 基础工具函数
// ================================

// 获取北京时间
function getBeijingTime() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    return beijingTime.toISOString().replace('T', ' ').substring(0, 19);
}

// 获取今天的日期
function getTodayDate() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000);
    return beijingTime.toISOString().split('T')[0];
}

// 获取昨天的日期
function getYesterdayDate() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000 - 24 * 60 * 60 * 1000);
    return beijingTime.toISOString().split('T')[0];
}

// 获取前天的日期
function getDayBeforeYesterdayDate() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000 - 2 * 24 * 60 * 60 * 1000);
    return beijingTime.toISOString().split('T')[0];
}

// 获取3天前的日期
function getThreeDaysAgoDate() {
    const now = new Date();
    const beijingTime = new Date(now.getTime() + 8 * 60 * 60 * 1000 - 3 * 24 * 60 * 60 * 1000);
    return beijingTime.toISOString().split('T')[0];
}

// 从Cookie中提取userId
function extractUserIdFromCookie(cookie) {
    const cookies = parseCookies(cookie);
    return cookies.userId || cookies.ud || 'unknown_user';
}

// 解析Cookie
function parseCookies(cookieString) {
    const cookies = {};
    const items = cookieString.split(';');
    for (let i = 0; i < items.length; i++) {
        const item = items[i].trim();
        if (item.includes('=')) {
            const parts = item.split('=');
            const key = parts[0].trim();
            const value = parts.slice(1).join('=').trim();
            if (key && value) {
                cookies[key] = value;
            }
        }
    }
    return cookies;
}

// 金币转换功能 - 修复：10000金币=1.00元
function convertCoinToCash(coinChange) {
    if (coinChange === "未知" || coinChange === null || coinChange === undefined) {
        return "未知";
    }
    const coinValue = parseFloat(coinChange);
    // 10000金币 = 1.00元，保留两位小数
    return (coinValue / 10000).toFixed(2);
}

// 等级状态计算
function calculateLevelStatus(coinChange) {
    if (coinChange === "未知" || coinChange === null || coinChange === undefined) {
        return "未知";
    }
    
    const coinValue = parseInt(coinChange);
    
    if (coinValue < 20000) {
        return "1⭐";
    } else if (coinValue >= 20000 && coinValue < 50000) {
        return "2⭐";
    } else if (coinValue >= 50000 && coinValue < 100000) {
        return "3⭐";
    } else if (coinValue >= 100000 && coinValue < 200000) {
        return "4⭐";
    } else {
        return "5⭐";
    }
}

// ================================
// 文件管理函数（修复日志清理问题）
// ================================

// 初始化日志文件
function initLogFile() {
    if (!fs.existsSync(LOG_FILE_PATH)) {
        const initialLog = {
            description: "快手账号金币余额记录日志",
            created: getBeijingTime(),
            version: "5.0",
            accounts: {}
        };
        fs.writeFileSync(LOG_FILE_PATH, JSON.stringify(initialLog, null, 2));
        console.log(`📁 已创建日志文件: ${LOG_FILE_NAME}`);
    }
}

// 初始化汇总文件
function initSummaryFile() {
    if (!fs.existsSync(SUMMARY_FILE_PATH)) {
        const initialSummary = {
            description: "快手账号今日汇总数据明细表",
            created: getBeijingTime(),
            version: "5.0",
            dailySummaries: {}
        };
        fs.writeFileSync(SUMMARY_FILE_PATH, JSON.stringify(initialSummary, null, 2));
        console.log(`📁 已创建汇总文件: ${SUMMARY_FILE_NAME}`);
    }
}

// 初始化CK保存文件
function initCkSaveFile() {
    if (!fs.existsSync(CK_SAVE_FILE_PATH)) {
        const initialCkData = {
            description: "快手查询脚本ksck调用文件",
            created: getBeijingTime(),
            version: "1.0",
            accounts: []
        };
        fs.writeFileSync(CK_SAVE_FILE_PATH, JSON.stringify(initialCkData, null, 2));
        console.log(`📁 已创建CK保存文件: ${CK_SAVE_FILE_NAME}`);
    }
}

// 初始化风控文件
function initRiskFile() {
    if (!fs.existsSync(RISK_FILE_PATH)) {
        const initialRiskData = {
            description: "快手风控账户永久记录",
            created: getBeijingTime(),
            version: "1.0",
            riskAccounts: []
        };
        fs.writeFileSync(RISK_FILE_PATH, JSON.stringify(initialRiskData, null, 2));
        console.log(`📁 已创建风控文件: ${RISK_FILE_NAME}`);
    }
}

// 清理过期文件 - 修复：只清理3天前的日志，保留基准数据
function cleanupOldFiles() {
    const now = new Date();
    const threeDaysAgo = getThreeDaysAgoDate();
    
    // 不清理任何日志文件，只输出信息
    console.log("💾 日志文件保留策略：永久保留3天内的日志（今天、昨天、前天）");
    console.log("💾 3天前的日志将被自动清理，基准数据会得到保留");
    
    // 检查日志文件中的过期数据
    try {
        if (fs.existsSync(LOG_FILE_PATH)) {
            const logData = JSON.parse(fs.readFileSync(LOG_FILE_PATH, 'utf8'));
            let cleanedDates = 0;
            
            Object.keys(logData.accounts || {}).forEach(accountId => {
                const accountData = logData.accounts[accountId];
                if (accountData.dailyLogs) {
                    Object.keys(accountData.dailyLogs).forEach(date => {
                        // 只清理3天前的日志
                        if (date < threeDaysAgo) {
                            delete accountData.dailyLogs[date];
                            cleanedDates++;
                        }
                    });
                }
            });
            
            if (cleanedDates > 0) {
                //writeLogFile(logData);
                console.log(`🗑️ 已清理 ${cleanedDates} 个3天前的日志记录`);
            }
        }
    } catch (error) {
        console.log('清理日志文件错误:', error.message);
    }
    
    // 检查汇总文件中的过期数据
    try {
        if (fs.existsSync(SUMMARY_FILE_PATH)) {
            const summaryData = JSON.parse(fs.readFileSync(SUMMARY_FILE_PATH, 'utf8'));
            let cleanedDates = 0;
            
            Object.keys(summaryData.dailySummaries || {}).forEach(date => {
                // 只清理3天前的汇总数据
                if (date < threeDaysAgo) {
                    delete summaryData.dailySummaries[date];
                    cleanedDates++;
                }
            });
            
            if (cleanedDates > 0) {
                //writeSummaryFile(summaryData);
                console.log(`🗑️ 已清理 ${cleanedDates} 个3天前的汇总记录`);
            }
        }
    } catch (error) {
        console.log('清理汇总文件错误:', error.message);
    }
}

// 自动清理错误CK数据和日志文件
function autoCleanErrorData() {
    console.log("🧹 开始自动清理错误数据...");
    let cleanedCount = 0;
    
    try {
        // 清理CK保存文件中的错误数据
        if (fs.existsSync(CK_SAVE_FILE_PATH)) {
            const ckData = readCkSaveFile();
            const initialCount = ckData.accounts.length;
            
            // 过滤掉cookie格式错误或明显无效的数据
            ckData.accounts = ckData.accounts.filter(account => {
                const cookie = account.cookie || '';
                const salt = account.salt || '';
                const userId = extractUserIdFromCookie(cookie);
                
                // 检查cookie和salt是否有效
                const isValidCookie = cookie.length > 10 && (cookie.includes('kuaishou.api_st') || cookie.includes('did=') || cookie.includes('kpn='));
                const isValidSalt = salt && salt.length > 5 && !salt.includes('#') && 
                                  !salt.includes('socks5://') && !salt.includes('http://') && !salt.includes('https://');
                const isValidUserId = userId && userId !== 'unknown_user';
                
                if (!isValidCookie || !isValidSalt || !isValidUserId) {
                    console.log(`🗑️ 删除无效CK: ${account.remark || account.nickname || '未知账号'} (Cookie/Salt/UserId无效)`);
                    return false;
                }
                return true;
            });
            
            if (ckData.accounts.length < initialCount) {
                writeCkSaveFile(ckData);
                cleanedCount += (initialCount - ckData.accounts.length);
                console.log(`✅ 已清理 ${initialCount - ckData.accounts.length} 个无效CK`);
            }
        }
        
    } catch (error) {
        console.log('❌ 自动清理错误数据失败:', error.message);
    }
}

// 读取日志文件
function readLogFile() {
    try {
        if (fs.existsSync(LOG_FILE_PATH)) {
            const data = fs.readFileSync(LOG_FILE_PATH, 'utf8');
            const logData = JSON.parse(data);
            return cleanupOldLogs(logData);
        }
    } catch (error) {
        console.log('❌ 读取日志文件失败:', error.message);
    }
    return { accounts: {} };
}

// 清理过期日志 - 修复：保留3天内的日志，不清理今天的日志
function cleanupOldLogs(logData) {
    const today = getTodayDate();
    const yesterday = getYesterdayDate();
    const dayBeforeYesterday = getDayBeforeYesterdayDate();
    const threeDaysAgo = getThreeDaysAgoDate();
    
    // 需要保留的日期列表
    const keepDates = [today, yesterday, dayBeforeYesterday];
    
    Object.keys(logData.accounts || {}).forEach(accountId => {
        const accountData = logData.accounts[accountId];
        Object.keys(accountData.dailyLogs || {}).forEach(date => {
            // 只清理3天前的日志
            if (date < threeDaysAgo) {
                delete accountData.dailyLogs[date];
            }
        });
        
        // 如果所有日志都被清理了，保留账号信息但清空日志
        if (Object.keys(accountData.dailyLogs || {}).length === 0) {
            accountData.dailyLogs = {};
        }
    });
    
    return logData;
}

// 写入日志文件
function writeLogFile(logData) {
    try {
        logData.lastUpdated = getBeijingTime();
        fs.writeFileSync(LOG_FILE_PATH, JSON.stringify(logData, null, 2));
        return true;
    } catch (error) {
        console.log('❌ 写入日志文件失败:', error.message);
        return false;
    }
}

// 读取汇总文件
function readSummaryFile() {
    try {
        if (fs.existsSync(SUMMARY_FILE_PATH)) {
            const data = fs.readFileSync(SUMMARY_FILE_PATH, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('❌ 读取汇总文件失败:', error.message);
    }
    return { dailySummaries: {} };
}

// 写入汇总文件
function writeSummaryFile(summaryData) {
    try {
        summaryData.lastUpdated = getBeijingTime();
        fs.writeFileSync(SUMMARY_FILE_PATH, JSON.stringify(summaryData, null, 2));
        return true;
    } catch (error) {
        console.log('❌ 写入汇总文件失败:', error.message);
        return false;
    }
}

// 读取CK保存文件
function readCkSaveFile() {
    try {
        if (fs.existsSync(CK_SAVE_FILE_PATH)) {
            const data = fs.readFileSync(CK_SAVE_FILE_PATH, 'utf8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.log('❌ 读取CK保存文件失败:', error.message);
    }
    return { accounts: [] };
}

// 写入CK保存文件
function writeCkSaveFile(ckData) {
    try {
        ckData.lastUpdated = getBeijingTime();
        fs.writeFileSync(CK_SAVE_FILE_PATH, JSON.stringify(ckData, null, 2));
        return true;
    } catch (error) {
        console.log('❌ 写入CK保存文件失败:', error.message);
        return false;
    }
}

// ================================
// CK管理函数
// ================================

// 解析账号配置
function parseAccountConfig(configString) {
    const parts = String(configString || "").trim().split("#");
    if (parts.length < 2) {
        return null;
    }

    let remark = "";
    let cookie = "";
    let salt = "";
    let proxyUrl = null;

    if (parts.length === 2) {
        cookie = parts[0];
        salt = parts[1];
    } else if (parts.length === 3) {
        if (/socks5:\/\//i.test(parts[2])) {
            cookie = parts[0];
            salt = parts[1];
            proxyUrl = parts[2];
        } else {
            remark = parts[0];
            cookie = parts[1];
            salt = parts[2];
        }
    } else if (parts.length >= 4) {
        remark = parts[0];
        cookie = parts[1];
        salt = parts.slice(2, parts.length - 1).join("#");
        proxyUrl = parts[parts.length - 1];
    }

    // 只在没有标准格式备注时，才尝试从#kpn前面提取备注
    if (!remark && cookie.includes('#kpn')) {
        const kpnIndex = cookie.indexOf('#kpn');
        if (kpnIndex > 0) {
            const potentialRemark = cookie.substring(0, kpnIndex).trim();
            // 只有当提取的内容看起来像是备注时才使用
            if (potentialRemark && !potentialRemark.includes("=") && 
                !potentialRemark.includes(";") && potentialRemark.length > 0) {
                remark = potentialRemark;
                cookie = cookie.substring(kpnIndex); // 移除备注部分
            }
        }
    }

    if (proxyUrl && proxyUrl.includes("|")) {
        const proxyParts = proxyUrl.split("|");
        if (proxyParts.length >= 2) {
            const [ip, port, username, password] = proxyParts;
            proxyUrl = `socks5://${username}:${password}@${ip}:${port}`;
        } else {
            proxyUrl = null;
        }
    }

    // 清理cookie中的多余空格
    cookie = cookie.trim();
    salt = salt.trim();
    if (proxyUrl) proxyUrl = proxyUrl.trim();

    return {
        remark: remark || "",
        salt: salt,
        cookie: cookie,
        proxyUrl: proxyUrl,
    };
}

// 从环境变量读取账号配置
function getAccountConfigsFromEnv() {
    const configs = [];
    const seenConfigs = new Set();

    if (process.env.ksck) {
        const ksckValue = process.env.ksck;
        const configStrings = ksckValue.split("&").map((config) => config.trim()).filter(Boolean);
        configs.push(...configStrings);
    }

    for (let i = 1; i <= 666; i++) {
        const ksckKey = `ksck${i}`;
        if (process.env[ksckKey]) {
            const ksckValue = process.env[ksckKey];
            const configStrings = ksckValue.split("&").map((config) => config.trim()).filter(Boolean);
            configs.push(...configStrings);
        }
    }

    const uniqueConfigs = [];
    for (const config of configs) {
        if (!seenConfigs.has(config)) {
            seenConfigs.add(config);
            uniqueConfigs.push(config);
        }
    }

    //console.log(`📊 从青龙环境变量解析到 ${uniqueConfigs.length} 个账号配置`);
    
    if (uniqueConfigs.length === 0) {
        console.log("⚠️  未找到青龙环境变量配置");
    }

    return uniqueConfigs;
}

// 从CK保存文件读取账号配置
function getAccountConfigsFromCkFile() {
    const ckData = readCkSaveFile();
    const configs = [];
    
    if (ckData.accounts && ckData.accounts.length > 0) {
        ckData.accounts.forEach(account => {
            let configString = "";
            if (account.remark) {
                configString += account.remark + "#";
            }
            configString += account.cookie + "#" + account.salt;
            if (account.proxyUrl) {
                configString += "#" + account.proxyUrl;
            }
            configs.push(configString);
        });
    }
    
    //console.log(`📊 从本地CK文件解析到 ${configs.length} 个账号配置`);
    return configs;
}

// 保存CK到文件
function saveCkToFile(accountConfig, accountInfo) {
    const ckData = readCkSaveFile();
    const userId = extractUserIdFromCookie(accountConfig.cookie);
    
    // 检查是否已存在
    const existingIndex = ckData.accounts.findIndex(acc => 
        extractUserIdFromCookie(acc.cookie) === userId
    );
    
    if (existingIndex === -1) {
        // 新账号，添加到文件
        ckData.accounts.push({
            remark: accountConfig.remark || '',
            cookie: accountConfig.cookie,
            salt: accountConfig.salt,
            proxyUrl: accountConfig.proxyUrl || '',
            nickname: accountInfo.nickname || '未知',
            userId: userId,
            addedTime: getBeijingTime()
        });
        console.log(`💾 保存新CK到本地文件: ${accountConfig.remark || accountInfo.nickname || '未知账号'}`);
    } else {
        // 更新现有账号信息（包括salt更新）
        ckData.accounts[existingIndex] = {
            ...ckData.accounts[existingIndex],
            remark: accountConfig.remark || ckData.accounts[existingIndex].remark,
            cookie: accountConfig.cookie,
            salt: accountConfig.salt, // 更新salt
            proxyUrl: accountConfig.proxyUrl || ckData.accounts[existingIndex].proxyUrl,
            nickname: accountInfo.nickname || ckData.accounts[existingIndex].nickname,
            lastUpdated: getBeijingTime()
        };
        //console.log(`🔄 更新本地CK文件中的账号: ${accountConfig.remark || accountInfo.nickname || '未知账号'} (更新salt: ${accountConfig.salt})`);
    }
    
    writeCkSaveFile(ckData);
}

// 删除指定CK
function deleteCkFromFile() {
    if (!DELETE_CK) return;
    
    const userIdsToDelete = DELETE_CK.split(',').map(id => id.trim()).filter(id => id);
    if (userIdsToDelete.length === 0) return;
    
    const ckData = readCkSaveFile();
    const initialCount = ckData.accounts.length;
    
    ckData.accounts = ckData.accounts.filter(account => {
        const userId = extractUserIdFromCookie(account.cookie);
        return !userIdsToDelete.includes(userId);
    });
    
    const deletedCount = initialCount - ckData.accounts.length;
    if (deletedCount > 0) {
        writeCkSaveFile(ckData);
        console.log(`🗑️ 已从本地CK文件删除 ${deletedCount} 个账号`);
    } else {
        console.log(`ℹ️  未找到要删除的账号`);
    }
}

// 自动保存青龙CK到本地文件（每次运行都检查并保存）
function autoSaveQlCkToLocal() {
    if (ENABLE_QL_CK) {
        console.log("🔑 强制青龙模式，跳过自动保存");
        return;
    }
    
    const envConfigs = getAccountConfigsFromEnv();
    if (envConfigs.length === 0) {
        console.log("⚠️  青龙环境变量为空，无法自动保存");
        return;
    }
    
    //console.log("🚀 检测青龙环境变量CK并自动保存到本地文件...");
    
    const ckData = readCkSaveFile();
    let savedCount = 0;
    let updatedCount = 0;
    
    envConfigs.forEach(configString => {
        const accountConfig = parseAccountConfig(configString);
        if (accountConfig) {
            const userId = extractUserIdFromCookie(accountConfig.cookie);
            
            // 检查是否已存在
            const existingIndex = ckData.accounts.findIndex(acc => 
                extractUserIdFromCookie(acc.cookie) === userId
            );
            
            if (existingIndex === -1) {
                // 新账号，添加到文件
                ckData.accounts.push({
                    remark: accountConfig.remark || '',
                    cookie: accountConfig.cookie,
                    salt: accountConfig.salt,
                    proxyUrl: accountConfig.proxyUrl || '',
                    nickname: '待查询',
                    userId: userId,
                    addedTime: getBeijingTime(),
                    source: '青龙环境变量'
                });
                savedCount++;
                console.log(`💾 保存新CK: ${accountConfig.remark || '无备注'} (${userId})`);
            } else {
                // 更新现有账号信息（包括salt更新）
                ckData.accounts[existingIndex] = {
                    ...ckData.accounts[existingIndex],
                    remark: accountConfig.remark || ckData.accounts[existingIndex].remark,
                    cookie: accountConfig.cookie,
                    salt: accountConfig.salt, // 更新salt
                    proxyUrl: accountConfig.proxyUrl || ckData.accounts[existingIndex].proxyUrl,
                    lastUpdated: getBeijingTime(),
                    source: '青龙环境变量'
                };
                updatedCount++;
                //console.log(`🔄 更新CK: ${accountConfig.remark || '无备注'} (${userId}) 更新salt: ${accountConfig.salt}`);
            }
        }
    });
    
    if (savedCount > 0 || updatedCount > 0) {
        writeCkSaveFile(ckData);
        console.log(`✅ 自动保存 ${savedCount} 个新CK，更新 ${updatedCount} 个现有CK到本地文件`);
    } else {
        console.log("ℹ️  没有新的CK需要保存或更新");
    }
}

// 获取最终的账号配置 - 智能模式（新增夜间强制本地CK）
function getFinalAccountConfigs() {
    // 首先处理删除CK
    deleteCkFromFile();
    
    /*
    // 检查是否在夜间时段（23点到凌晨1点）
    const forceLocalCk = getForceLocalCkStatus();
    
    if (forceLocalCk) {
        console.log("🌙 夜间模式：强制使用本地CK文件");
        const localConfigs = getAccountConfigsFromCkFile();
        
        if (localConfigs.length > 0) {
            return localConfigs;
        } else {
            console.log("⚠️  本地CK文件为空，尝试使用青龙环境变量CK");
            const envConfigs = getAccountConfigsFromEnv();
            return envConfigs.length > 0 ? envConfigs : [];
        }
    }
    */
    
    if (ENABLE_QL_CK) {
        console.log("🔑 强制模式：使用青龙环境变量CK");
        const envConfigs = getAccountConfigsFromEnv();
        if (envConfigs.length === 0) {
            console.log("❌ 青龙环境变量为空");
        }
        return envConfigs;
    } else {
        // 智能模式：优先使用本地CK，没有则使用青龙CK
        const localConfigs = getAccountConfigsFromCkFile();
        
        if (localConfigs.length > 0) {
            //console.log("🔑 智能模式：使用本地CK文件");
            return localConfigs;
        } else {
            //console.log("🔑 智能模式：本地CK文件为空，使用青龙环境变量CK");
            const envConfigs = getAccountConfigsFromEnv();
            
            if (envConfigs.length === 0) {
                console.log("❌ 未找到任何账号配置");
                return [];
            }
            
            return envConfigs;
        }
    }
}

// ================================
// 网络请求函数
// ================================

// 发送网络请求
async function sendRequest(
  requestOptions,
  proxyUrl = null,
  description = "Unknown Request"
) {
  const finalOptions = { ...requestOptions };

  // 配置代理
  let agent = null;
  if (proxyUrl) {
    try {
      agent = new SocksProxyAgent(proxyUrl);
    } catch (proxyError) {
      console.log(`❌ ${description} 代理URL无效，尝试直连模式`);
    }
  }

  try {
    const axiosConfig = {
      method: finalOptions.method || "GET",
      url: finalOptions.url,
      headers: finalOptions.headers || {},
      data: finalOptions.body || finalOptions.form,
      timeout: finalOptions.timeout || 30000,
      ...(agent && {
        httpAgent: agent,
        httpsAgent: agent,
      }),
    };

    const response = await axios(axiosConfig);
    return { response: response, body: response.data };
  } catch (error) {
    return { response: null, body: null };
  }
}

// 测试代理连通性
async function testProxyConnectivity(proxyUrl, description = "代理连通性检测") {
  if (!proxyUrl) {
    return {
      ok: true,
      msg: "✅ 未配置代理（直连模式）",
      ip: "localhost",
    };
  }

  try {
    const { response, body } = await sendRequest(
      {
        method: "GET",
        url: "https://ip.3322.net",
        headers: {
          "User-Agent": "ProxyTester/1.0",
        },
        timeout: 8000,
      },
      proxyUrl,
      description + " → ip.3322.net"
    );

    // 检查响应状态和 body 是否有效
    if (response?.status === 200 && body) {
      const ip = body.trim(); // ip.3322.net 返回的是纯文本 IP 地址

      return {
        ok: true,
        msg: `✅ SOCKS5代理正常，出口IP: ${ip}`,
        ip: ip,
      };
    } else {
      return {
        ok: false,
        msg: `❌ 代理连接失败：HTTP ${response?.status || '未知'}`,
        ip: null,
      };
    }
  } catch (error) {
    return {
      ok: false,
      msg: `❌ 代理连接失败：${error.message || '未知错误'}`,
      ip: null,
    };
  }
}

const usedProxies = new Set();

// 获取账号基本信息
async function getAccountBasicInfo(cookie, proxyUrl, accountId = "?") {
    const url = "https://nebula.kuaishou.com/rest/n/nebula/activity/earn/overview/basicInfo?source=bottom_guide_first";

    const { body: result } = await sendRequest(
        {
            method: "GET",
            url: url,
            headers: {
                Host: "nebula.kuaishou.com",
                "User-Agent": "kwai-android aegon/3.56.0",
                Cookie: cookie,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            timeout: 12000,
        },
        proxyUrl,
        "账号[" + accountId + "] 获取基本信息"
    );

    if (result && result.result === 1 && result.data) {
        return {
            nickname: result.data.userData?.nickname || null,
            userId: extractUserIdFromCookie(cookie),
            totalCoin: result.data.totalCoin ?? null,
            allCash: result.data.allCash ?? null,
            todayCoin: result.data.todayCoin ?? null,
            signStatus: result.data.signStatus ?? null,
            level: result.data.level ?? null,
            withdrawTotalAmount: result.data.withdrawTotalAmount ?? null,
            signDays: result.data.signDays ?? null,
            signReward: result.data.signReward ?? null,
        };
    }

    return null;
}

// 修复日期格式bug的新优化个人数据中心查询接口
async function getAccountOverviewInfo(cookie, proxyUrl, accountId = "?") {
    const url = "https://nebula.kuaishou.com/rest/n/nebula/account/overview";

    const { body: result } = await sendRequest(
        {
            method: "GET",
            url: url,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Linux; Android 14; 24117RK2CC Build/UKQ1.240928.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.6478.122 Mobile Safari/537.36 Nebula/13.9.10.10684',
                'Cookie': cookie,
            },
            timeout: 3000
        },
        proxyUrl,
        "账号[" + accountId + "] 获取账户概览"
    );

    if (result && result.data) {
        const data = result.data;
        
        // 提取交易记录数据
        let todayExchangeTotal = 0;
        let yesterdayExchangeTotal = 0;
        let todayWithdrawTotal = 0;
        let yesterdayWithdrawTotal = 0;
        let todayOtherTotal = 0;
        let yesterdayOtherTotal = 0;
        let todayTotal = 0;
        let yesterdayTotal = 0;

        if (data.cashAccountPage && data.cashAccountPage.data) {
            const records = data.cashAccountPage.data;
            const dates = getRecentDatesFixed(); // 使用修复后的日期函数
            
            const recentRecords = records.filter(record => {
                const recordDate = record.createTime || '';
                // 精确匹配今日和昨日日期
                return recordDate === dates.today || recordDate === dates.yesterday;
            });

            recentRecords.forEach(record => {
                const amount = parseFloat(record.amount) || 0;
                const recordDate = record.createTime || '';
                
                if (recordDate === dates.today) {
                    todayTotal += amount;
                    if (record.eventType && record.eventType.includes('金币兑换')) {
                        todayExchangeTotal += amount;
                    } else if (record.eventType && record.eventType.includes('提现')) {
                        todayWithdrawTotal += amount;
                    } else if (isOtherTransaction(record.eventType)) {
                        todayOtherTotal += amount;
                    }
                } else if (recordDate === dates.yesterday) {
                    yesterdayTotal += amount;
                    if (record.eventType && record.eventType.includes('金币兑换')) {
                        yesterdayExchangeTotal += amount;
                    } else if (record.eventType && record.eventType.includes('提现')) {
                        yesterdayWithdrawTotal += amount;
                    } else if (isOtherTransaction(record.eventType)) {
                        yesterdayOtherTotal += amount;
                    }
                }
            });
        }

        return {
            cashBalance: data.cashBalance || null,
            coinBalance: data.coinBalance || null,
            accumulativeAmount: data.accumulativeAmount || null,
            todayExchange: todayExchangeTotal,
            yesterdayExchange: yesterdayExchangeTotal,
            todayWithdraw: todayWithdrawTotal,
            yesterdayWithdraw: yesterdayWithdrawTotal,
            todayOther: todayOtherTotal,
            yesterdayOther: yesterdayOtherTotal,
            todayTotal: todayTotal,
            yesterdayTotal: yesterdayTotal
        };
    }

    return null;
}

// 修复日期格式问题 - 接口返回的是 "2025.12.1" 格式
function getRecentDatesFixed() {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // 修复：按照接口实际返回的格式
    const formatDate = (date) => {
        return date.getFullYear() + '.' + 
               (date.getMonth() + 1) + '.' + 
               date.getDate();
    };
    
    return {
        today: formatDate(today),
        yesterday: formatDate(yesterday)
    };
}

// 判断是否为其他类型的交易记录
function isOtherTransaction(eventType) {
    if (!eventType) return false;
    
    const otherKeywords = ['红包', '宝箱', '签到', '惊喜', '奖励', '活动', '任务'];
    const excludeKeywords = ['金币兑换', '提现'];
    
    for (const exclude of excludeKeywords) {
        if (eventType.includes(exclude)) {
            return false;
        }
    }
    
    for (const keyword of otherKeywords) {
        if (eventType.includes(keyword)) {
            return true;
        }
    }
    
    return false;
}

// 获取签到信息
async function getSignInfo(cookie, proxyUrl, accountId = "?") {
    const url = "https://nebula.kuaishou.com/rest/n/nebula/sign/query?source=bottom_guide_first";

    const { body: result } = await sendRequest(
        {
            method: "GET",
            url: url,
            headers: {
                Host: "nebula.kuaishou.com",
                "User-Agent": "kwai-android aegon/3.56.0",
                Cookie: cookie,
                "Content-Type": "application/x-www-form-urlencoded",
            },
            timeout: 12000,
        },
        proxyUrl,
        "账号[" + accountId + "] 获取签到信息"
    );

    if (result && result.result === 1 && result.data) {
        return {
            signed: result.data.signed || false,
            signDays: result.data.signDays || 0,
            todayReward: result.data.todayReward || 0,
            canSign: result.data.canSign || false,
        };
    }

    return null;
}

// ================================
// 修复版：账号标识和金币计算（以UserId为主）
// ================================

// 生成账号唯一标识（修复版：以UserId为主）
function generateAccountId(accountConfig, accountInfo) {
    const salt = accountConfig.salt || 'unknown_salt';
    const userId = extractUserIdFromCookie(accountConfig.cookie);
    
    // 严格校验salt格式
    if (salt.includes('#') || salt.includes('socks5://') || salt.includes('http://') || salt.includes('https://')) {
        console.log(`⚠️  Salt格式错误: ${salt}, 使用默认值`);
        return `ks_${userId}_default_salt`.replace(/[^a-zA-Z0-9_]/g, '_');
    }
    
    return `ks_${userId}_${salt}`.replace(/[^a-zA-Z0-9_]/g, '_');
}

// 查找账号标识（修复版：以UserId为主）
function findAccountId(logData, accountConfig, accountInfo) {
    const currentUserId = extractUserIdFromCookie(accountConfig.cookie);
    
    if (!currentUserId) {
        return null;
    }
    
    // 先尝试通过UserId查找（主要方式）
    for (const accountId of Object.keys(logData.accounts || {})) {
        const accountData = logData.accounts[accountId];
        const storedUserId = accountData.accountInfo?.userId;
        
        if (storedUserId === currentUserId) {
            return accountId;
        }
    }
    
    return null;
}

// 处理账号标识更新（修复版：以UserId为主，自动更新salt）
function handleAccountIdentification(logData, accountConfig, accountInfo) {
    const currentSalt = accountConfig.salt;
    const currentUserId = extractUserIdFromCookie(accountConfig.cookie);
    const existingAccountId = findAccountId(logData, accountConfig, accountInfo);
    
    if (!existingAccountId) {
        // 新账号
        const newAccountId = generateAccountId(accountConfig, accountInfo);
        //console.log(`🆕 发现新账号: UserId: ${currentUserId} (Salt: ${currentSalt})`);
        return {
            accountId: newAccountId,
            isNew: true,
            needsCleanup: false
        };
    }
    
    // 已有账号，检查salt是否需要更新
    const existingAccount = logData.accounts[existingAccountId];
    const existingSalt = existingAccount.accountInfo?.salt;
    
    if (existingSalt !== currentSalt) {
        console.log(`🔄 检测到Salt更新: UserId=${currentUserId}, 旧Salt=${existingSalt}, 新Salt=${currentSalt}`);
        
        // 更新salt
        existingAccount.accountInfo.salt = currentSalt;
        
        // 更新accountId
        const newAccountId = generateAccountId(accountConfig, accountInfo);
        if (existingAccountId !== newAccountId) {
            // 转移数据到新的accountId
            logData.accounts[newAccountId] = existingAccount;
            delete logData.accounts[existingAccountId];
            console.log(`🔄 账号ID已更新: ${existingAccountId} -> ${newAccountId}`);
            
            return {
                accountId: newAccountId,
                isNew: false,
                needsCleanup: false,
                needsUpdate: true,
                oldAccountId: existingAccountId
            };
        }
    }
    
    return {
        accountId: existingAccountId,
        isNew: false,
        needsCleanup: false,
        needsUpdate: false
    };
}

// ================================
// 修复今日金币计算公式（优化版：四舍五入保留整数）
// ================================

// 计算今日金币变化（修复版公式）
function calculateTodayChanges(logData, accountId, currentInfo, todayExchange = 0) {
    const today = getTodayDate();
    const yesterday = getYesterdayDate();
    let todayCoinChange = 0;
    let baseCoin = 0;
    let baseExchange = 0;
    let hasYesterdayRecord = false;
    
    // 检查是否有昨日记录
    if (logData.accounts[accountId] && logData.accounts[accountId].dailyLogs[yesterday]) {
        const yesterdayLogs = logData.accounts[accountId].dailyLogs[yesterday];
        if (yesterdayLogs.length > 0) {
            hasYesterdayRecord = true;
            const lastYesterdayRecord = yesterdayLogs[yesterdayLogs.length - 1];
            baseCoin = lastYesterdayRecord.totalCoin || 0;
        }
    }
    
    if (hasYesterdayRecord) {
        // 有昨日记录的今日金币计算公式：总金币 - 计算基准 + 兑换金币汇总
        const currentCoin = currentInfo.totalCoin || 0;
        const exchangeCoins = Math.round(todayExchange * 10000); // 今日兑换汇总转金币，四舍五入
        
        todayCoinChange = Math.round(currentCoin - baseCoin + exchangeCoins);
        
        if (todayCoinChange < 0) todayCoinChange = 0;
        
        console.log(`📊 有昨日记录计算: ${currentCoin} - ${baseCoin} + ${exchangeCoins} = ${todayCoinChange}`);
        
    } else {
        // 无昨日记录的今日金币计算公式 = 当前总金币 + (当前兑换汇总 - 基准兑换汇总记录) - 基准总金币
        if (logData.accounts[accountId] && logData.accounts[accountId].dailyLogs[today]) {
            const todayLogs = logData.accounts[accountId].dailyLogs[today];
            
            if (todayLogs.length > 0) {
                const firstRecord = todayLogs[0];
                baseCoin = firstRecord.totalCoin || 0;
                baseExchange = firstRecord.baseExchange || 0;
                
                const currentCoin = currentInfo.totalCoin || 0;
                const exchangeCoins = Math.round(todayExchange * 10000); // 当前兑换汇总转金币，四舍五入
                const baseExchangeCoins = baseExchange; // 基准兑换汇总已经是金币
                
                // 修复计算逻辑：当前总金币 - 基准总金币 + (当前兑换金币 - 基准兑换金币)
                todayCoinChange = Math.round((currentCoin - baseCoin) + (exchangeCoins - baseExchangeCoins));
                
                if (todayCoinChange < 0) todayCoinChange = 0;
                
                //console.log(`📊 无昨日记录计算: (${currentCoin} - ${baseCoin}) + (${exchangeCoins} - ${baseExchangeCoins}) = ${todayCoinChange}`);
            } else {
                // 今日无记录，使用当前值作为基准
                baseCoin = Math.round(currentInfo.totalCoin || 0);
                baseExchange = Math.round(todayExchange * 10000);
                todayCoinChange = 0;
                
                //console.log(`📊 首次运行记录基准: 总金币=${baseCoin}, 兑换基准=${baseExchange}`);
            }
        } else {
            // 首次运行，记录基准值
            baseCoin = Math.round(currentInfo.totalCoin || 0);
            baseExchange = Math.round(todayExchange * 10000);
            todayCoinChange = 0;
            
            //console.log(`📊 首次运行记录基准: 总金币=${baseCoin}, 兑换基准=${baseExchange}`);
        }
    }
    
    return {
        todayCoinChange,
        baseCoin,
        baseExchange,
        hasYesterdayRecord
    };
}

// 获取昨日金币
function getYesterdayCoin(logData, accountId) {
    const yesterday = getYesterdayDate();
    
    if (!logData.accounts[accountId] || !logData.accounts[accountId].dailyLogs[yesterday]) {
        return 0;
    }
    
    const yesterdayLogs = logData.accounts[accountId].dailyLogs[yesterday];
    if (yesterdayLogs.length === 0) {
        return 0;
    }
    
    const lastRecord = yesterdayLogs[yesterdayLogs.length - 1];
    return lastRecord.todayCoinResult || 0;
}

// 记录账号信息到日志
function logAccountInfo(logData, accountId, accountInfo, accountConfig, identificationInfo, todayCoinResult, baseExchange = 0) {
    const today = getTodayDate();
    const currentTime = getBeijingTime();
    
    if (identificationInfo.isNew) {
        logData.accounts[accountId] = {
            accountInfo: {
                nickname: accountInfo.nickname || '未知',
                userId: extractUserIdFromCookie(accountConfig.cookie),
                remark: accountConfig.remark || '无备注',
                salt: accountConfig.salt,
                cookiePreview: accountConfig.cookie.substring(0, 20) + '...',
                proxy: accountConfig.proxyUrl ? '使用代理' : '直连',
                created: currentTime,
                lastUpdated: currentTime
            },
            dailyLogs: {}
        };
    } else if (identificationInfo.needsUpdate) {
        // 更新现有账号的salt信息
        logData.accounts[accountId].accountInfo.salt = accountConfig.salt;
        logData.accounts[accountId].accountInfo.lastUpdated = currentTime;
    }
    
    if (!logData.accounts[accountId].dailyLogs[today]) {
        logData.accounts[accountId].dailyLogs[today] = [];
    }
    
    const todayLogs = logData.accounts[accountId].dailyLogs[today];
    
    const logEntry = {
        time: currentTime,
        totalCoin: Math.round(accountInfo.totalCoin || 0), // 四舍五入
        todayCoinResult: Math.round(todayCoinResult || 0), // 四舍五入
        isFirstRecord: false
    };
    
    // 如果是今日第一条记录，记录基准兑换值
    if (todayLogs.length === 0) {
        logEntry.isFirstRecord = true;
        logEntry.baseExchange = Math.round(baseExchange); // 四舍五入
    }
    
    todayLogs.push(logEntry);
    
    // 不再限制日志数量，保留所有日志
    // 日志清理在 cleanupOldLogs 函数中处理
    
    return logData;
}

// ================================
// 风控账户检测
// ================================

// 检查账户是否在风控文件中
function isAccountInRiskFile(accountInfo) {
    try {
        if (fs.existsSync(RISK_FILE_PATH)) {
            const riskData = JSON.parse(fs.readFileSync(RISK_FILE_PATH, 'utf8'));
            
            if (riskData.riskAccounts && riskData.riskAccounts.length > 0) {
                return riskData.riskAccounts.some(account => 
                    account.userId === accountInfo.userId
                );
            }
        }
    } catch (error) {
        console.log('❌ 读取风控文件失败:', error.message);
    }
    return false;
}

// 永久记录风控账户到文件
function recordRiskAccountToFile(accountInfo, riskReason) {
    try {
        let riskData = {
            description: "快手风控账户永久记录",
            created: getBeijingTime(),
            version: "1.0",
            riskAccounts: []
        };
        
        // 读取现有风控记录
        if (fs.existsSync(RISK_FILE_PATH)) {
            try {
                const existingData = fs.readFileSync(RISK_FILE_PATH, 'utf8');
                riskData = JSON.parse(existingData);
            } catch (error) {
                console.log('❌ 读取风控记录文件失败，重新创建:', error.message);
            }
        }
        
        // 检查是否已存在相同userId的记录
        const existingIndex = riskData.riskAccounts.findIndex(account => 
            account.userId === accountInfo.userId
        );
        
        const riskRecord = {
            userId: accountInfo.userId,
            nickname: accountInfo.nickname || '未知',
            accountId: accountInfo.accountId,
            remark: accountInfo.remark || '无备注',
            riskReason: riskReason,
            todayWithdraw: Math.round(accountInfo.todayWithdraw || 0), // 四舍五入
            yesterdayWithdraw: Math.round(accountInfo.yesterdayWithdraw || 0), // 四舍五入
            totalCoin: Math.round(accountInfo.totalCoin || 0), // 四舍五入
            allCash: Math.round((accountInfo.allCash || 0) * 100) / 100, // 四舍五入保留两位小数
            detectedTime: getBeijingTime(),
            riskLevel: "高危"
        };
        
        if (existingIndex !== -1) {
            // 更新现有记录
            riskData.riskAccounts[existingIndex] = riskRecord;
        } else {
            // 添加新记录
            riskData.riskAccounts.push(riskRecord);
        }
        
        riskData.lastUpdated = getBeijingTime();
        
        // 写入文件
        fs.writeFileSync(RISK_FILE_PATH, JSON.stringify(riskData, null, 2));
        
    } catch (error) {
        console.log('❌ 记录风控账户失败:', error.message);
    }
}

// 风控账户检测
function detectRiskControl(accountInfo) {
    // 首先检查是否已在风控记录中
    if (isAccountInRiskFile(accountInfo)) {
        return "是（已永久标记）";
    }
    
    // 如果不在风控记录中，进行检测
    const todayWithdraw = Math.abs(Math.round(accountInfo.todayWithdraw || 0)); // 四舍五入
    const yesterdayWithdraw = Math.abs(Math.round(accountInfo.yesterdayWithdraw || 0)); // 四舍五入
    
    let riskReason = "";
    
    if (todayWithdraw > 0 && todayWithdraw <= 0.1) {
        riskReason = `今日提现${accountInfo.todayWithdraw.toFixed(2)}元`;
    } else if (yesterdayWithdraw > 0 && yesterdayWithdraw <= 0.1) {
        riskReason = `昨日提现${accountInfo.yesterdayWithdraw.toFixed(2)}元`;
    }
    
    if (riskReason) {
        // 首次检测到，记录到文件
        recordRiskAccountToFile(accountInfo, riskReason);
        return `是（${riskReason}）`;
    }
    
    return "否";
}

// 显示风控账户记录
function displayRiskAccounts() {
    try {
        if (fs.existsSync(RISK_FILE_PATH)) {
            const riskData = JSON.parse(fs.readFileSync(RISK_FILE_PATH, 'utf8'));
            
            if (riskData.riskAccounts && riskData.riskAccounts.length > 0) {
                console.log(`\n📊 风控账户统计: 共 ${riskData.riskAccounts.length} 个风控账户`);
            }
        }
    } catch (error) {
        console.log('❌ 显示风控账户记录失败:', error.message);
    }
}

// ================================
// 智能排序功能
// ================================

// 智能排序账号信息
function smartSortAccountInfo(accountInfoList) {
    let sortedList = [...accountInfoList];
    
    // 检查是否需要按备注排序
    if (REMARK_SORT_MODE === 'remark') {
        console.log("📋 启用备注智能排序...");
        sortedList.sort((a, b) => {
            const remarkA = a.remark || '';
            const remarkB = b.remark || '';
            
            // 提取数字部分进行比较
            const numA = extractNumberFromRemark(remarkA);
            const numB = extractNumberFromRemark(remarkB);
            
            if (numA !== null && numB !== null) {
                return numA - numB;
            } else if (numA !== null) {
                return -1; // 有数字的排在前面
            } else if (numB !== null) {
                return 1;
            } else {
                return remarkA.localeCompare(remarkB);
            }
        });
    }
    
    // 检查是否需要按金币排序
    if (COIN_SORT_MODE === 'coin') {
        console.log("💰 启用金币智能排序...");
        sortedList.sort((a, b) => {
            const coinA = a.todayCoinChange !== "未知" ? parseInt(a.todayCoinChange) : 0;
            const coinB = b.todayCoinChange !== "未知" ? parseInt(b.todayCoinChange) : 0;
            return coinB - coinA; // 从大到小排序
        });
    }
    
    // 更新序号
    sortedList.forEach((info, index) => {
        info.index = index + 1;
    });
    
    return sortedList;
}

// 从备注中提取数字
function extractNumberFromRemark(remark) {
    if (!remark) return null;
    
    // 匹配数字模式，如"测试1"、"测试2"等
    const match = remark.match(/(\d+)/);
    if (match) {
        return parseInt(match[1]);
    }
    
    return null;
}

// ================================
// 多线程处理
// ================================

// 多线程查询函数
async function processAccountWithRetry(accountConfig, index, logData, summaryData, retryCount = 2) {
    let attempt = 0;
    
    while (attempt <= retryCount) {
        try {
            //console.log(`\n🔍 查询账号${index}${accountConfig.remark ? ` (${accountConfig.remark})` : ''}...${attempt > 0 ? ` [重试 ${attempt}/${retryCount}]` : ''}`);
            
            let proxyStatus = "直连";
            if (USE_PROXY && accountConfig.proxyUrl) {
                const proxyTest = await testProxyConnectivity(accountConfig.proxyUrl, `账号${index}`);
                proxyStatus = proxyTest.ok ? `代理: ${proxyTest.ip}` : "代理失败";
            } else if (!USE_PROXY) {
                proxyStatus = "直连模式（代理已禁用）";
            }

            const finalProxyUrl = USE_PROXY ? accountConfig.proxyUrl : null;
            
            // 获取账号基本信息
            const accountInfo = await getAccountBasicInfo(
                accountConfig.cookie, 
                finalProxyUrl, 
                index
            );

            // 获取账户概览信息（使用修复后的接口）
            const overviewInfo = await getAccountOverviewInfo(
                accountConfig.cookie,
                finalProxyUrl,
                index
            );

            // 获取签到信息
            const signInfo = await getSignInfo(
                accountConfig.cookie,
                finalProxyUrl,
                index
            );

            if (accountInfo) {
                // 自动保存CK到本地文件（无论什么模式都保存）
                //saveCkToFile(accountConfig, accountInfo);
                
                const identificationInfo = handleAccountIdentification(logData, accountConfig, accountInfo);
                const accountId = identificationInfo.accountId;
                
                // 计算今日金币变化（使用修复版公式）
                const changes = calculateTodayChanges(
                    logData, 
                    accountId, 
                    accountInfo, 
                    overviewInfo?.todayExchange || 0
                );
                
                const yesterdayCoin = getYesterdayCoin(logData, accountId);
                const levelStatus = calculateLevelStatus(changes.todayCoinChange);
                
                // 合并基础信息和概览信息
                const mergedInfo = {
                    ...accountInfo,
                    ...overviewInfo,
                    totalCoin: overviewInfo?.coinBalance || accountInfo.totalCoin,
                    allCash: overviewInfo?.cashBalance || accountInfo.allCash,
                    accumulativeAmount: overviewInfo?.accumulativeAmount || accountInfo.withdrawTotalAmount
                };

                const fullAccountInfo = {
                    index: index,
                    remark: accountConfig.remark,
                    ...mergedInfo,
                    signInfo: signInfo,
                    proxyStatus: proxyStatus,
                    todayCoinChange: changes.todayCoinChange,
                    baseCoin: changes.baseCoin,
                    baseExchange: changes.baseExchange,
                    hasYesterdayRecord: changes.hasYesterdayRecord,
                    levelStatus: levelStatus,
                    accountId: accountId,
                    yesterdayCoin: yesterdayCoin,
                    salt: accountConfig.salt, // 添加salt字段用于Excel生成
                    queryTime: getBeijingTime() // 添加查询时间用于推送去重
                };
                
                // 记录到日志文件
                logAccountInfo(logData, accountId, accountInfo, accountConfig, identificationInfo, changes.todayCoinChange, changes.baseExchange);
                
                // 显示详细账号信息
                displayDetailedAccountInfo(fullAccountInfo);
                return { success: true, data: fullAccountInfo };
            } else {
                if (attempt < retryCount) {
                    console.log(`❌ 账号${index} 查询失败，准备重试...`);
                    attempt++;
                    await new Promise(resolve => setTimeout(resolve, 2000));
                    continue;
                } else {
                    console.log(`❌ 账号${index} 查询失败`);
                    return {
                        success: false,
                        data: {
                            index: index,
                            remark: accountConfig.remark,
                            nickname: "查询失败",
                            userId: "未知",
                            totalCoin: "未知",
                            todayCoin: "未知",
                            allCash: "未知",
                            proxyStatus: proxyStatus,
                            signInfo: null,
                            todayCoinChange: "未知",
                            baseCoin: "未知",
                            baseExchange: 0,
                            hasYesterdayRecord: false,
                            levelStatus: "未知",
                            accountId: "unknown",
                            yesterdayCoin: 0,
                            todayExchange: 0,
                            yesterdayExchange: 0,
                            todayWithdraw: 0,
                            yesterdayWithdraw: 0,
                            todayOther: 0,
                            yesterdayOther: 0,
                            todayTotal: 0,
                            yesterdayTotal: 0,
                            accumulativeAmount: 0,
                            salt: accountConfig.salt || "",
                            queryTime: getBeijingTime()
                        }
                    };
                }
            }
        } catch (error) {
            if (attempt < retryCount) {
                console.log(`❌ 账号${index} 查询异常: ${error.message}，准备重试...`);
                attempt++;
                await new Promise(resolve => setTimeout(resolve, 2000));
                continue;
            } else {
                console.log(`❌ 账号${index} 查询异常: ${error.message}`);
                return {
                    success: false,
                    data: {
                        index: index,
                        remark: accountConfig.remark,
                        nickname: "查询异常",
                        userId: "未知",
                        totalCoin: "未知",
                        todayCoin: "未知",
                        allCash: "未知",
                        proxyStatus: "异常",
                        signInfo: null,
                        todayCoinChange: "未知",
                        baseCoin: "未知",
                        baseExchange: 0,
                        hasYesterdayRecord: false,
                        levelStatus: "未知",
                        accountId: "unknown",
                        yesterdayCoin: 0,
                        todayExchange: 0,
                        yesterdayExchange: 0,
                        todayWithdraw: 0,
                        yesterdayWithdraw: 0,
                        todayOther: 0,
                        yesterdayOther: 0,
                        todayTotal: 0,
                        yesterdayTotal: 0,
                        accumulativeAmount: 0,
                        salt: accountConfig.salt || "",
                        queryTime: getBeijingTime()
                    }
                };
            }
        }
    }
}

// 多线程批量处理
async function processAccountsInBatches(accountConfigs, logData, summaryData) {
    const accountInfoList = [];
    const batches = [];
    
    for (let i = 0; i < accountConfigs.length; i += MAX_THREADS) {
        batches.push(accountConfigs.slice(i, i + MAX_THREADS));
    }
    
    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        console.log(`\n🚀 处理批次 ${batchIndex + 1}/${batches.length} (${batch.length} 个账号)...`);
        
        const promises = batch.map((configString, indexInBatch) => {
            const globalIndex = batchIndex * MAX_THREADS + indexInBatch + 1;
            const accountConfig = parseAccountConfig(configString);
            
            if (!accountConfig) {
                console.log(`❌ 账号${globalIndex} 配置格式错误: ${configString}`);
                return Promise.resolve({
                    success: false,
                    data: {
                        index: globalIndex,
                        remark: "配置错误",
                        nickname: "配置错误",
                        userId: "未知",
                        totalCoin: "未知",
                        todayCoin: "未知",
                        allCash: "未知",
                        proxyStatus: "配置错误",
                        signInfo: null,
                        todayCoinChange: "未知",
                        baseCoin: "未知",
                        baseExchange: 0,
                        hasYesterdayRecord: false,
                        levelStatus: "未知",
                        accountId: "unknown",
                        yesterdayCoin: 0,
                        todayExchange: 0,
                        yesterdayExchange: 0,
                        todayWithdraw: 0,
                        yesterdayWithdraw: 0,
                        todayOther: 0,
                        yesterdayOther: 0,
                        todayTotal: 0,
                        yesterdayTotal: 0,
                        accumulativeAmount: 0,
                        salt: "",
                        queryTime: getBeijingTime()
                    }
                });
            }
            
            return processAccountWithRetry(accountConfig, globalIndex, logData, summaryData);
        });
        
        const results = await Promise.all(promises);
        
        for (const result of results) {
            accountInfoList.push(result.data);
        }
        
        if (batchIndex < batches.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
    
    return accountInfoList;
}

// ================================
// 显示和输出函数（添加智能排序）
// ================================

// 显示详细账号信息（修复：数据四舍五入显示）
function displayDetailedAccountInfo(accountInfo) {
    const displayName = accountInfo.remark ? 
        `${accountInfo.nickname || '未知'}（${accountInfo.remark}）` : 
        (accountInfo.nickname || '未知');

    //console.log("\n")
    //console.log("─".repeat(25));
    //console.log(`📋 账号【${accountInfo.index}】:`);
    
    // 账号信息
    console.log(`👤 📋 账号【${accountInfo.index}】昵称: ${displayName}`);
    //console.log(`🆔 UserId: ${accountInfo.userId || '未知'}`);
    
    // 账户余额（四舍五入显示）
    //console.log(`💰 账户余额:`);
    console.log(`   >>> 当前金币: ${accountInfo.totalCoin || '未知'}金币`);
    console.log(`   >>> 当前现金: ${accountInfo.cashBalance !== null && accountInfo.cashBalance !== undefined ? Math.round(parseFloat(accountInfo.cashBalance) * 100) / 100 : '未知'}元`);
    console.log(`   >>> 累计现金: ${accountInfo.accumulativeAmount !== null && accountInfo.accumulativeAmount !== undefined ? Math.round(parseFloat(accountInfo.accumulativeAmount) * 100) / 100 : '未知'}元`);
    
    // 今日金币（从日志文件读取，四舍五入）
    //console.log(`🪙 今日金币: ${accountInfo.todayCoinChange !== "未知" ? Math.round(accountInfo.todayCoinChange) + '金币' : '未知'}`);
    
    // 金币转换（四舍五入）
    //console.log(`💰 刷新时间 (18:00计昨天) `);
    const coinConverted = convertCoinToCash(accountInfo.todayCoinChange);
    //console.log(`🔄 今日金币: ${coinConverted}元(${accountInfo.todayCoinChange !== "未知" ? Math.round(accountInfo.todayCoinChange) + '金币' : '未知'})`);
    
    // 金币兑换汇总（四舍五入）
    //console.log(`🪙 兑换汇总: ${(accountInfo.todayExchange || 0).toFixed(2)}(昨)元/${(accountInfo.yesterdayExchange || 0).toFixed(2)}(前)元`);
    
    // 其他收入汇总（四舍五入）
    //console.log(`🎁 其他收入汇总: ${(accountInfo.todayOther || 0).toFixed(2)}元/${(accountInfo.yesterdayOther || 0).toFixed(2)}元`);
    
    // 预计今日余额优化：金币转换结果 + 今天其他收入汇总（保留两位小数）
    //const expectedBalance = (coinConverted !== "未知" ? parseFloat(coinConverted) : 0) + (accountInfo.todayOther || 0);
    //console.log(`📈 预计今日余额: ${expectedBalance.toFixed(2)}元`);
    
    // 提现汇总（四舍五入）
    console.log(`💳 提现情况: ${-(accountInfo.todayWithdraw || 0).toFixed(2)}(今)元/${-(accountInfo.yesterdayWithdraw || 0).toFixed(2)}(昨)元`);
    
    /*
    // 计算基准（优化显示，四舍五入）
    if (accountInfo.hasYesterdayRecord) {
        console.log(`🎯 计算基准: ${Math.round(accountInfo.baseCoin || 0)}金币 (昨日记录)`);
    } else {
        const baseExchangeDisplay = accountInfo.baseExchange ? Math.round(accountInfo.baseExchange / 10000) : 0;
        console.log(`🎯 计算基准: ${Math.round(accountInfo.baseCoin || 0)}金币/${baseExchangeDisplay}元兑换 (初始基准)`);
    }
    */
    
    // 等级状态
    //console.log(`⭐ 等级状态: ${accountInfo.levelStatus || '未知'}`);
    
    // 代理状态
    //console.log(`🌐 代理状态: ${accountInfo.proxyStatus || '直连'}`);
    
    // 账号标识
    //console.log(`🔑 账号标识: ${accountInfo.accountId || '未知'}`);
    
    // 风控账户检测
    //const riskControl = detectRiskControl(accountInfo);
    //console.log(`🚨 风控账户: ${riskControl}`);
    
    // 签到状态
    if (accountInfo.signInfo) {
        const signStatus = accountInfo.signInfo.signed ? "✅ 已签到" : "❌ 未签到";
        console.log(`📅 签到状态: ${signStatus}`);
    }
    
    console.log("─".repeat(25));
}

// 显示账号信息表格（添加智能排序，数据四舍五入）
function displayAccountInfo(accountInfoList) {
    if (accountInfoList.length === 0) {
        console.log("❌ 没有可显示的账号信息");
        return;
    }
    
    // 应用智能排序
    const sortedList = smartSortAccountInfo(accountInfoList);
    
    console.log("=".repeat(40));
    console.log("         📊 快手账号信息查询结果 📊");
    Notice += `         📊 快手账号信息查询结果 📊\n`
    console.log("=".repeat(40));
    
    //const headers = ["序号", "昵称(备注)", "UserId", "总金币", "今昨日金币", "总现金/预计收入", "金币兑换汇总", "提现汇总", "风控账户"];
    const headers = ["序号", "总金",  "总现", "提现", "昵称"];
    /*console.log(
        headers[0].padEnd(4) + "  " +
        headers[1].padEnd(15) + "  " +
        headers[2].padEnd(12) + "  " +
        headers[3].padEnd(8) + "  " +
        headers[4].padEnd(14) + "  " +
        headers[5].padEnd(18) + "  " +
        headers[6].padEnd(16) + "  " +
        headers[7].padEnd(14) + "  " +
        headers[8].padEnd(10)
    );*/
    console.log(
        headers[0].padEnd(2) + "  " +
        headers[1].padEnd(4) + "  " +
        headers[2].padEnd(9) + "  " +
        headers[3].padEnd(9) + "  " +
        headers[4].padEnd(4)
    );
    console.log("-".repeat(40));

    let totalCoins = 0;
    let totalTodayCoinChange = 0;
    let totalYesterdayCoin = 0;
    let totalCash = 0;
    let totalExpectedIncome = 0;
    let totalTodayExchange = 0;
    let totalYesterdayExchange = 0;
    let totalTodayWithdraw = 0;
    let totalYesterdayWithdraw = 0;
    let totalAccumulativeAmount = 0;

    sortedList.forEach((info, index) => {
        // 格式化显示值（四舍五入）
        const totalCoinStr = info.totalCoin ? Math.round(info.totalCoin).toString() : "未知";
        const userIdStr = info.userId ? info.userId.substring(0, 10) + "..." : "未知";
        
        // 昵称(备注)显示
        const displayName = info.remark ? 
            `${info.nickname || '未知'}(${info.remark})` : 
            (info.nickname || '未知');
        
        // 今昨日金币（四舍五入）
        const todayCoinStr = info.todayCoinChange !== "未知" ? 
            (info.todayCoinChange > 0 ? `+${Math.round(info.todayCoinChange)}` : Math.round(info.todayCoinChange).toString()) : "未知";
        const yesterdayCoinStr = Math.round(info.yesterdayCoin || 0);
        const coinHistoryStr = `${todayCoinStr}金币/${yesterdayCoinStr}金币`;
        
        // 总现金/预计今日收入（保留两位小数）
        const cashBalance = info.allCash !== null && info.allCash !== undefined ? Math.round(parseFloat(info.allCash) * 100) / 100 : 0;
        const coinConverted = convertCoinToCash(info.todayCoinChange);
        const expectedIncome = (coinConverted !== "未知" ? parseFloat(coinConverted) : 0) + (info.todayOther || 0);
        //const cashDisplayStr = `${cashBalance.toFixed(2)}元/${expectedIncome.toFixed(2)}元`;
        const cashDisplayStr = `${cashBalance.toFixed(2)}元`;
        
        // 金币兑换汇总（保留两位小数）
        const exchangeStr = `${(info.todayExchange || 0).toFixed(2)}元/${(info.yesterdayExchange || 0).toFixed(2)}元`;
        
        // 提现汇总（保留两位小数）
        const withdrawStr = `${-(info.todayWithdraw || 0).toFixed(2)}元/${-(info.yesterdayWithdraw || 0).toFixed(2)}元`;
        
        // 风控账户
        const riskControl = detectRiskControl(info);

        // 紧凑的行格式
        const row = 
            (index + 1).toString().padEnd(2) + "  " +
            //userIdStr.padEnd(12) + "  " +
            totalCoinStr.padEnd(4) + "  " +
            //coinHistoryStr.padEnd(14) + "  " +
            cashDisplayStr.padEnd(4) + "  " +
            //exchangeStr.padEnd(14) + "  " +
            withdrawStr.padEnd(4) + "  " +
            displayName.substring(0, 14).padEnd(4);
            //riskControl.padEnd(4);
        
        console.log(row);
        Notice += `${displayName.substring(0, 14)}：${totalCoinStr}金，${cashDisplayStr}，提${withdrawStr}\n`

        // 统计总数（保留两位小数）
        if (info.totalCoin) totalCoins += Math.round(info.totalCoin) || 0;
        if (info.todayCoinChange !== "未知") {
            totalTodayCoinChange += Math.round(info.todayCoinChange) || 0;
        }
        if (info.yesterdayCoin) totalYesterdayCoin += Math.round(info.yesterdayCoin) || 0;
        if (info.allCash) totalCash += Math.round(parseFloat(info.allCash) * 100) / 100 || 0;
        totalExpectedIncome += parseFloat(expectedIncome) || 0;
        totalTodayExchange += parseFloat(info.todayExchange || 0);
        totalYesterdayExchange += parseFloat(info.yesterdayExchange || 0);
        totalTodayWithdraw += parseFloat(info.todayWithdraw || 0);
        totalYesterdayWithdraw += parseFloat(info.yesterdayWithdraw || 0);
        totalAccumulativeAmount += Math.round(parseFloat(info.accumulativeAmount || 0) * 100) / 100;
    });
    
    console.log("-".repeat(40));
    Notice += `${"-".repeat(35)}\n`;
    
    if (Notice) {
        sendMsg(Notice);
    }

    // 统计汇总（保留两位小数）
    const totalExchangeStr = `${totalTodayExchange.toFixed(2)}元/${totalYesterdayExchange.toFixed(2)}元`;
    const totalWithdrawStr = `${-totalTodayWithdraw.toFixed(2)}元/${-totalYesterdayWithdraw.toFixed(2)}元`;
    
    //console.log(`统计汇总: 总金币${totalCoins} | 今昨日金币${totalTodayCoinChange}/${totalYesterdayCoin} | 总现金${totalCash.toFixed(2)}元 | 金币兑换汇总${totalExchangeStr} | 提现汇总${totalWithdrawStr} | 累计现金${totalAccumulativeAmount.toFixed(2)}元`);
    console.log(`统计汇总: 总金币${totalCoins} | 总现金${totalCash.toFixed(2)}元 | 提现汇总${totalWithdrawStr} | 累计现金${totalAccumulativeAmount.toFixed(2)}元`);
    
    console.log("=".repeat(40));
    //console.log("                              ✨ 快手金币查询本✨                               ");
    //console.log("=".repeat(80));
    
    // 显示排序信息
    if (REMARK_SORT_MODE === 'remark' || COIN_SORT_MODE === 'coin') {
        console.log("📊 排序信息:");
        if (REMARK_SORT_MODE === 'remark') {
            console.log("  📋 已按备注智能排序（如快手1、快手2等）");
        }
        if (COIN_SORT_MODE === 'coin') {
            console.log("  💰 已按今日金币从大到小排序");
        }
    }
    
    return sortedList;
}

// ================================
// Excel生成函数 - 修复版本
// ================================

// 保存汇总数据到文件
function saveSummaryData(summaryData, accountInfoList) {
    const today = getTodayDate();
    
    if (!summaryData.dailySummaries) {
        summaryData.dailySummaries = {};
    }
    
    // 只更新今天的数据，保留其他日期的历史数据
    if (!summaryData.dailySummaries[today]) {
        summaryData.dailySummaries[today] = [];
    }
    
    accountInfoList.forEach(info => {
        const riskControl = detectRiskControl(info);
        // 四舍五入所有数据
        const summaryEntry = {
            time: getBeijingTime(),
            index: info.index,
            remark: info.remark,
            nickname: info.nickname,
            userId: info.userId,
            totalCoin: info.totalCoin ? Math.round(info.totalCoin) : 0,
            todayCoinChange: info.todayCoinChange !== "未知" ? Math.round(info.todayCoinChange) : 0,
            allCash: info.allCash ? Math.round(parseFloat(info.allCash) * 100) / 100 : 0,
            todayExchange: parseFloat(info.todayExchange || 0),
            yesterdayExchange: parseFloat(info.yesterdayExchange || 0),
            todayWithdraw: parseFloat(info.todayWithdraw || 0),
            yesterdayWithdraw: parseFloat(info.yesterdayWithdraw || 0),
            todayOther: parseFloat(info.todayOther || 0),
            yesterdayOther: parseFloat(info.yesterdayOther || 0),
            levelStatus: info.levelStatus,
            accountId: info.accountId,
            accumulativeAmount: info.accumulativeAmount ? Math.round(parseFloat(info.accumulativeAmount) * 100) / 100 : 0,
            salt: info.salt || '',
            riskControl: riskControl,
            queryTime: getBeijingTime()
        };
        
        // 覆盖当天的记录（同一个账号在同一天只保留最新记录）
        const existingIndex = summaryData.dailySummaries[today].findIndex(entry => 
            entry.accountId === info.accountId
        );
        
        if (existingIndex !== -1) {
            summaryData.dailySummaries[today][existingIndex] = summaryEntry;
        } else {
            summaryData.dailySummaries[today].push(summaryEntry);
        }
    });
    
    return summaryData;
}

// 生成三表单Excel文件 - 修复版本
async function generateExcelFile(accountInfoList) {
    if (!GENERATE_EXCEL) {
        console.log("📊 Excel生成已禁用");
        return false;
    }
    
    try {
        const ExcelJS = require('exceljs');
        const fileName = `快手账号数据.xlsx`;
        const filePath = path.join(__dirname, fileName);
        
        console.log(`📊 开始生成Excel文件，共 ${accountInfoList.length} 个账号`);
        
        const workbook = new ExcelJS.Workbook();
        
        // 直接使用汇总数据生成Excel
        const summaryData = readSummaryFile();
        
        // 表单1: 今日数据汇总
        await createSummarySheet(workbook, summaryData, accountInfoList);
        
        // 表单2: 账号历史数据 - 修复：按UID分组，添加今日提现
        await createHistorySheet(workbook, summaryData);
        
        // 表单3: 智能分析
        await createAnalysisSheet(workbook, accountInfoList);
        
        await workbook.xlsx.writeFile(filePath);
        console.log(`💾 Excel文件已保存: ${fileName}`);
        console.log(`📈 Excel文件将永久保存，数据会累计到同一个文件中`);
        return true;
    } catch (error) {
        console.log('❌ 生成Excel文件失败:', error.message);
        return false;
    }
}

// 表单1: 今日汇总数据
async function createSummarySheet(workbook, summaryData, accountInfoList) {
    const worksheet = workbook.addWorksheet('今日汇总');
    
    // 设置表头
    worksheet.columns = [
        { header: '序号', key: 'index', width: 8 },
        { header: '昵称', key: 'nickname', width: 20 },
        { header: '备注', key: 'remark', width: 15 },
        { header: 'UID', key: 'uid', width: 15 },
        { header: '总金币', key: 'totalCoin', width: 12 },
        { header: '今日金币', key: 'todayCoin', width: 12 },
        { header: '总现金(元)', key: 'cash', width: 12 },
        { header: '今日兑换(元)', key: 'todayExchange', width: 12 },
        { header: '今日其他(元)', key: 'todayOther', width: 12 },
        { header: '今日提现(元)', key: 'todayWithdraw', width: 12 },
        { header: '累计现金(元)', key: 'totalCash', width: 12 },
        { header: '风控记录', key: 'risk', width: 12 },
        { header: '等级', key: 'level', width: 8 },
        { header: '查询时间', key: 'time', width: 20 }
    ];
    
    // 设置表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    
    // 直接使用当前查询的数据
    let rowIndex = 2;
    accountInfoList.forEach((info, index) => {
        const riskControl = detectRiskControl(info);
        
        // 确保数据有效性并四舍五入
        const totalCoin = info.totalCoin && info.totalCoin !== "未知" ? Math.round(info.totalCoin) : 0;
        const todayCoin = info.todayCoinChange !== "未知" && info.todayCoinChange !== null && info.todayCoinChange !== undefined ? Math.round(info.todayCoinChange) : 0;
        const cash = info.allCash && info.allCash !== "未知" ? Math.round(parseFloat(info.allCash) * 100) / 100 : 0;
        const totalCash = info.accumulativeAmount ? Math.round(parseFloat(info.accumulativeAmount) * 100) / 100 : 0;
        
        worksheet.addRow({
            index: index + 1,
            nickname: info.nickname || '未知账号',
            remark: info.remark || '无备注',
            uid: info.userId || '未知',
            totalCoin: totalCoin,
            todayCoin: todayCoin,
            cash: cash.toFixed(2),
            todayExchange: (info.todayExchange || 0).toFixed(2),
            todayOther: (info.todayOther || 0).toFixed(2),
            todayWithdraw: (info.todayWithdraw || 0).toFixed(2),
            totalCash: totalCash.toFixed(2),
            risk: riskControl,
            level: info.levelStatus || '未知',
            time: getBeijingTime()
        });
        
        rowIndex++;
    });
    
    // 设置数据行样式
    for (let i = 2; i <= worksheet.rowCount; i++) {
        const row = worksheet.getRow(i);
        if (i % 2 === 0) {
            row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F2F2F2' } };
        }
        row.alignment = { vertical: 'middle', horizontal: 'center' };
    }
    
    console.log(`📊 表单1完成: 今日汇总 (${accountInfoList.length} 个账号)`);
}

// 表单2: 账号历史数据 - 修复：按UID分组，添加今日提现
async function createHistorySheet(workbook, summaryData) {
    const worksheet = workbook.addWorksheet('账号历史');
    
    // 设置表头 - 添加今日提现列
    worksheet.columns = [
        { header: '账号', key: 'account', width: 20 },
        { header: 'UID', key: 'uid', width: 15 },
        { header: '日期', key: 'date', width: 12 },
        { header: '总金币', key: 'totalCoin', width: 12 },
        { header: '今日金币', key: 'todayCoin', width: 12 },
        { header: '等级', key: 'level', width: 8 },
        { header: '总现金', key: 'cash', width: 12 },
        { header: '累计现金', key: 'totalCash', width: 12 },
        { header: '今日提现', key: 'todayWithdraw', width: 12 },
        { header: '风控', key: 'risk', width: 10 }
    ];
    
    // 设置表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '00B050' } };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    
    let rowIndex = 2;
    
    // 按UID分组显示历史数据（修复：不再按accountId分组）
    const uidMap = new Map();
    
    // 收集所有历史记录，按UID分组
    Object.keys(summaryData.dailySummaries || {}).forEach(date => {
        const dailyRecords = summaryData.dailySummaries[date];
        if (dailyRecords && Array.isArray(dailyRecords)) {
            dailyRecords.forEach(record => {
                if (record && record.userId) {
                    const uid = record.userId;
                    if (!uidMap.has(uid)) {
                        uidMap.set(uid, []);
                    }
                    uidMap.get(uid).push({
                        ...record,
                        date: date
                    });
                }
            });
        }
    });
    
    // 显示每个UID的历史记录
    uidMap.forEach((records, uid) => {
        // 按日期排序
        records.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
        
        // 获取最新的记录作为标题信息
        const latestRecord = records[records.length - 1] || {};
        const accountName = `${latestRecord.nickname || '未知账号'}${latestRecord.remark ? `(${latestRecord.remark})` : ''}`;
        
        worksheet.mergeCells(`A${rowIndex}:J${rowIndex}`);
        worksheet.getCell(`A${rowIndex}`).value = `📱 ${accountName} (UID: ${uid})`;
        worksheet.getCell(`A${rowIndex}`).font = { bold: true, color: { argb: '4472C4' } };
        worksheet.getCell(`A${rowIndex}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E6F0FF' } };
        rowIndex++;
        
        // 添加历史记录
        records.forEach(record => {
            const riskControl = record.riskControl || '否';
            const dateDisplay = record.date ? record.date.replace('2024-', '').replace('2025-', '') : '未知';
            
            const totalCoin = record.totalCoin && record.totalCoin !== "未知" ? Math.round(record.totalCoin) : 0;
            const todayCoin = record.todayCoinChange !== "未知" && record.todayCoinChange !== null && record.todayCoinChange !== undefined ? Math.round(record.todayCoinChange) : 0;
            const cash = record.allCash && record.allCash !== "未知" ? Math.round(parseFloat(record.allCash) * 100) / 100 : 0;
            const totalCash = record.accumulativeAmount ? Math.round(parseFloat(record.accumulativeAmount) * 100) / 100 : 0;
            const todayWithdraw = parseFloat(record.todayWithdraw || 0);
            
            worksheet.addRow({
                account: '',
                uid: record.userId || '未知',
                date: dateDisplay,
                totalCoin: totalCoin,
                todayCoin: todayCoin,
                level: record.levelStatus || '未知',
                cash: cash.toFixed(2),
                totalCash: totalCash.toFixed(2),
                todayWithdraw: todayWithdraw.toFixed(2),
                risk: riskControl.includes('是') ? '是' : '否'
            });
            rowIndex++;
        });
        
        // 空行分隔
        rowIndex++;
    });
    
    console.log(`📊 表单2完成: 账号历史 (${uidMap.size} 个UID)`);
}

// 表单3: 智能分析
async function createAnalysisSheet(workbook, accountInfoList) {
    const worksheet = workbook.addWorksheet('智能分析');
    
    let rowIndex = 1;
    
    // 1. 基础统计
    worksheet.mergeCells(`A${rowIndex}:B${rowIndex}`);
    worksheet.getCell(`A${rowIndex}`).value = '📊 基础统计';
    worksheet.getCell(`A${rowIndex}`).font = { bold: true, size: 14, color: { argb: '4472C4' } };
    worksheet.getCell(`A${rowIndex}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E6F0FF' } };
    rowIndex++;
    
    const stats = calculateSimpleStats(accountInfoList);
    stats.forEach(stat => {
        worksheet.getCell(`A${rowIndex}`).value = stat.name;
        worksheet.getCell(`B${rowIndex}`).value = stat.value;
        rowIndex++;
    });
    
    rowIndex++;
    
    // 2. 账号排行榜
    worksheet.mergeCells(`A${rowIndex}:C${rowIndex}`);
    worksheet.getCell(`A${rowIndex}`).value = '🏆 账号排行榜';
    worksheet.getCell(`A${rowIndex}`).font = { bold: true, size: 14, color: { argb: '00B050' } };
    worksheet.getCell(`A${rowIndex}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'E6FFE6' } };
    rowIndex++;
    
    // 表头
    worksheet.getCell(`A${rowIndex}`).value = '排名';
    worksheet.getCell(`B${rowIndex}`).value = '账号';
    worksheet.getCell(`C${rowIndex}`).value = '总金币';
    const rankHeader = worksheet.getRow(rowIndex);
    rankHeader.font = { bold: true };
    rankHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F2F2F2' } };
    rowIndex++;
    
    // 排行榜数据
    const rankedAccounts = accountInfoList
        .filter(info => info.totalCoin && info.totalCoin !== "未知")
        .sort((a, b) => (Math.round(b.totalCoin) || 0) - (Math.round(a.totalCoin) || 0))
        .slice(0, 10);
    
    rankedAccounts.forEach((account, index) => {
        worksheet.getCell(`A${rowIndex}`).value = index + 1;
        worksheet.getCell(`B${rowIndex}`).value = `${account.nickname}${account.remark ? `(${account.remark})` : ''}`;
        worksheet.getCell(`C${rowIndex}`).value = Math.round(account.totalCoin);
        rowIndex++;
    });
    
    rowIndex++;
    
    // 3. 风险提示
    worksheet.mergeCells(`A${rowIndex}:B${rowIndex}`);
    worksheet.getCell(`A${rowIndex}`).value = '⚠️ 风险提示';
    worksheet.getCell(`A${rowIndex}`).font = { bold: true, size: 14, color: { argb: 'FF0000' } };
    worksheet.getCell(`A${rowIndex}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE6E6' } };
    rowIndex++;
    
    const risks = checkSimpleRisks(accountInfoList);
    risks.forEach(risk => {
        worksheet.getCell(`A${rowIndex}`).value = risk.type;
        worksheet.getCell(`B${rowIndex}`).value = risk.value;
        rowIndex++;
    });
    
    // 设置列宽
    worksheet.columns = [
        { width: 25 },
        { width: 20 },
        { width: 15 }
    ];
    
    console.log(`📊 表单3完成: 智能分析`);
}

// 简化统计计算
function calculateSimpleStats(accountInfoList) {
    let totalCoins = 0;
    let totalCash = 0;
    let totalAccumulative = 0;
    let totalTodayCoin = 0;
    let validAccounts = 0;
    
    accountInfoList.forEach(info => {
        // 只统计有效账号
        if (info.nickname && info.nickname !== '查询失败' && info.nickname !== '查询异常') {
            validAccounts++;
            if (info.totalCoin && info.totalCoin !== "未知") totalCoins += Math.round(info.totalCoin) || 0;
            if (info.allCash && info.allCash !== "未知") totalCash += Math.round(parseFloat(info.allCash) * 100) / 100 || 0;
            if (info.accumulativeAmount) totalAccumulative += Math.round(parseFloat(info.accumulativeAmount) * 100) / 100 || 0;
            if (info.todayCoinChange !== "未知") totalTodayCoin += Math.round(info.todayCoinChange) || 0;
        }
    });
    
    return [
        { name: '有效账号数', value: validAccounts },
        { name: '总金币余额', value: totalCoins.toLocaleString() },
        { name: '总现金余额', value: totalCash.toFixed(2) + '元' },
        { name: '累计总现金', value: totalAccumulative.toFixed(2) + '元' },
        { name: '今日总金币', value: totalTodayCoin.toLocaleString() },
        { name: '今日预计收入', value: (totalTodayCoin / 10000).toFixed(2) + '元' },
        { name: '账号平均金币', value: validAccounts > 0 ? Math.round(totalCoins / validAccounts).toLocaleString() : '0' },
        { name: '数据生成时间', value: getBeijingTime() }
    ];
}

// 简化风险检查
function checkSimpleRisks(accountInfoList) {
    const riskAccounts = accountInfoList.filter(info => 
        detectRiskControl(info).includes('是')
    ).length;
    
    const failedAccounts = accountInfoList.filter(info => 
        info.nickname === '查询失败' || info.nickname === '查询异常'
    ).length;
    
    const zeroGrowth = accountInfoList.filter(info => 
        info.todayCoinChange === 0 || info.todayCoinChange === "未知" || info.todayCoinChange < 1000
    ).length;
    
    const risks = [];
    
    if (riskAccounts > 0) {
        risks.push({ type: '风控账号', value: `${riskAccounts} 个` });
    }
    
    if (failedAccounts > 0) {
        risks.push({ type: '查询失败', value: `${failedAccounts} 个` });
    }
    
    if (zeroGrowth > 0) {
        risks.push({ type: '低增长账号', value: `${zeroGrowth} 个` });
    }
    
    if (risks.length === 0) {
        risks.push({ type: '状态良好', value: '所有账号正常' });
    }
    
    return risks;
}

// ================================
// 主函数
// ================================

// 主函数
async function main() {
    console.log(`🕐 当前时间: ${getBeijingTime()}`);
    //console.log(`📅 定时规则代码:\n${SCHEDULE_RULES}`);
    
    // 初始化所有文件
    //initLogFile();
    //initSummaryFile();
    //initCkSaveFile();
    //initRiskFile();
    
    //cleanupOldFiles();

    // 自动清理错误数据
    //autoCleanErrorData();
    
    // 新增：检测并合并重复账号（以UserId为主）
    //detectAndMergeDuplicateAccounts();
    
    // 自动保存青龙CK到本地（每次运行都检查并保存）
    //autoSaveQlCkToLocal();
    
    const logData = readLogFile();
    const summaryData = readSummaryFile();
    
    const accountConfigs = getFinalAccountConfigs();
    
    if (accountConfigs.length === 0) {
        console.log("❌ 未找到任何账号配置，请检查青龙环境变量 ksck 是否设置");
        console.log("💡 格式: remark#cookie#salt#proxy 或 cookie#salt#proxy");
        return;
    }

    //console.log(`🎯 开始处理 ${accountConfigs.length} 个账号`);

    let accountInfoList = [];

    if (MAX_THREADS > 1 && accountConfigs.length > 1) {
        console.log(`🚀 启动多线程查询，共 ${accountConfigs.length} 个账号，${MAX_THREADS} 线程`);
        accountInfoList = await processAccountsInBatches(accountConfigs, logData, summaryData);
    } else {
        console.log(`🚀 启动单线程查询，共 ${accountConfigs.length} 个账号`);
        console.log("-".repeat(40));
        for (let i = 0; i < accountConfigs.length; i++) {
            const configString = accountConfigs[i];
            const accountConfig = parseAccountConfig(configString);
            
            if (!accountConfig) {
                console.log(`❌ 账号${i + 1} 配置格式错误: ${configString}`);
                continue;
            }

            const result = await processAccountWithRetry(accountConfig, i + 1, logData, summaryData);
            accountInfoList.push(result.data);

            if (i < accountConfigs.length - 1) {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }
        }
    }

    /*
    if (writeLogFile(logData)) {
        console.log(`\n💾 账号信息已保存到日志文件`);
        console.log(`📊 当前共记录 ${Object.keys(logData.accounts).length} 个账号`);
    }
    */
    
    const updatedSummaryData = saveSummaryData(summaryData, accountInfoList);
    /*if (writeSummaryFile(updatedSummaryData)) {
        console.log(`💾 汇总数据已保存到汇总文件`);
    }*/
    
    // 实时生成三表单Excel文件
    if (GENERATE_EXCEL) {
        await generateExcelFile(accountInfoList);
    }

    const sortedAccountInfoList = displayAccountInfo(accountInfoList);
    displayRiskAccounts();
    
    // 数据四舍五入处理
    const roundedAccountInfoList = roundAllData(sortedAccountInfoList);
    
    /*
    // 优先调用独立推送模块
    if (PUSHPLUS_ENABLED) {
        console.log('🚀 优先使用独立推送模块发送数据...');
        const pushResult = await callPushPlusModule(roundedAccountInfoList);
        
        if (!pushResult) {
            console.log('⚠️  独立推送模块执行失败，将尝试内置推送');
            // 如果独立推送失败，可以尝试内置推送（可选）
            await sendPushPlusNotificationLocal(roundedAccountInfoList);
        }
        
        // 如果启用了全推送模式，可以在这里添加其他推送方式
        if (PUSH_XZTSMS) {
            console.log('📱 全推送模式已启用');
        }
    } else {
        console.log('📱 PushPlus未配置，跳过推送');
    }
    */
    
    // 显示CK保存状态
    const localConfigs = getAccountConfigsFromCkFile();
    //console.log(`\n📊 CK管理状态: 本地保存了 ${localConfigs.length} 个账号`);
    
    /*
    // 显示夜间模式状态
    const isNight = isNightTime();
    if (isNight) {
        console.log("🌙 当前处于夜间模式 (23:00-01:00)，已强制使用本地CK");
    }
    */
    
    //console.log("💡 下次运行将直接使用本地CK文件，速度更快！");
    
    // 显示日志保留策略
    /*
    console.log("📊 日志保留策略:");
    console.log("  ✅ 永久保留3天内的日志（今天、昨天、前天）");
    console.log("  ✅ 3天前的日志自动清理，基准数据会得到保留");
    console.log("  ✅ 不再限制每日日志数量，保留所有日志记录");
    */
    
    // 显示Excel文件信息
    const fileName = `快手账号数据.xlsx`;
    const filePath = path.join(__dirname, fileName);
    if (fs.existsSync(filePath)) {
        console.log(`📁 Excel文件已生成: ${fileName}`);
        console.log(`   📊 今日汇总: ${accountInfoList.length} 个账号`);
        
        // 读取历史数据统计
        try {
            const summaryData = readSummaryFile();
            let historyCount = 0;
            Object.keys(summaryData.dailySummaries || {}).forEach(date => {
                if (summaryData.dailySummaries[date]) {
                    historyCount += summaryData.dailySummaries[date].length;
                }
            });
            console.log(`   📈 历史记录: ${historyCount} 条`);
        } catch (error) {
            console.log(`   📈 历史记录: 统计中`);
        }
        
        console.log(`   🧠 智能分析: 已生成`);
        console.log(`   💾 数据保存: 永久保存，数据会累计到同一个文件中`);
    } else if (GENERATE_EXCEL) {
        console.log(`❌ Excel文件生成失败，请检查权限或磁盘空间`);
    }
    
    // 显示推送模块状态
    /*
    if (fs.existsSync(PUSHPLUS_MODULE_PATH)) {
        console.log(`✅ 独立推送模块: 已创建 (${PUSHPLUS_MODULE_FILE_NAME}) v${PUSH_VERSION}`);
        console.log(`   🧹 推送完成后模块将自动删除，下次运行重新创建`);
    } else {
        console.log(`✅ 推送模块: 已自动清理，下次运行重新创建`);
    }
    */
    
    // 显示排序状态
    if (REMARK_SORT_MODE !== 'none' || COIN_SORT_MODE !== 'none') {
        console.log("📊 排序状态:");
        if (REMARK_SORT_MODE === 'remark') {
            console.log("  ✅ 备注智能排序已启用");
        }
        if (COIN_SORT_MODE === 'coin') {
            console.log("  ✅ 金币智能排序已启用");
        }
    }
    
    // 显示推送配置状态
    if (PUSHPLUS_ENABLED) {
        console.log("📱 推送配置状态:");
        console.log(`  ✅ PushPlus推送已启用`);
        if (PUSHPLUS_BATCH_SIZE > 0) {
            console.log(`  ✅ 分批推送已启用，每次推送 ${PUSHPLUS_BATCH_SIZE} 个账号`);
            console.log(`  ⏱️  批次间延迟: 8秒`);
            console.log(`  📊 统计数据: 只在最后一批显示`);
        }
        if (PUSHPLUS_SIMPLE_MODE) {
            console.log(`  ✅ 简约模式已启用，发送纯文本(TXT)格式`);
        } else {
            console.log(`  📄 推送格式: 美化HTML格式`);
        }
        console.log(`  🔢 数据格式: 所有数据已四舍五入为整数`);
    }
    
    // 显示数据四舍五入状态
    /*
    console.log("🔢 数据处理状态:");
    console.log("  ✅ 所有金币数据已四舍五入为整数");
    console.log("  ✅ 现金数据已四舍五入保留两位小数");
    console.log("  ✅ 兑换和提现数据已保留两位小数");
    */
}

// 首先运行自动更新检查
async function runScript() {
    try {
        // 运行自动更新检查（青龙版本强制更新）
        //await autoUpdate();
        
        // 更新检查完成后，执行原来的主函数
        await main();
        
    } catch (error) {
        console.log(`❌ 脚本执行异常: ${error.message}`);
        console.log(`💡 尝试跳过更新直接运行主程序...`);
        
        try {
            await main();
        } catch (finalError) {
            console.log(`🚫 脚本最终执行失败: ${finalError.message}`);
        }
    }
}

async function sendMsg(message) {
        let notify = ''
        try {
            notify = require('./sendNotify');
        } catch (e) {
            notify = require("../sendNotify");
        }
        await notify.sendNotify('꧁༺ 快手༒金币 ༻꧂', message);
}

// 执行脚本
runScript().catch(console.error);