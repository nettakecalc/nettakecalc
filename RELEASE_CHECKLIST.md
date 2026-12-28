# NetTake (`nettakecalc.com`) 发版与回归检查清单

每次在 GitHub 更新代码并触发 Cloudflare Pages 自动部署后，按此清单花 2 分钟逐项勾选，确保功能、SEO、安全与收信链路全部正常。

---

## 1. 核心页面与路由抽检（无 308 重定向、无 404）
部署完成后，依次在浏览器（建议无痕模式）打开以下 5 个规范地址，确认全部返回 `200 OK` 且无排版错乱：
- [ ] `https://nettakecalc.com/`（首页计算器，切换 6 个平台与中/英文正常，无控制台报错）
- [ ] `https://nettakecalc.com/about`（关于与费率方法论页）
- [ ] `https://nettakecalc.com/contact`（联系与费率报错页）
- [ ] `https://nettakecalc.com/privacy`（隐私政策页）
- [ ] `https://nettakecalc.com/terms`（服务条款页）
- [ ] `https://nettakecalc.com/sitemap.xml` 与 `https://nettakecalc.com/robots.txt`（可正常访问且 URL 与上方 5 个无 `.html` 规范路径一致）

---

## 2. Steam 代理接口 `/api/steam` 验收
- [ ] **正常带参查询**：在首页 Steam 板块输入真实链接或 AppID（例如 `2379780`）点 Fetch Game，返回 `200 OK` 并正确显示封面、多国定价与估算净收入。
- [ ] **防盗链拦截预期**：外部裸请求 `GET https://nettakecalc.com/api/steam`（无 `Origin`/`Referer`/`Sec-Fetch-Site`）返回 `403 Forbidden` 属于正常防白嫖保护，不是故障。
- [ ] **异常与限流表现**：
  - 不存在的纯数字 AppID（如 `99999999`）返回 `404`（边缘缓存 10 分钟）。
  - 上游 Steam 临时超时/限流返回 `502`/`503` 且**不缓存**（`Cache-Control: no-store`），稍后重试即可恢复。
  - 同一 IP 10 秒内超过 10 次触发 Cloudflare WAF 速率限制时，前端显示友好提示而非白屏报错。

---

## 3. 联系表单与域名邮箱转发
- [ ] **Formspree 表单**：在 `/contact` 提交一条测试消息，确认提示发送成功且收件箱收到转发邮件。
- [ ] **直邮邮箱**：在 `/contact` 点击 `Copy` 按钮，确认复制出完整邮箱 `hello@nettakecalc.com`（未被 Cloudflare 邮箱混淆破坏）；必要时用另一邮箱发测试信确认转发至主邮箱正常。

---

## 4. 联盟链接与广告位配置（变更时核对）
配置集中在 `index.html` 顶部的 `MONETIZATION_CONFIG`：
- [ ] **未开启状态**：`affiliatesEnabled: false`、`adsEnabled: false` 时，页面无空白塌陷、无多余外链、浏览器 Network 面板不加载未配置的第三方广告脚本。
- [ ] **开启联盟后**：外链自带 `rel="sponsored nofollow noopener noreferrer"` 与推广披露文案，点击跳转带正确归因参数，且不遮挡首屏计算器。
- [ ] **开启 AdSense 后**：填入合法 `adsenseClient`（`ca-pub-...`）与 `adSlots.mid`，并在根目录补齐 Google 提供的 `ads.txt`；确认移动端首屏仍可直接操作计算器。

---

## 5. Google Search Console（GSC）改版后动作
- [ ] 若修改了 `sitemap.xml`（例如本次将 `.html` 改为无后缀规范路径），进入 GSC → **编制索引 → 站点地图** 确认最新状态为绿色 **成功**（无需反复删掉重交，等自动重抓或重新提交一次即可）。
- [ ] 每周巡检一次 GSC **网页编制** 与 **效果**，以及 Cloudflare **分析与日志**，若发现真实用户的 `5xx` 或 `/api/steam` 异常再介入排查。

---

## 6. 异常快速回滚步骤（30 秒恢复）
如果某次提交上线后发现页面打不开或功能异常：
1. 登录 **Cloudflare 控制台** → **Workers 和 Pages** → 进入 `nettakecalc` 项目 → **Deployments（部署）**。
2. 找到上一次状态为绿色 **Success** 的历史部署，点击右侧 `...` → **Rollback to this deployment（回滚到此部署）**，几秒即可恢复线上服务。
3. 随后再在 GitHub 仓库的 **Commits（提交记录）** 中定位问题代码并修复重新提交。
