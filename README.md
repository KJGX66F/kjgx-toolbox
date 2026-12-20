# 科技共享工具箱

免费在线小工具合集，部署在 https://99688988.xyz/ 。纯静态站（HTML/CSS/JS），没有构建步骤，所有计算都在访客浏览器本地完成，不收集、不上传输入内容。

## 工具清单

| 工具 | 地址 |
| --- | --- |
| 首页（工具目录） | `/` |
| Base64 编码解码 | `/base64-string-converter/` |
| UUID 生成 | `/uuid-generator/` |
| Token 随机密钥生成 | `/token-generator/` |
| 哈希计算（SHA-1/256/384/512） | `/hash-text/` |
| URL 编码解码 | `/url-encoder/` |

另有 `sitemap.xml`、`robots.txt`、`404.html`、`ads.txt`，共享样式和逻辑在 `assets/style.css`、`assets/tools.js`。

## Cloudflare Pages 部署设置

本站现有 Pages 项目为 `it-tools`（自定义域名 99688988.xyz）。迁移时在该项目里断开失效的旧 GitHub 仓库，改连接本仓库，域名和项目都不用换。

- 生产分支：`main`
- 构建命令：留空（无构建步骤）
- 构建输出目录：`/`（仓库根目录）

连接后推送到 `main` 分支会自动部署。

## 手动部署备选

如果 Git 连接一时修不好，也可以直接上传：

1. 打开 Cloudflare 控制台，进入 Workers 和 Pages，打开现有项目 `it-tools`。
2. 在部署页选择创建部署 / 直接上传，把本仓库全部文件（或打包的 zip）上传。
3. 等部署完成，打开 https://99688988.xyz/ 检查首页和各工具页。

注意：直接上传的版本之后再改代码，需要重新上传；恢复 Git 连接后以仓库版本为准。

## 本地预览

在本目录运行任意静态服务器，例如：

```bash
python3 -m http.server 8000
```

然后浏览器打开 http://localhost:8000/ 。不要直接双击 HTML 文件预览，工具页的相对路径和 404 页的绝对路径需要通过服务器访问才准确。

## 说明

- 每个工具页的标题、描述、canonical 指向 99688988.xyz 对应地址；换域名部署时需要同步修改各页 canonical、Open Graph、`sitemap.xml` 和 `robots.txt`。
- `ads.txt` 为现有广告账号记录，迁移时原样保留，不要改动。
