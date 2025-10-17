#!/usr/bin/env node

/**
 * 运行示例的辅助脚本
 * 使用方法: node run-example.js <example-number>
 * 例如: node run-example.js 1
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const examples = [
  { num: 1, file: '01-basic-parsing.ts', name: '基本的 JSON 解析' },
  { num: 2, file: '02-building-json.ts', name: '从零构建 JSON 对象' },
  { num: 3, file: '03-manipulating-json.ts', name: '修改和操作 JSON 数据' },
  { num: 4, file: '04-error-handling.ts', name: '错误处理和验证' },
  { num: 5, file: '05-json-pointer.ts', name: '使用 JSON Pointer' },
  { num: 6, file: '06-json-patch.ts', name: '使用 JSON Patch' },
  { num: 7, file: '07-json-merge-patch.ts', name: '使用 JSON Merge Patch' },
  { num: 8, file: '08-type-guards.ts', name: '类型安全的 JSON 操作' },
];

function printUsage() {
  console.log('cJSON-TS 示例运行器\n');
  console.log('使用方法: node run-example.js <example-number>\n');
  console.log('可用的示例:\n');
  
  examples.forEach(ex => {
    console.log(`  ${ex.num}. ${ex.name}`);
  });
  
  console.log('\n示例:');
  console.log('  node run-example.js 1    # 运行示例 1');
  console.log('  node run-example.js all  # 运行所有示例');
  console.log('\n浏览器示例:');
  console.log('  在浏览器中打开 browser-example.html');
}

function runExample(exampleNum) {
  const example = examples.find(ex => ex.num === exampleNum);
  
  if (!example) {
    console.log(`错误: 找不到示例 ${exampleNum}`);
    return false;
  }
  
  const filePath = path.join(__dirname, example.file);
  
  if (!fs.existsSync(filePath)) {
    console.log(`错误: 文件不存在: ${example.file}`);
    return false;
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`运行示例 ${example.num}: ${example.name}`);
  console.log('='.repeat(60));
  
  try {
    // 尝试使用 tsx (最简单)
    try {
      execSync(`npx tsx ${filePath}`, { stdio: 'inherit' });
      return true;
    } catch (e) {
      // 如果 tsx 不可用，尝试 ts-node
      try {
        execSync(`npx ts-node ${filePath}`, { stdio: 'inherit' });
        return true;
      } catch (e2) {
        console.log('\n提示: 请安装 tsx 或 ts-node 来运行 TypeScript 示例');
        console.log('  npm install -g tsx');
        console.log('或');
        console.log('  npm install -g ts-node');
        return false;
      }
    }
  } catch (error) {
    console.log(`\n运行失败: ${error.message}`);
    return false;
  }
}

function runAllExamples() {
  console.log('运行所有示例...\n');
  
  let successCount = 0;
  let failCount = 0;
  
  examples.forEach(example => {
    if (runExample(example.num)) {
      successCount++;
    } else {
      failCount++;
    }
    console.log(); // 空行分隔
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(`完成! 成功: ${successCount}, 失败: ${failCount}`);
  console.log('='.repeat(60));
}

// 主程序
const args = process.argv.slice(2);

if (args.length === 0) {
  printUsage();
  process.exit(0);
}

const command = args[0];

if (command === 'all') {
  runAllExamples();
} else if (command === 'help' || command === '-h' || command === '--help') {
  printUsage();
} else {
  const exampleNum = parseInt(command, 10);
  
  if (isNaN(exampleNum)) {
    console.log(`错误: 无效的示例编号: ${command}`);
    printUsage();
    process.exit(1);
  }
  
  if (!runExample(exampleNum)) {
    process.exit(1);
  }
}
