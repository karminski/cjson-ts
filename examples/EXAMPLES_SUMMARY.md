# Examples 文件夹总结

这个文件夹包含了 cJSON-TS 库的完整使用示例，涵盖从基础到高级的各种场景。

## 📁 文件列表

### TypeScript 示例

| 文件 | 说明 | 难度 |
|------|------|------|
| `01-basic-parsing.ts` | 基本的 JSON 解析，包括简单对象、数组、嵌套结构等 | ⭐ 入门 |
| `02-building-json.ts` | 从零开始构建 JSON 对象和数组 | ⭐ 入门 |
| `03-manipulating-json.ts` | 修改、删除、移动 JSON 数据 | ⭐⭐ 中级 |
| `04-error-handling.ts` | 错误处理、数据验证、类型检查 | ⭐⭐ 中级 |
| `05-json-pointer.ts` | 使用 JSON Pointer (RFC 6901) 访问数据 | ⭐⭐ 中级 |
| `06-json-patch.ts` | 使用 JSON Patch (RFC 6902) 修改文档 | ⭐⭐⭐ 高级 |
| `07-json-merge-patch.ts` | 使用 JSON Merge Patch (RFC 7386) 合并文档 | ⭐⭐⭐ 高级 |
| `08-type-guards.ts` | TypeScript 类型守卫和类型安全操作 | ⭐⭐ 中级 |

### 浏览器示例

| 文件 | 说明 |
|------|------|
| `browser-example.html` | 交互式浏览器示例，包含多个实时演示 |

### 辅助文件

| 文件 | 说明 |
|------|------|
| `README.md` | 如何运行示例的详细说明 |
| `run-example.js` | 运行示例的辅助脚本 |
| `EXAMPLES_SUMMARY.md` | 本文件，示例总结 |

## 🎯 学习路径

### 初学者路径

1. **01-basic-parsing.ts** - 了解如何解析 JSON
2. **02-building-json.ts** - 学习如何构建 JSON
3. **03-manipulating-json.ts** - 掌握 JSON 操作
4. **browser-example.html** - 在浏览器中实践

### 进阶路径

1. **04-error-handling.ts** - 学习错误处理和验证
2. **08-type-guards.ts** - 掌握类型安全操作
3. **05-json-pointer.ts** - 使用 JSON Pointer

### 高级路径

1. **06-json-patch.ts** - 掌握 JSON Patch
2. **07-json-merge-patch.ts** - 理解 JSON Merge Patch
3. 结合实际项目应用

## 🚀 快速开始

### 方法 1: 使用 tsx (最简单)

```bash
# 安装 tsx
npm install -g tsx

# 运行任意示例
tsx examples/01-basic-parsing.ts
```

### 方法 2: 使用辅助脚本

```bash
# 运行单个示例
node examples/run-example.js 1

# 运行所有示例
node examples/run-example.js all

# 查看帮助
node examples/run-example.js help
```

### 方法 3: 浏览器示例

直接在浏览器中打开 `browser-example.html` 文件即可。

## 📚 示例详解

### 01-basic-parsing.ts

**学习内容:**
- 解析简单 JSON 对象
- 解析数组
- 解析嵌套结构
- 处理特殊字符
- 解析不同类型的值

**适合场景:**
- 第一次使用 cJSON-TS
- 需要基本的 JSON 解析功能
- 了解库的基本用法

### 02-building-json.ts

**学习内容:**
- 创建对象和数组
- 添加不同类型的值
- 构建嵌套结构
- 构建复杂数据结构

**适合场景:**
- 需要动态生成 JSON
- 构建 API 响应
- 创建配置文件

### 03-manipulating-json.ts

**学习内容:**
- 修改对象属性
- 删除字段
- 操作数组元素
- 移动和重组数据
- 合并对象

**适合场景:**
- 需要修改现有 JSON 数据
- 数据转换和清理
- 动态更新配置

### 04-error-handling.ts

