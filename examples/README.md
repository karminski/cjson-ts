# cJSON-TS Examples

这个文件夹包含了 cJSON-TS 库的实际使用示例。

## 运行示例

### 方法 1: 使用 ts-node（推荐）

首先安装 ts-node（如果还没安装）：

```bash
npm install -g ts-node
```

然后运行任意示例：

```bash
cd typescript-port/examples
ts-node 01-basic-parsing.ts
ts-node 02-building-json.ts
# ... 等等
```

### 方法 2: 编译后运行

```bash
cd typescript-port

# 编译示例
npx tsc examples/*.ts --outDir examples/dist --module commonjs --target es2020 --esModuleInterop

# 运行编译后的文件
node examples/dist/01-basic-parsing.js
```

### 方法 3: 使用 tsx（最简单）

安装 tsx：

```bash
npm install -g tsx
```

运行示例：

```bash
tsx examples/01-basic-parsing.ts
```

## 示例列表

### 基础示例

- **01-basic-parsing.ts** - 基本的 JSON 解析
- **02-building-json.ts** - 从零构建 JSON 对象
- **03-manipulating-json.ts** - 修改和操作 JSON 数据
- **04-error-handling.ts** - 错误处理和验证

### 高级示例

- **05-json-pointer.ts** - 使用 JSON Pointer 访问数据
- **06-json-patch.ts** - 使用 JSON Patch 修改文档
- **07-json-merge-patch.ts** - 使用 JSON Merge Patch 合并文档
- **08-type-guards.ts** - 类型安全的 JSON 操作

### 实际应用示例

- **09-config-file.ts** - 读取和修改配置文件
- **10-api-response.ts** - 处理 API 响应数据
- **11-data-transformation.ts** - 数据转换和映射
- **12-validation.ts** - 数据验证和清理

## 在浏览器中运行

查看 `browser-example.html` 文件，它展示了如何在浏览器中使用 cJSON-TS。

在浏览器中打开该文件即可看到运行结果。

## 注意事项

- 所有示例都使用 TypeScript 编写
- 示例假设你已经构建了项目（运行 `npm run build`）
- 某些示例可能需要 Node.js 环境（如文件操作）
- 浏览器示例使用 UMD 构建版本

## 需要帮助？

查看主 README.md 文件或访问 [API 文档](../docs/API.md) 了解更多信息。
