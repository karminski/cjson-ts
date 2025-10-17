// 测试所有示例的脚本
const { execSync } = require('child_process');
const path = require('path');

const examples = [
  '01-basic-parsing.ts',
  '02-building-json.ts',
  '03-manipulating-json.ts',
  '04-error-handling.ts',
  '05-json-pointer.ts',
  '06-json-patch.ts',
  '07-json-merge-patch.ts',
  '08-type-guards.ts'
];

console.log('测试所有示例...\n');
console.log('='.repeat(60));

let passed = 0;
let failed = 0;
const failures = [];

examples.forEach((example, index) => {
  const num = index + 1;
  console.log(`\n[${num}/${examples.length}] 测试 ${example}...`);
  
  try {
    execSync(`npx tsx --no-cache examples/${example}`, {
      cwd: __dirname,
      stdio: 'pipe',
      encoding: 'utf8'
    });
    console.log(`✓ ${example} 通过`);
    passed++;
  } catch (error) {
    console.log(`✗ ${example} 失败`);
    console.log(`  错误: ${error.message.split('\n')[0]}`);
    failed++;
    failures.push({ example, error: error.message });
  }
});

console.log('\n' + '='.repeat(60));
console.log(`\n测试完成!`);
console.log(`通过: ${passed}/${examples.length}`);
console.log(`失败: ${failed}/${examples.length}`);

if (failures.length > 0) {
  console.log('\n失败的示例:');
  failures.forEach(({ example, error }) => {
    console.log(`\n- ${example}:`);
    const lines = error.split('\n').slice(0, 5);
    lines.forEach(line => console.log(`  ${line}`));
  });
  process.exit(1);
} else {
  console.log('\n✅ 所有示例都通过了!');
}
