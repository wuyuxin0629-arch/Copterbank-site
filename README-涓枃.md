# Copterbank 网站部署说明（免费方案）

## 你已经提供的 Supabase 公共配置
- Project URL：`https://fyqbsrvvpqqkcbqdlrsv.supabase.co`
- Publishable key：已写入 `config.js`。这是公开前端 key，不是 Secret / service_role key。

## A. 初始化 Supabase 数据库
1. 打开 https://supabase.com/dashboard，进入 `copterbank` 项目。
2. 左侧选择 **SQL Editor** → **New query**。
3. 用文本编辑器打开 `supabase/setup.sql`，复制全部内容粘贴到 SQL Editor。
4. 点击 **Run**。成功后会建立活动、打卡资料表和公开照片储存桶。

## B. 上传项目到 GitHub
1. 登录 https://github.com 并创建一个新仓库，名字可用 `copterbank-site`。
2. 将本文件夹内所有文件上传到仓库根目录（不要只上传 index.html）。

## C. 在 Vercel 发布
1. 登录 https://vercel.com/dashboard。
2. 点击 **Add New… → Project**，导入 `copterbank-site` GitHub 仓库。
3. Framework Preset 选 **Other**，Build Command 留空，Output Directory 留空或 `.`。
4. 点 **Deploy**。部署成功后 Vercel 会给你一个 `*.vercel.app` 网址。

## D. 设置自动清除（需要完成，才能按活动期限删除照片）
在 Vercel 项目 Settings → Environment Variables 添加以下三项：
- `SUPABASE_URL`：`https://fyqbsrvvpqqkcbqdlrsv.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`：从 Supabase Project Settings → API Keys 中复制 **Secret / service_role** key。只填在 Vercel 环境变量里，绝对不要放进 `config.js`、GitHub 或发给任何人。
- `CRON_SECRET`：自己生成一串随机长密码（至少 32 位），只保存在 Vercel 环境变量中。Vercel Cron 会用它验证定时请求。

保存后到 Vercel Deployments 重新部署一次。`vercel.json` 已设置每日 UTC 17:00 执行清理，对应曼谷时间每日 00:00。清理逻辑会删除结束日期早于曼谷当天的活动、全部打卡记录及 Storage 中关联照片。因此活动结束日当天仍显示，次日零点清除。

## E. 测试
1. 打开 Vercel 网址，创建一场测试活动，活动日期先设为未来日期。
2. 上传 1 张 JPG/PNG/WebP 图片，填写地址和实际打卡时间，发布后检查照片墙和时间线。
3. 在地图上，只有有经纬度的记录才能落针；提交时会尝试用地址搜索经纬度并在地图上放置标记；若地址无法识别或地理编码服务不可用，记录仍会保存，但不会出现地点标记。

## 当前版本说明
- 访客无需登录即可浏览和上传；公开上传意味着任何人都可能提交内容，请只分享网址给可信社群，并留意储存额度与滥用风险。
- 图片限制 8MB/张、仅 JPG/PNG/WebP；没有公开删除按钮，避免访客删除他人内容。
- 地图底图使用 OpenStreetMap；浏览器需要联网。
- 首页三张封面图尚未放入，因为此前聊天附件目前无法从本次工作区读取。可以之后补传 Copterbank、Bank、Copter 三张封面照再替换。
- 本包不会自动替你部署；只有 Vercel 显示 Ready 并提供网址后，网站才真正上线。
