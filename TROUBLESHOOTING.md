# AutoCorrect 故障排除

## 问题：扩展显示 "MODULE ENABLED" 但没有纠正功能

## 检查清单

### 1. 刷新扩展
1. 打开 `chrome://extensions/`
2. 找到 AutoCorrect
3. 点击 **刷新图标** ↻
4. **刷新网页**（必须！）

### 2. 检查控制台错误
1. 在任意网页按 `F12` 打开开发者工具
2. 点击 **Console** 标签
3. 看有没有红色错误
4. 刷新页面，看有没有 `[AutoCorrect]` 的日志

### 3. 测试方法
1. 打开任意可输入的地方（如 Google 搜索框、评论框）
2. 输入一句有错别字的英文：`I luv to eat pizzaa`
3. 等待 1.5 秒
4. 看右下角有没有状态显示

### 4. 常见问题

#### API Key 无效
如果控制台显示 `401` 或 `403`：
- DeepSeek API Key 可能过期了
- 需要重新申请

#### CORS 错误
如果显示 `CORS` 或 `blocked`：
- Chrome 扩展权限问题
- 需要重新加载扩展

#### 内容脚本未注入
如果没有 `[AutoCorrect]` 日志：
- 扩展未正确安装
- 需要检查 manifest.json

## 快速测试

在 Console 输入：
```javascript
window.autocorrectInit
```
如果返回 `true`，说明脚本已加载。

输入：
```javascript
document.getElementById('ac-status')
```
如果返回元素，说明状态显示正常。

## 需要我做什么？

截图发给我：
1. `chrome://extensions/` 页面
2. Console 里的错误（如果有）
3. 你测试的网页和输入内容