**学习内容:**
- 处理解析错误
- 验证 JSON 结构
- 类型检查
- 安全地访问嵌套数据
- 处理深度限制

**适合场景:**
- 处理不可信的输入
- 需要严格的数据验证
- 生产环境的错误处理

### 05-json-pointer.ts

**学习内容:**
- JSON Pointer 语法
- 访问嵌套值
- 访问数组元素
- 处理特殊字符
- 修改值
- 遍历所有路径

**适合场景:**
- 需要访问深层嵌套数据
- 动态路径访问
- 配置管理

### 06-json-patch.ts

**学习内容:**
- Add, Remove, Replace 操作
- Move 和 Copy 操作
- Test 操作（条件检查）
- 批量操作
- 生成 Patch

**适合场景:**
- 版本控制和差异追踪
- 协同编辑
- API 部分更新
- 复杂的数据修改

### 07-json-merge-patch.ts

**学习内容:**
- 基本的 Merge Patch
- 使用 null 删除字段
- 嵌套对象合并
- 数组替换
- 生成 Merge Patch
- 与 JSON Patch 的对比

**适合场景:**
- 简单的配置更新
- 部分数据更新
- RESTful API PATCH 操作

### 08-type-guards.ts

**学习内容:**
- 类型检查函数
- 类型安全的数据提取
- 递归类型检查
- 类型断言
- TypeScript 集成

**适合场景:**
- TypeScript 项目
- 需要类型安全
- 复杂的类型验证

### browser-example.html

**学习内容:**
- 在浏览器中使用 UMD 构建
- 交互式 JSON 操作
- 实时格式化
- 可视化演示

**适合场景:**
- 快速原型开发
- 学习和演示
- 浏览器环境集成

## 💡 使用技巧

### 1. 从简单开始

如果你是第一次使用，建议按顺序学习示例 1-3，这会帮助你建立基础。

### 2. 实践为主

不要只是阅读代码，尝试修改示例中的数据和操作，看看会发生什么。

### 3. 查看输出

每个示例都有详细的控制台输出，帮助你理解每一步的结果。

### 4. 结合文档

示例配合 [API 文档](../docs/API.md) 使用效果更好。

### 5. 浏览器调试

使用浏览器示例可以直观地看到 JSON 操作的效果。

## 🔧 常见问题

### Q: 如何运行 TypeScript 示例？

A: 最简单的方法是安装 tsx：
```bash
npm install -g tsx
tsx examples/01-basic-parsing.ts
```

### Q: 示例可以在生产环境使用吗？

A: 示例代码主要用于学习和演示。在生产环境使用前，请根据实际需求进行适当的错误处理和优化。

### Q: 如何在自己的项目中使用？

A: 安装 cJSON-TS 后，可以直接导入需要的函数：
```typescript
import { parse, print, createObject } from 'cjson-ts';
```

### Q: 浏览器示例需要服务器吗？

A: 不需要，直接在浏览器中打开 HTML 文件即可。但需要先构建项目（`npm run build`）。

### Q: 示例中的中文会影响性能吗？

A: 不会。cJSON-TS 完全支持 UTF-8，中文和英文的处理性能相同。

## 📖 相关资源

- [主 README](../README.md) - 项目概述和快速开始
- [API 文档](../docs/API.md) - 完整的 API 参考
- [使用示例](../docs/EXAMPLES.md) - 更多代码片段
- [RFC 6901](https://tools.ietf.org/html/rfc6901) - JSON Pointer 规范
- [RFC 6902](https://tools.ietf.org/html/rfc6902) - JSON Patch 规范
- [RFC 7386](https://tools.ietf.org/html/rfc7386) - JSON Merge Patch 规范

## 🤝 贡献

如果你有好的示例想法，欢迎提交 PR！

## 📝 许可

所有示例代码使用 MIT 许可证，可以自由使用和修改。

---

**祝学习愉快！** 🎉

如有问题，请查看 [主 README](../README.md) 或提交 Issue。
