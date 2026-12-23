# Day100 考研学习网站

Day100 把 100 天备考计划、知识点学习、刷题和复盘放在一起，覆盖 408 四门专业课、数学二、英语二和政治。可以作为访客在浏览器里学习，也可以用云端账户跨设备同步进度。

[快速开始](#快速开始) · [课程与题库](#课程与题库) · [题库管理指南](./题库管理.md) · [Excel 导入模板](./dist/questions.xlsx) · [部署网站](#部署网站)

## 快速开始

下载仓库并解压，安装 [Python 3](https://www.python.org/downloads/)（建议 3.10 或更高版本）。本地预览和打包只用 Python 标准库，无需安装 npm 依赖。

- **Windows** 双击 [preview.cmd](./preview.cmd)，或在项目根目录运行 `python preview.py`。
- **macOS / Linux** 在项目根目录运行 `python3 preview.py`。

浏览器会打开 [本地首页](http://127.0.0.1:8765/)。保持终端开启，按 `Ctrl+C` 停止服务。端口被占用时可通过环境变量 `DAY100_PORT` 指定其他端口。

**本地预览默认连接仓库配置的 Supabase 项目。** 想独立测试，请打开 [本机模式](http://127.0.0.1:8765/?local=1)，使用内置题库和本机账户。直接打开 `dist/index.html` 也能快速查看页面，但文件地址和本地 HTTP 地址的访客记录不互通。

## 学习功能

- **学习概览与专注自习**　设置备考目标、安排每日任务，按科目完成 25、45 或 60 分钟的专注轮次，记录复盘。只有完整轮次计入时长。
- **知识星系**　在星系和章节地图之间切换，搜索知识点，查看讲解、分步例题和易错点。答对当前考点的全部练习后点亮星点。
- **每日刷题**　每天 5 题，支持查看解析、错题重练和星系复习。正确率统计每日练习和 408 星系题的首答，重练不改变首答结果。
- **小言助手**　查看今日和近 7 天的正确率、复习时长和科目分析。数据结构、计算机组成原理、操作系统和计算机网络统一计入「专业课 408」。
- **408 实验室**　逐步演示栈、直接映射 Cache、页面置换和 TCP 累计确认。页面置换支持对同一访问序列比较 FIFO、LRU、CLOCK 和 OPT。
- **英语二词卡**　优先复习到期词，每日学习 10 个新词，可继续加练。朗读依赖浏览器的语音支持。

## 课程与题库

下表统计仓库内置内容。云端发布新题后，实际数量以管理后台为准。没有精讲的科目仍可查看知识点摘要并做基础题。

| 科目 | 章节 | 知识点 | 精讲 | 星系练习 |
| --- | ---: | ---: | ---: | ---: |
| 数据结构 | 8 | 43 | 43 | 172 |
| 计算机组成原理 | 6 | 36 | 36 | 144 |
| 操作系统 | 7 | 57 | 57 | 228 |
| 计算机网络 | 6 | 45 | 0 | 45 |
| 英语二 | 9 | 40 | 0 | 40 |
| 数学二 | 10 | 62 | 0 | 62 |
| 政治 | 8 | 30 | 30 | 120 |
| **合计** | **54** | **313** | **166** | **811** |

另有 **30 道每日练习题**，共 **841 道单选题**，以及 **50 张英语词卡**。

### 如何添加题目

| 需求 | 操作入口 | 生效范围 |
| --- | --- | --- |
| 给自己加题 | 每日刷题 → 每日 5 题 → 管理题库 | 当前访客或登录账户的每日练习，支持四选一 JSON |
| 给所有人发布题目或知识点 | 我的账户 → 题库管理 → 批量导入 | 云端公共题库，支持 Excel 和 JSON |
| 修改课程或分步例题 | 题库管理 → 精讲 → 编辑 | 对应知识点的公共精讲 |

管理员需使用已获授权并完成邮箱验证的云端账户，在同一标签页进入管理后台。**本机账户无法发布公共内容。** 建议先导出题库备份，再下载 [Excel 模板](./dist/questions.xlsx) 填写，每批最多 1000 题、5 MB。

- 留空「知识点」会加入每日题库，需提供四个选项。当天已生成的五道题保持不变。
- 填写已有知识点名称会追加星系练习，支持三个或四个选项。新知识点还需填写科目、已有章节和讲解。
- 预览时检查重复题数、答案和知识点归属。确认发布后，学习页面下次加载即可获取新版题库，无需重新部署前端。

详见 [题库管理指南](./题库管理.md)，包含字段说明、JSON 示例、版本冲突处理和备份恢复方法。

## 账户与数据保存

| 使用方式 | 保存位置 | 换设备时 |
| --- | --- | --- |
| 未登录访客 | 当前浏览器的 `localStorage` | 不自动同步。首次登录空账户时可选择复制访客记录 |
| 云端账户 | Supabase Auth 管理身份，`public.day100_progress` 保存学习进度 | 先在原设备完成同步，再到另一设备登录或读取账户记录 |
| 本机独立账户 | 本地预览服务的 `day100.sqlite3`，可用 `DAY100_DB` 指定路径 | 仅适用于本机开发，与云端账户相互独立 |

登录会话保留在当前标签页。修改后等「待同步」恢复为「我的账户」再关闭页面。学习记录按版本整体保存，不会自动合并两台设备同时进行的修改。遇到冲突，先下载个人学习记录备份，再读取最新记录。

公共题库与个人进度分开保存。学习页会优先使用已有缓存，并向云端检查版本。联网失败时可继续使用缓存或内置内容，页脚显示当前题库来源。管理员导出的公共题库备份不含个人学习记录。

## 部署网站

### 更新已有站点

1. 修改 [dist](./dist) 下的前端文件。新增脚本、图片或模板时，同步更新 [package_site.py](./package_site.py) 的文件清单。
2. Windows 双击 [package_site.cmd](./package_site.cmd)，或在项目根目录运行 `python package_site.py`。macOS / Linux 使用 `python3 package_site.py`。
3. 将生成的 `Day100-public.zip` 或 `dist` 目录内容发布到静态托管平台。以 [Cloudflare Pages 直接上传](https://developers.cloudflare.com/pages/get-started/direct-upload/) 为例，上传后应能从站点根目录访问 `index.html` 和 `admin.html`。
4. 用访客窗口检查页面、星系和每日练习，再用测试账户检查同步。确认普通账户无法管理公共内容。需要回退前端时可重新部署旧包，数据库内容不会随之回退。

部署包由脚本生成，不随 Git 仓库分发。手动上传的站点需要单独发布新版前端。**请勿上传整个项目目录、本机数据库、私人备份或服务端密钥。** 公开题库包含答案与解析，请确认内容和素材有权公开使用。

### 自行搭建 Supabase 实例

以下步骤只适用于**全新项目**。现有 Day100 项目已经初始化，更新前端时不要重复建表或重新导入初始题库。

1. 在新项目的 SQL Editor 依次执行 [supabase.sql](./supabase.sql)、[catalog.sql](./catalog.sql) 和 [catalog-overview.sql](./catalog-overview.sql)，建立学习进度、公共题库和后台统计。
2. 安装 Node.js 后，在仓库根目录运行以下命令，生成 UTF-8 初始化脚本。Windows 请使用命令提示符（cmd）或 PowerShell 7.4 及以上版本以保留 UTF-8 编码。若已有后台导出的完整题库备份，可跳过第一条，第二条改用备份路径。

   ```sh
   node tools/catalog-seed.cjs > catalog.json
   node tools/restore.cjs catalog.json > initialize.sql
   ```

3. 检查生成的 `initialize.sql`，仅在空题库上执行。初始化后用 `select public.day100_catalog(1);` 检查版本。使用内置内容初始化时应返回版本 1。
4. 启用邮箱注册确认，配置站点地址、回调地址和可用的发信服务。在受信任的数据库管理界面将管理员邮箱以小写写入 `day100_private.admin_roles` 的 `email` 列。完成邮箱验证后登录测试。
5. 将 [dist/cloud.js](./dist/cloud.js) 替换为自己项目的 URL 和浏览器可用的 publishable key，再重新打包。请勿把服务端密钥或管理员邮箱名单写入前端。

## 代码导航

| 文件 | 职责 |
| --- | --- |
| [index.html](./dist/index.html) · [study.js](./dist/study.js) | 页面导航、计划、专注、复盘与统计 |
| [account.js](./dist/account.js) · [preview.py](./preview.py) | 云端登录、学习记录同步、本地预览与独立账户 |
| [catalog.js](./dist/catalog.js) · [stars.js](./dist/stars.js) · [galaxy.js](./dist/galaxy.js) | 题库版本与缓存、课程、答题进度、星系地图与实验室 |
| [admin.html](./dist/admin.html) · [admin.js](./dist/admin.js) · [import.js](./dist/import.js) | 管理后台、预览发布、Excel 和 JSON 解析 |
| [practice.js](./dist/practice.js) · [words.js](./dist/words.js) | 每日练习、个人题库、错题与词卡 |
| [course.js](./dist/course.js) · [lessons.js](./dist/lessons.js) · [advanced.js](./dist/advanced.js) | 408 基础题、数据结构精讲与通用课程解析 |
| [organization.js](./dist/organization.js) · [operating-system.js](./dist/operating-system.js) | 计算机组成原理和操作系统精讲 |
| [english2.js](./dist/english2.js) · [math2.js](./dist/math2.js) · [politics.js](./dist/politics.js) | 英语二、数学二和政治的内置内容 |
| [pal.js](./dist/pal.js) · [growth.js](./dist/growth.js) | 小言互动、成长与图鉴 |
| [catalog-seed.cjs](./tools/catalog-seed.cjs) · [restore.cjs](./tools/restore.cjs) | 提取内置题库、生成空库初始化脚本 |

维护内置数据时请保留原有知识点编号、题目位置和每日题编号，避免历史答题记录错位。日常扩充公共题库优先使用管理员后台。
