# PasswordMS · UI 设计规范 v1（2026-10-14）

> 本文件是**界面样式的唯一权威**。组件实现与本文冲突时以本文为准。
> 客户已拍板：**范围 = 全 app 一次到位**；**视觉 = 双主题精修，暗色主打科技感**。
>
> 修订：v1.1 强度条空态（D-24）· v1.2 按钮悬停层叠（D-27/28/29）· v1.3 原生 UI 干涉与面板状态机（D-30/31/32）· v1.4 移动端响应式布局（D-35，客户方案 A：单栏推进 + 底部导航）· v1.5 底栏选中态改「胶囊 + 柔光」，取消整格铺色 · v1.6 自绘标题栏（decorations:false，D-36）+ 品牌 LOGO 定稿（A · 盾与钥匙孔）· v1.7 桌面顶栏收缩档（D-37，切英文后顶栏撑爆）· v1.8 顶栏信息架构重排（D-38）：常用外显、低频进设置 · v1.9 配对可用性修复（D-44）：多候选 IP 二维码 + 网络错误文案细分 + 会话死亡感知 · **v2.0 生成器符号自选（D-50）：34 个常用符号芯片可选，默认只选安全集 + - _ . , :** · **v2.1 导出保险库补主密码输入框（D-51）+ 生成器参数（含符号自选）跨会话持久化（D-52）** · **v2.2 导出文案修正（D-54：明文 → 加密副本）+ 备份恢复闭环（D-55：锁屏页「从备份恢复」）** · **v2.3 Toast 时长自适应（D-58a：error 按文案长度 6–12s）+ 同步页初始标签按配对状态（D-58b）** · **v2.4 条目列表「添加附件」入口（D-59：新建菜单三入口，选文件即导入，不进编辑器）** · **v2.5 附件依附父条目（D-60 §3.14）：列表第三按钮撤销（回退 v2.4 入口），登录/笔记详情页新增附件区（区头添加 + 附件行导出/移除），AttachmentView 改造为附件区组件** · **v2.6 自动锁定真持久化（D-61 A 案）：Settings 档位读写走 IPC，全局闲置计时 + Android 回前台补判上线** · **v2.7 法律条款可点开 + 「关于」分组（D-63）：勾选行拆出「免责声明 / 用户协议」两个内联链接（点链接不切换勾选），新增 `LegalDialog` 双语长文弹窗与 Settings「关于」（版本运行时读取 / 作者 / MIT / 项目主页）** · **v2.8 勾选行折行修复（D-64）**：`.pms-link` 字号改 `font: inherit`（不再写死 0.86rem，否则链接比同行文字大、把行撑折），勾选行在 ≤767px 收敛为单行放得下（文案「我已阅读并同意」+ 字号 0.8rem / gap 0.2rem / padding 0.6rem 0.7rem / checkbox 16px，`flex-wrap` 保留作极端窄屏兜底） · **v2.9 设备可辨识与同步状态隔离（D-66）**：设备行名称可重命名（行内编辑）+ 显示配对时间；**+ 设备指纹改用真公钥指纹（D-67）**；「立即同步」忙碌态按设备隔离，未点的那台只置灰不转圈 · **+ 配对两屏显示真指纹（D-68）：电脑显示本机指纹、手机显示从 join 结果拿到的对端指纹，中间人核对从「无处可做」变为「一眼可比」** · **v2.10 配对核对改「会话码」口径（D-69 修正 D-68）**：首版电脑屏显示**长期身份指纹**、手机屏显示**临时 X25519 公钥指纹**，两把不同密钥 → 两屏必然不等（属负收益，会把每台设备都报成中间人）；D-69 改为两屏都显示**同一次会话的会话码**（`sha256(host_eph 公钥)` 前 8 字节 hex），并**严格区分**「会话码（每次变）/ 设备指纹（稳定）/ device_id（只做 title）」三个量；设备指纹为空时该行**整行不渲染**（不再回退 `device_id`） · **v2.11 文件落盘与「取消不是错误」（D-71 / D-72）**：Android 上保存对话框返回的是 `content://` SAF URI（不是内核路径），`std::fs::write` 必失败 → 附件导出报「文件读写出错」（D-71，改走 provider fd 的 `"wt"` 写入）；同时**收口「取消 → 弹红」的三处散乱实现**（`vault-export` 未捕获 rejection / `AttachmentView` 取消弹红 / `ImportWizard` 空 catch 吞真错）为唯一口径 `runSaveToDestination`（D-72）；导入面板补格式说明 + **可下载 CSV 模板**（`save_import_template`），模板与解析器表头一致性由 `tests/import_template.rs` 锁死 · **v2.12 设置页旁路数据失败隔离 + 保险库文件说明（D-73）**：`Settings.svelte` 的 `$effect` 首行曾用 `structuredClone` 深拷 `$state` 代理（结构化克隆算法遇 Proxy 必抛 `DataCloneError`），于是其后的「库文件信息 / 自动锁定档位 / 版本号」三块**从不执行**——四处症状（库文件卡片空白 / 版本显示「—」/ 自动锁定档位恒为默认档 / 连带整卡不刷新），其中「自动锁定档位读不到」客户尚未发现 → 深拷改 `$state.snapshot()`，三块改由 `src/lib/settings-page.ts::loadSettingsPageSide` **逐块独立失败隔离**并显式建模失败态；「保险库文件」补说明行、读不到显示 `settings.vault_file_failed` 而非空白卡片；档位读失败显示 `settings.auto_lock_failed`（否则「5 分钟」会被误读成真实设置）；导入按钮文案消歧（`import.choose_file`）+ 「预览」不再无解释置灰（改可点 + `import.choose_first` 提示）；**手机「关于」组按行类型显式区分**（`.is-info` / `.is-actions`，见 §6.10）——根因不是「规则写错了」而是「**规则的适用范围没写**」：窄屏 `.set-row { flex-direction: column }` 只对**控件行**成立（`.set-ctl` 的 160px 固定宽在 390px 会溢出），一刀切下去把纯信息行与按钮行一起扫了 → 信息行 `.is-info`（左右两端对齐）/ 按钮行 `.is-actions`（横排换行）在**同一个 `@media` 块内 `.set-row` 之后**覆盖回来，**不许用 `:has()`**（WebView 版本差异，别赌）；桌面 ≥768px 不需要任何新规则、逐像素不变 · **v2.13 配对成功态保留会话码（D-75）**：`pairing://ended` 在**成功与失败两种结局都发**，前端旧实现无条件 `sync.pairing = null`，而会话码正挂在这个对象上 —— 手机端「请核对会话码」的提示**恰好在事件之后才出现**，电脑屏的码已被清掉，D-69 的两屏核对**上线即不可用**；修法：载荷经纯函数 `nextPairingState()` 分流，`completed` **保留** `pairing` 并转「配对成功（待核对）」态（无二维码、大字会话码 + 核对提示 + 「完成」按钮），`aborted`/未知 清屏提示重新生成。详见 §5.7.5 · **v2.14 保险库压缩入口（D-76）**：容器只打墓碑标志、**从不回收空间**，且此前无任何压缩路径（导出备份都是原样 `fs::copy`）—— 实测主人库 24.34 MiB 里仅 **0.30 MiB 是活数据（1.28%）**，24.03 MiB 全是墓碑，其中 6 个已删附件占 24.0 MiB；设置页「保险库文件」卡片新增「已删附件占 / 可回收」两行 + 「压缩保险库」按钮（`reclaimable_bytes > 0` 才渲染，同步中禁用），二次确认**必须**给出四个数字与三条提示（不改数据/不要主密码、回收站附件不回收、临时 2 倍磁盘请勿关程序），成功后**必须重新拉取**大小与统计。详见 §6.11 · **v2.15 分组视图保存可见性（D-81）**：选中分组后新建条目「保存就消失」（编辑器不预填分组 → 存进根目录；列表按当前分组过滤 → 刚存条目不在列表）。修两层：编辑器新建时**预填当前选中分组**；store 层硬保证「**保存成功的条目必须立刻可见且选中**」——当前过滤器会藏住它时自动回落到全部条目（判定纯函数 `save-visibility.ts`，9 例单测 + store 接线 7 例）。详见 §5.4.1 · **v2.16 拖拽排序与频度置顶（#531）**：条目列表按「**钉住块（pin_order）→ 未钉按频度（use_count DESC → last_used_at DESC → updated_at DESC）**」排序，**拖拽 = 钉住**（拖动未钉条目到列表顶部即置顶并钉住；拖回原位零 IPC）；未钉区频度序**不可手调**；**收藏不再置顶**；侧栏分组行同样支持钉住与拖拽；「全部条目」固定第一、不可拖、但是**条目的跨分组投放目标**；桌面=鼠标按住即拖，触屏=长按 220ms 武装 + 6px 阈值（自写 pointer 事件，HTML5 DnD 在 Android WebView 不可靠）；行右键 / 触屏长按弹上下文菜单（钉住/取消钉住/移动到分组）。详见 §5.4.2 与 §6.12 · **v2.17 未钉区手动排序（D-84）**：真机走查发现「未钉拖未钉 = 无动作」是交互死锁（一个钉住的都没有 → 永远拖不动），客户拍板改为**拖 A 到 B 上把 B 一并收编进钉住块**、A 按插入方向排 B 前/后（视觉与拖放位置一致、顺序持久）；都未钉 / A已钉B未钉 / A未钉B已钉 / 都已钉四组合统一，拖到空白=已钉挪块尾/未钉无动作；松手结算三连（收编目标先钉 → 被拖者按需钉 → reorder，await 串行），后端模型/IPC 零改动。详见 §5.4.2 · **v2.18 点钉取消钉住 + 分组改名（D-85）**：钉住图标从纯展示改为**可点按钮**——必须是行按钮的**兄弟节点**（嵌套 button 无效 HTML，SSR 解析会被浏览器挪位），点击直接 `set_*_pin(false)`，条目掉回频度区是 D-84 定案的自然结果；分组右键/长按菜单新增「重命名」→ Modal 弹层（预填组名）→ 空名前端先挡；**契约坑**：`update_folder` 的 icon/color 是**整字段覆盖**（None = 清除），改名必须原样回传现有 icon/color（store 的 `vault.updateFolder` 传 null/null，改名路径已避开它，双击改名同路径收敛）。详见 §5.3 · **v2.19 导入弹窗确认按钮常驻 footer（D-86）**：主人报 P0——CSV 选文件、解析都完成，但**确认导入按钮被 85vh 滚动区裁掉、找不到，导入走不完**。修法：Modal 从 Settings 移进 ImportWizard 自持（Settings 只传 `open`/`onclose`），「确认导入」进 **footer snippet 常驻**（不随内容滚动；preview 为 null 时整个 footer 不渲染）；**选完文件自动预览**（`choose()` → `await doPreview()`，取消早退在前），格式手动变更只清 preview 不自动预览、手动预览按钮保留；组件常驻挂载后打开时显式重置向导状态。详见 §5.4 `ImportWizard` 行 · **v2.20 导入编码容错（D-87）**：主人报「文件读写出错 + 确认按钮不见」——真实根因是 Excel/WPS 编辑模板后另存成 **ANSI（GBK）**，后端 `read_to_string` 严格 UTF-8 必炸（`InvalidData` 误归类 `ERR_IO`），而前端表头识别的 `TextDecoder` 非 fatal、坏字节静默替换，表头照常显示把问题完全掩盖；修法：core 新增 `decode_source` 编码探测（UTF-8 BOM 剥离 / UTF-16 LE+BE BOM / UTF-8 严格 / GBK 兜底，仍失败报 `ERR_IMPORT_PARSE` 并改准文案），桌面与 Android `content://` 两路径统一；`encoding_rs`（Firefox 同款）入 §8.1 白名单；导入面板常驻一行编码提示（`import.encoding_hint`）。详见 §5.8.3 · **v2.21 导入合并与条目转换（D-88/89/90）**：导入实测三连反馈。**D-89**：登录表单的 `notes` 状态与保存载荷**一直存在**、却从未有输入控件——导入的备注「详情可见、编辑器消失、改不了」，补 `#ed-notes` textarea（TOTP 之后、自定义字段之前）。**D-88**：详情页登录项工具条新增「转为安全笔记」（二次确认 → **一次 `update_item` 整只替换 kind**，item_id 不变、附件/收藏/分组/同步历史天然延续；A1 映射：notes→正文，其余字段逐行并入正文尾部不丢失）。**D-90**：`import::apply` 先与现有库比对——**同名文件夹合并**（复用 folder_id 并重映射条目归属，不再每次导入多一套「Commander 办公」）+ **同名同型条目跳过**（绝不覆盖，`duplicate_skipped` 计数；回收站条目不阻碍重导），结果行如实上报「重复跳过 n 条 · 合并同名分组 n 个」。守门：`import_merge.rs` 5 例 + `d88-d90-ui-guard.test.ts` · **v2.22 编辑器窄列与操作条底缝（D-92/D-93）**：主人实测——笔记**预览全宽正常**，**编辑时表单缩成约 1/4 宽窄列**（标题/正文/分组全部收窄），保存工具条与窗口底边之间有大缝隙、滚过的分组下拉从缝里透出。两个独立根因：**D-92** 桌面端 `.pane` 为 `display:contents`，`form.editor` 直接成为 `.body`（flex row）的 item，`flex:1` 只写在移动端媒体查询里 → 桌面宽度按 max-content 收缩（`.detail` 有 `flex:1` 所以预览正常；登录与笔记共用同一表单 = 同病）；**D-93** `.editor-actions` 用 `position:sticky; bottom:0`，sticky 吸附范围被**包含块**限制——最低只能贴到 `.editor` 内容盒底，其下 `padding-bottom` 空带里滚过的字段透出（分组下拉露半截），内容不足一屏时工具条停在内容末尾与容器底之间留白。修法（几何上不可能复现）：字段区包进 `.editor-scroll`（`flex:1; min-height:0; overflow:auto`，padding 归滚动层），`.editor-actions` 改 **flex 固定底栏**（`flex-shrink:0` + 不透明背景，移出滚动流）；`form.editor` 改 `flex:1; min-width:0; min-height:0` 桌面/移动统一（移动端媒体查询里的重复规则删除）。全仓 sticky 仅此一处（grep 实证），无同病组件。详见 §5.4 `ItemEditor` 行与 §6.6 · **v2.23 移动端向左滑动返回（D-95）**：主人需求——手机上打开条目后返回不必点左上角 ←，**详情页上向左滑动即可返回**。判定纯函数化（`swipe-back.ts`）：单指触屏、水平向左 ≥72px、水平主导（|dx| ≥ 2|dy|，不与垂直滚动打架）、一次手势一次触发；**仅详情查看态启用**（A 案：编辑/新建态不启用，未保存表单内容不能被一个手势丢掉）；触发即调既有 `goBack()` 不新增导航状态（D-31）；桌面鼠标被 pointerType 过滤免疫。V1 无跟手动画，真机体验后迭代。详见 §6.13 · **v2.24 TOTP 密钥入库校验与展示错误态（D-97）**：主人实测——登录条目「动态口令」填入含 `1` 的串（Base32 字母表只有 A-Z、2-7，**没有 0/1/8/9**），详情页只剩倒计时在跳、验证码区域永远空，且**每个 30 秒窗口 / 每次切回条目都弹一条「输入无效」**（toast 堆积）。三层修：**编辑器入库前真校验**（`normalizeTotpInput` 先把 `otpauth://totp/…?secret=XXX` 整串链接自动抽出 secret——网站两步验证页默认给的就是这格式；再调 `totp_now` 试算（等价 base32 真解码），`ERR_VALIDATION` 即拦截保存、行内红字 `err.totp_invalid`（点名合法形态）+ 聚焦字段，环境类错误放行不卡编辑器）；**详情页错误态**（取码失败 → `totpInvalid` 置位、停止重试循环、渲染 `err.totp_invalid_detail` 可见一行字并停显倒计时——**不渲染 = 把失败伪装成「本来就没有」**；toast 只弹一次不再堆积）；占位符改「BASE32 或 otpauth://」。守门：`d97-totp-guard.test.ts`（normalize 5 例 + 主例回归 1 例 + 源码结构断言 7 例）。详见 §6.14 · **v2.25 强度评分改信息熵（D-100）**：主人实测——生成器里拖长度质量不变。旧 `StrengthMeter.scoreOf` 用「字符类数 + 长度加成」，4 类全开时 `Math.min(4, base)` 恒封顶 → 长度项被吞。改为**信息熵估算** `bits = len × log2(字符池)`（池 = 26/26/10/33 按出现字符累计；阈值 <40 弱 / <60 一般 / <80 强 / ≥80 很强），实现抽到 `lib/strength.ts` 可单测；4 类 6 位≈39 bits=弱、13 位≈85=很强，每档长度可感知。注意熵估算对人类口令（词典词）会高估——仅提示不强制（U6 不变）。守门：`d100-strength.test.ts`（锚点 4 例 + 长度单调性 + 组件源码断言）。详见 §6.15 · **v2.26 体检重复密码分组显示（D-99）**：主人实测——报告「6 条重复密码」，chip 区既看不出是几组、不在当前视图的条目还显示裸 UUID。两个根因：后端把所有重复组**拍平**（`reused: Vec<String>`，分组信息出生即丢）；前端 `titleOf` 用 `vault.items`（**按当前筛选过滤后的列表**）解析标题。修法：`HealthReport` 增加 **`reused_groups: Vec<Vec<String>>`**（每组 = 共用同一密码的条目，组内/组间均按条目 ID 升序、输出稳定；拍平视图 `reused` 保留供统计扣分）；`HealthCheck` 体检时**并行拉全量条目**（`api.items.list(null, false, undefined)`）建标题映射（不再依赖当前筛选）；重复区**按组渲染**（每组一个小框 + `health.reused_group`「第 {n} 组」标签），建议文案改「有 G 组条目重复使用同一密码（共 N 条）」。守门：`d99-health-groups.test.ts`（全量映射 / 并行拉取 / 分组渲染 / 旧拍平路径已删 / i18n 双语）+ `health_and_generator.rs` 多组回归（3+2 形态）。详见 §6.16 · **v2.27 搜索框一键清空（D-101）**：主人反馈搜索词一个一个删麻烦。词非空时 `ItemList` 搜索框尾部渲染 22px 圆形 ❌（既有 `close` 图标 + `aria-label`/`title` 双通道 `common.clear_search` 双语），hover 红图标 + `--pms-danger-soft` 淡底；空态不渲染不占位。行为关键：点击**先取消挂着的 220ms 防抖**再清（否则旧词 `setQuery` 写回），`setQuery('')` 与手输同源；**不推进 `queryEpoch`**（D-81：epoch 只属外部重置路径，自发清空走它会污染「外部重置 → 同步显示」的判定）。守门：`d101-search-clear.test.ts`（空态条件 / 防抖取消先于 setQuery / 不碰 epoch / 可及性 / i18n 双语）。详见 §6.17 · **v2.28 四语言 + 首启跟随系统语言（D-102）**：主人需求——①不同语言电脑上**首次启动跟随电脑语言**（非简体中文切英文），②新增**繁體中文**与**ไทย**。`Locale` 扩四值（zh-CN/zh-TW/en-US/th），设置页语言钮四枚（显示名母语书写不翻译）；字典 zh-TW.ts / th.ts 各约 250 键全真翻（繁体台湾用语：軟體/網路/匯入匯出/建立/裝置/剪貼簿/登入），键一致性守门扩四语全比对；**首启检测**：仅全新安装（localStorage 无存储值）时 `mapSystemLanguage(navigator.language)` 映射——zh-Hant*/TW/HK/MO→繁體、其余 zh-*→简体、th*→ไทย、en*→English、**未支持语言兜底英文**（主人拍板口径），老用户已存语言不受影响；法律文本 A 案全真翻（免责 6 + 协议 8 × 繁/泰，`LegalLang` 扩四值），守门补泰文字形断言与跨文字体系串语粗判（简繁同形标题合法，简繁之间比文档标题）。测试环境：vitest 池固化 `vmForks`（默认 forks 池 worker loader 异常与代码无关，详见 vite.config.ts 注释）。守门：`d102-system-locale.test.ts` 6 例。详见 §6.18 · **v2.29 详情页类型徽章防挤压（D-103）**：主人实测——手机端条目名称太长时，详情页标题右侧「登录/笔记」徽章被挤成逐字换行竖排。根因：`.detail-titles` 横排 flex 里 `h2` 虽有 `text-overflow: ellipsis` 但缺 `min-width: 0`（flex 子项默认 `min-width: auto`，长标题把自身最小宽度撑到内容宽，ellipsis 永不触发），`h2` 不收缩 → 徽章被挤到宽度不足逐字折行。修法（scoped，不动全局 `.pms-badge`）：`h2` 加 `min-width: 0`（真正可收缩，截断生效）；`.detail-titles :global(.pms-badge)` 加 `flex-shrink: 0` + `white-space: nowrap`（徽章永不被挤压换行）。守门：`d103-detail-badge.test.ts` 2 例（源码断言两条规则并存）。详见 §6.19 · **v2.30 泰文母语审校（D-104）**：主人请泰国朋友审阅泰文翻译，反馈两类问题——①**Health 语境错位**：直译用「สุขภาพ」（人体健康）会误导（体检页查的是**密码安全**不是人的健康），导航/体检页/设置分组统一改「ตรวจสอบรหัสผ่าน」（检查密码）语境：`nav.health`→ตรวจสอบรหัสผ่าน、`tab_health`→ตรวจสอบ（tab 78px 窄格取短形）、`health.title/run/score/good`→เริ่มตรวจสอบ/คะแนนความปลอดภัย/รหัสผ่านทั้งหมดอยู่ในสภาพดี、`settings.group_health`→เกณฑ์ตรวจสอบรหัสผ่าน；②**生成器命名冗长**：`gen.title` ตัวสร้างรหัสผ่าน→**สร้างรหัสผ่าน**（泰文软件惯例，如 LINE/Discord），`settings.group_generator`→ค่าเริ่มต้นสร้างรหัสผ่าน；另采纳润色：`group_appearance` ธีมหน้าจอ→**รูปลักษณ์**（标准译）、`clipboard_ttl` 补อัตโนมัติ（自动）、`sync_on_start` เริ่มโปรแกรม→**เปิดโปรแกรม**（惯用语）、`weak_max_len` 补单位 (ตัวอักษร)、`stale_days`→อายุรหัสผ่านที่ถือว่าเก่า (วัน)（原「จำนวนวันเกินกำหนด」看不出是什么的天数）；**保留**：通用按钮 บันทึก / 导航 ซิงค์ / 主题 สว่าง·มืด / 强度 แข็งแรง（密码强度惯用语）——朋友建议按语境取舍不照搬。键集零变化（只改 th 值），i18n 四语键一致性守门不受影响。详见 §6.18 · **v2.30b 泰文全量自查（D-104 续）**：主人追问「其它泰文是否都查过」后通读 th.ts 全部约 250 键与 legal-content.ts 泰文两篇，另修 6 处朋友未扫到的漏网——①`app.tagline` 与免责声明首段：「ศูนย์ความรู้」（零知识直译）因 ศูนย์「零/中心」双义会被读成「知识中心」、「ท้องถิ่นก่อน」语感像「当地人优先」，local-first / zero-knowledge 按泰国科技文本惯例改英文术语；②TERMS 隐私节 telemetry 误译「ข้อมูลวัดระยะไกล」（测距数据）→ telemetry + crash log 夹注；③`sync.rename_too_long`「21 ตัวอักษรจีน」（21 个中文字符）对泰国用户无意义（泰文 UTF-8 同为 3 字节/字符）→ ตัวอักษรไทย；④TERMS 背书句「ห้ามสร้างความเข้าใจว่า」→「ห้ามทำให้ผู้อื่นเข้าใจว่า」；⑤TERMS 争议句「ไกล่เกลี่ย」（第三方调解 mediation）→「เจรจาหาข้อสรุปร่วมกัน」（双方协商）。保留：ลายนิ้วมืออุปกรณ์（微软泰语版同款）、ข้าพเจ้า（法律勾选正式体）、โน้ตความปลอดภัย（Bitwarden 语境） · **v2.31 英/繁全量审校（D-105）**：D-104 同款流程扩到 en-US 与 zh-TW——通读两份约 250 键字典与对应法律文本，修 **26 处**：**①四语言共犯的事实错误**：免责声明写的菜单路径「设置 → 数据 → 导出保险库」，但设置页从未有过「数据」分组（导出保险库是独立区块），zh/en/zh-TW/th 四份一并改为「设置 → 导出保险库」；**②en-US 开发行话清除**：`attach.pending_sync` "once the blob arrives"→"once it has synced"（blob 是开发词）、`settings.auto_lock_failed` "is a fallback"→"may not reflect what was saved"、`gen.symbol_pick` "Tap to…"→"Choose…"（桌面无 tap）、`settings.stale_days` "Stale days"→"Stale after (days)"（与 Auto-lock (minutes) 标签惯例对齐）、`compact_dead_attachments` "use"→"take up"、`sync.rename_too_long` "21 Chinese characters"→"21 CJK characters"（更准确）、`err.restore_conflict` "conflict box"→"Conflicts tab"；**③zh-TW 大陆用语清除**：兜底→預設值、校驗→驗證、閾值→門檻值（×2）、檔位→時間/預設值、出錯→發生錯誤、重放攻擊→**重播攻擊**（台灣資安慣用）、位→個字元（密码长度 ×3）、原始檔案名→原始檔名、「衝突箱」→「衝突」頁面、會話碼→**核對碼**（与 `session_code` 系列统一）、對端→**對方**（×5，电信行话转自然用语）、`health.score` 健康分→健康分數；**④zh-TW 法律文本**：「兜底承諾」→「並非資料安全的保證」。**保留不改**：vault 译「保險庫」（台湾可理解且全 app 一致；Bitwarden zh-TW 用「儲存庫」但与 repository 撞词）、folder 译「群組」（与 zh-CN 概念一致）、`sync.fingerprint` 孤儿键（D-69 后无消费点，仅为键位一致保留）。守门：`d105-locale-polish.test.ts` 4 例（zh-TW 大陆用语禁入清单 / 会话码用语统一 / en-US 行话清单 / 法律路径四语断言）。详见 §6.18 · **v2.31b 英/繁审校第二轮（D-105 续）**：主人复查后做增量审校（与 v2.31 不重复的另一批）。**复核裁定**：vault 维持「保險庫」——第二轮曾试改「保存庫」（Azure 官方口径），与 v2.31 已落盘裁定冲突即回滚，维持原文案。**zh-TW 字典（14 处）**：`common.none` 暫無→無；量词「{n} 條」→「{n} 筆」（items_count / duplicates / result_applied / adopt_requires_empty 共 4 处，台湾资料惯用量词）；`gen.symbol_pick` 润色「點選要允許出現的符號（全不選 = 使用預設安全集…）」；`health.stale` 超期未改→**逾期未更換**、`stale_days` 超期天數→逾期天數（「超期」偏大陆用语）；`conflict.title` 衝突仲裁→**衝突處理**（仲裁是法律术语，软件 UX 惯用处理）；`auto_lock_failed`/`vault_file_failed`/`compact_stats_failed` 三处「未能取得」→「無法取得」并补全宾语；`pair_completed_hint` 语序理顺；`session_code_hint`「被中間人隔開」→「遭到中間人攻擊」（资安标准用语）。**en-US 字典（12 处）**：`create.disclaimer_link` Disclaimers→**Disclaimer**（单数，与弹窗标题一致）；`create.weak_hint` "A longer passphrase"→"a longer one"（passphrase 是专指词组口令的另一个概念）、"check to continue"→"Select the checkbox to continue"；`gen.exclude_ambiguous` 补全→"Exclude ambiguous **characters**"；**英式拼写清除**：recognises→recognizes、recognisable→recognizable（en-US 混入英式）；`clipboard_ttl` "Clipboard clear"→"Clipboard **auto-clear**"；`auto_lock_failed` 二次收敛→"the value shown is the default"（与 zh-CN「显示的是默认值」语义对齐，原 "may not reflect what was saved" 含糊）；`attach.export_confirm_body` "Confirm the location is safe."→"Please make sure the location is safe."（祈使歧义）；`compact_start` Start→**Start compaction**（孤立 Start 指代不明）；`start_pairing` / `err.pair_token_expired` QR→**QR code**（全文统一）；`sync.result_conflicts` "conflicts created"→"conflicts **detected**"（冲突是被发现不是被制造，软件惯例）；`conflict.take_remote` "Take remote"→"**Use remote**"（与 Keep local/Keep both 并列自然）。**zh-TW 法律文本（4 处）**：「現狀」→「現況」（heading+正文，微软台湾 EULA 同款）；適銷性→**適售性**（同上）；系統重裝→系統重新安裝；同步誤操作→同步操作失誤。**保留**：`sync.rename_too_long`「約 21 個漢字」（台湾可读）。守门沿用 `d105-locale-polish.test.ts`；三门 44 文件 341 例全绿。 · **v2.32 外部审查修复（D-106，豆包报告 2026-10-27）**：按主人指令逐条核实 docs/PasswordMS-审查报告-2026-10-27.md（58 条）并修复属实项。**前端**：①WindowControls 三钮 aria/title 硬编码中文入语言包（`common.minimize/maximize_restore/close_window` 四语言，5.2-1）；②ItemEditor TOTP placeholder 硬编码入语言包（`editor.totp_placeholder`，5.2-2）；③`vault.load()` 加单调递增 `loadSeq` 请求序号守卫——过期响应不写状态、不 toast、不复位 busy（3.5-1/3.5-2，recordItemUsage/setQuery 等全部调用点自动受益）；④剪贴板到期清空 IPC 失败 toast `err.clipboard_clear_failed` 不再静默（3.5-3）；⑤剪贴板 TTL 双层钳制 5–120（Settings onchange + 保存时 + 后端 `update_settings` clamp，3.5-4）；⑥启动 `get_status` 失败不再伪装「无库」——`session.statusError` + App.svelte 显示「启动失败 + 重试」面板（防误入创建向导，3.5-5）；⑦拖拽 `clickSuppressed` 加 `setTimeout(0)` 兜底复位（3.5-6）；⑧泰文日期改佛历 DD/MM/YYYY（年+543，5.2-9）。守门：core `d106_external_audit.rs` 3 例（restore 悬空分组 / blob 帧超限 / 同步条目超限）。Rust 侧修复（容器 sync_all、place_frame/tombstone 顺序、write_blob_frame 与 put_item_direct 大小守卫、session 解锁统一化、client.rs 水位、resync 锁外网络 I/O、copy_secret TTL 生效、pending_imports 锁中毒兜底）见 02-arch §3.14。详见 §6.20 · **v2.33 更新检查 + 审查余项（D-107/D-108，2026-10-27）**：①**D-107 更新检查**（方案 B，主理人裁定）：「关于」卡片新增 `自动检查更新` 开关（**默认关**，关=零网络请求）+ `检查更新` 手动按钮 + 新版本警告条与「前往下载」（跳 GitHub Releases，open_url 白名单链路）；纯逻辑抽 `update-check.ts`（版本比较/应答解析/24h 节流纯函数），WebView `fetch` 直连 GitHub API（CSP `connect-src` 放行 + 纵深指令补齐），**零新增 Rust 依赖**；四语言用户协议补披露句。②**D-108 前端余项**：App.svelte 常驻监听 `autolock://locked`（Rust auto-lock 兜底触发后复位 store 切锁屏）；死命令 `sync_accept_pair` 双侧删除（命令面 59→58）；`saveQuiet` 独立 `quietBusy`；CSV 表头读取失败 toast（原静默重置）；解锁后五路加载 silent + allSettled + 失败重试一次 + 合并 `err.load_partial`（原 toast 堆叠）；库文件卡片只显文件名（`file_name`，DTO 更名，四语言 hint「路径见下」→「文件名见下」）；`err.attachment_not_found` 入四语言。守门：`d107-update-check.test.ts` 9 例 + `d108-audit-guard.test.ts` 12 例。详见 §6.21 · **v2.34 复选框行窄屏回归修复（D-110，2026-10-27）**：主人手机实测——设置页「同步」「关于」组复选框跑到文字下一行。根因：v2.12 的窄屏行类型纪律只登记了 `.is-info`/`.is-actions` 两种例外，**复选框行是第三种行类型**漏登记，被 `.set-row { flex-direction: column }` 一刀切堆叠；D-107 新增的「自动检查更新」行沿用裸 `.set-row` 继承同一缺陷。修法：新增 `.is-check` 行类型（3 行标记 + 窄屏媒体块内覆盖回 row + space-between，桌面零规则逐像素不变），守门测试扩 10 例。详见 §6.22 · **v2.35 core 层文案本地化（D-112，2026-10-27）**：泰国朋友实测泰文 UI 下健康检查建议显示中文——全仓排查出 Rust core 硬编码用户文案三处（health.rs 4 条建议 / 冲突副本标题「 (冲突副本)」/ CSV 导入模板示例行），同病根一并修：**core 只出数据、前端出文案**（与 D-102 i18n 架构对齐）。`HealthReport` 删 `suggestions` 字段改前端按计数组装（`health.sug_weak/sug_reused/sug_stale` 四语言同加，皆空用既有 `good`）；`resolve_conflict` 全链加 `copy_suffix` 参数（前端传 `conflict.copy_suffix`，存量副本标题不动）；CSV 模板常量改 `csv_template(&TemplateTexts)` 函数（表头/转义示范结构留 core，示例文本 `import.tpl_*` 5 键随 UI 语言，引号/换行注入 core 拒收）。守门：import_template.rs 参数化双语言跑全量契约 + template.rs 单测；core 34 组绿 / clippy 0 / fmt 过；前端三门绿。需两端同版本升级。详见 §6.23 · **v2.36 快速解锁 UI（D-113 P2，2026-10-28）**：解锁页主按钮下方新增「使用 Windows Hello 解锁」ghost 按钮（**仅** `availability=available && state=ready` 时渲染；取消静默、失效弹原因并重查状态、需主密码给引导语而非点亮「解锁失败」红字）；设置页新增独立「快速解锁」卡片（位置「安全」之后，状态行标 `.set-row.is-info`，开启原地展开主密码输入框 + 确定/取消、关闭走二次确认，平台不可用置灰并给红字原因，始终显示风险说明「能拿到本机 Windows 登录凭据者可绕过 Hello」）。新增 30 键 × 四语言；`is-info` 行 5→6、标记行 10→11、命令面 58→62，三处守门计数同步。详见 §6.24 · **v2.37 快速解锁走查三修（D-114，2026-10-28）**：主人真机实测三条。①**改密无回执**——成功只 `toast('success','common.ok')`，`common.ok` 是按钮标签「确定」，3 s 消失，主人原话「右下角一闪而过」；改为卡片内常驻绿条 `.pms-alert.is-success + role="status"`（`settings.password_changed`），三个输入框任一改动即清除。②**快速解锁静默消失**——命令层按 §18.5 约束 2 删封印，前端既不重查也不解释；改为改密前记 `bioEnabled`、成功后 `refreshBiometric()`，命中时用 `settings.password_changed_bio_off` 如实说明「已因此关闭，重新开启后才能继续用」。③**「没有硬件」误导**——`UserConsentVerifier` 在 Hello 从未配置的机器上回报 `DeviceNotPresent`（非 `NotConfiguredForUser`），旧文案「本机没有可用的 Windows Hello 硬件」把用户带进死胡同；改为「未检测到可用 Windows Hello（多半是尚未设置，不一定缺少硬件）」+ `bio_avail_hint` 指引 + 「打开 Windows 登录选项」按钮（`open_biometric_settings` 无参数窄命令 → `ms-settings:signinoptions`，不放宽 `open_url` 的 http/https 白名单）+ 窗口获焦自动重查。新增 5 键 × 四语言，命令面 62 → 63。详见 §6.25 · **v2.38 错误口令文案与「已开启但不可用」（D-115，2026-10-28）**：①开启快速解锁时主密码输错，提示的是「解锁失败，请重试」——那是**锁屏入口**专用文案（A-05），人在设置页里读不懂；新增 `ERR_WRONG_MASTER_PASSWORD` /「主密码错误，请重新输入。」，只用于**已解锁会话内**的三个复核点（开启快速解锁 / 改密旧密码 / 导出保险库），锁屏入口一字未动；提示位置也从右下角 3 s toast 改为**就地常驻**（开启卡片在输入框下方 `role="alert"`、改密卡片在底部结果条）。②Hello 被关掉时状态行仍写「已开启（日期）」，与下方红字「未检测到可用的 Windows Hello」同屏自相矛盾；新增**显示态** `bioDegraded = ready && !available` → 状态行「已开启，但当前不可用（{date}）」（warning 色 `.bio-state.is-warn`）+ `bio_degraded_hint` 解释「关闭期间一次也用不了 / 重新开通自动恢复 / 撤销请点关闭」（后端 DTO 零改动）。新增 3 键 × 四语言。详见 §6.26 · **v2.39 未实现平台不渲染快速解锁卡（D-116，2026-10-28）**：安卓 v1.3.1 设置页出现「Windows Hello 快速解锁 · 未开启 · 当前平台不支持快速解锁」——名词错（Windows 专属搬到安卓）+ 理由错（不是「不支持」，是 P3 还没做；手机指纹人脸都正常）。根因是 `Availability::Unsupported` 一词双义，core 拆出 `NotImplemented`（本平台无适配器）与 `Unsupported`（有适配器但平台此刻做不了，必须可见）；前端在 `not_implemented` 与 `bio === null` 时**整卡不渲染**（置灰也不行——那是给不存在的功能做广告），`unsupported` 文案改口径为「Windows Hello 组件在当前系统上无法调用」。详见 §6.27 · **v2.40 快速解锁卡片平台化（D-113 P3 / Android Keystore，2026-10-28）**：D-116 当初把这张卡在安卓上整块藏起来，理由是「功能还不存在」。P3 落地后它真的存在了——于是 **D-116 的判定条件从「本平台有没有适配器」变成「本平台是不是 Windows 或 Android」**，安卓首次显示这张卡。随之而来的是**全量平台取词**：`BiometricStatusDto` 新增 `platform` 字段（后端自称身份，不用 UA 嗅探），前端 `lib/bio-platform.ts` 按平台选 `_android` 后缀键；**卡片标题** Windows「Windows Hello 快速解锁」/ Android「指纹 / 人脸快速解锁」；**可用性话术**改用 `{noun}` 插值（Windows 填 `Windows Hello`、Android 填 `指纹 / 人脸`、**英文填 `Biometric unlock`**——`fingerprint / face` 会让动词出错）；**引导路径按平台** Windows「设置 → 账户 → 登录选项」/ Android「设置 → 安全 → 指纹、人脸与密码」，按钮「打开 Windows 登录选项」/「打开系统生物识别设置」；**风险说明必须分平台重写**——Android 是 `AUTH_BIOMETRIC_STRONG` 硬绑定（新增指纹即永久失效、PIN 顶替不了），照搬 Windows 那句「拿到登录凭据者可绕过」在安卓上根本不成立；**失效原因** Android 用「设备的指纹 / 人脸记录已变更」；**改密回执**与**锁屏按钮**（「用指纹 / 人脸解锁」「等待指纹 / 人脸验证…」）同步平台化。新增 12 键 × 四语言。BiometricPrompt 自身的标题/副标题/取消按钮走 Android 资源（`res/values*/strings.xml` 四语言），跟随**系统**语言而非应用内语言——与系统原生安全对话框的预期一致。详见 §6.28 · **v2.41 快速解锁失效闭环（D-119/D-120/D-121，2026-10-28 主人真机）**：①指纹变更后点解锁会提示失效，但设置页仍显示「已开启」、只有「关闭」按钮——状态不收敛，D-117 的重建路径**没有入口可点**。修法：解锁时若平台宣告密钥永久失效，就地给 `biometric.json` 盖**墓碑**（`invalidated` 字段），`inspect` 据此报 `Stale`；记录**不删**（删了就退化成「从未开启」，看不到原因）。锁屏按钮随之消失、设置页状态行改说失效原因、「开启快速解锁」重新出现。②安卓上弹「Windows Hello 配置已变更」——`err.bio_invalidated_enrollment` / `err.biometric_canceled` 两键四语言写死 Windows Hello，前端按平台改写（清单驱动，只改这两条），四语言补 `_android` 变体。③「打开系统生物识别设置」按钮在指纹正常可用时找不到——渲染条件原嵌在「平台不可用」块内，而指纹变更恰好发生在 `availability = available` 时。按主人拍板的 B 案，判据提为 `!bioAvailable || state ∈ {stale, corrupt}`：有事可做才出现，一切正常不打扰。详见 §6.29 · **v2.42 安卓系统设置入口撤除（D-122，2026-10-28 主人真机）**：D-121 让「打开系统生物识别设置」在失效时可见，但真机点击**完全静默**——没有红字就排除了命令失效与 `startActivity` 抛异常（两者都必然 `reject` → toast），说明 Intent 已发出、被 ROM 忽略或立刻 finish，客户端无从判定。各品牌菜单位置不同，没有任何 action 能保证命中，留一个点了没反应的按钮比不给更糟。Android 改为纯文案引导（新增 `bio_manage_hint_android` 四语言，只写「去设置里打开生物识别 / 指纹 / 人脸页面」，**不列品牌、不写菜单层级**；删 `bio_avail_hint_android` / `bio_open_settings_android`），Kotlin `openSettings` 与 Rust 调用一并删除；Windows 的 `ms-settings:signinoptions` 保留。详见 §6.29③。 · **v2.43 安卓提示去掉「自动重查」承诺（2026-10-28 主人真机）**：该句靠 `window` 的 `focus` 事件，Android 上 Activity 回前台时 document 从未失焦，事件不触发 ⇒ 状态不刷新，承诺不成立。删句；守卫测试加禁词（自动重新检测 / re-checks automatically / อัตโนมัติ），变异验证有效。要让承诺成立需 Rust 侧接 `RunEvent::Resumed`（另开）。详见 §6.29③。 · **v2.44 回前台自动重查（D-123，2026-10-28）**：上一版删掉的「切回来自动重新检测」现在做成了真的——Rust 接 `RunEvent::Resumed`（移动端唯一可靠的「我回来了」，首次 onResume 被上游忽略故不会启动时误触发）emit `app://resumed`，前端根组件常驻监听并重查快速解锁状态（挂根组件而非设置页，因为锁屏按钮也依赖它）；`busy` 与创建向导两个场合跳过。真正修好的是「去系统设置录完指纹 / 删光指纹后切回」两件事，之前必须重进设置页。详见 §6.30. · **v2.45 回前台信号接对层（D-124，2026-10-28 主人真机第二次）**：v2.44 接的 `RunEvent::Resumed` 在安卓上**从不触发**（上游只在桌面事件循环的 `StartCause::Poll` 里发它；移动端生命周期落地为**窗口事件** `WindowEvent::Resumed`），于是「去系统设置录完指纹 → 切回 App 停在设置页」卡片仍纹丝不动，只有切页面/重启才刷。改接 `RunEvent::WindowEvent { event: WindowEvent::Resumed }`，前端**同时**听两条链路（本地 `app://resumed` + 上游 `tauri://resumed`，同秒到达由 `createResumeGate` 合并成一次查询）；守卫测试改为负向钉死 `RunEvent::Resumed`（只咬字面量挡不住这类「挂错层」）。详见 §6.30. · **v2.46 便捷级人脸单列（D-125，2026-10-28 主人真机）**：卡片红字「本机尚未设置 指纹 / 人脸」与「手机人脸一直可用」自相矛盾——Android 的 `canAuthenticate(BIOMETRIC_STRONG)` 对「一档没录」和「只录了便捷级（多为 2D 人脸）」返回**同一个** `ERROR_NONE_ENROLLED`。新增取值 `weak_only`（core `Availability::WeakOnly` + Kotlin 两段判定：强档优先，仅在强档报「没录」时追问便捷档，其它故障不许被掩盖）与四语言 `bio_avail_weak_only`，文案改成解释「这一档能解屏幕锁、但 Android 不允许它保护加密密钥，请改用指纹」；**能力零放宽**（仍 ≠ available，开关照旧置灰）。详见 §6.31. · **v2.47 Android 文案不提「人脸」（D-126，2026-10-29）**：主人拍板——绝大多数手机是 2D 便捷级人脸、本功能用不了，文案就别提「人脸」，免得用户把它当 bug 报回来。四语言同步：卡片标题「指纹快速解锁」、平台名词「指纹」、锁屏按钮「用指纹解锁」、说明/风险/失效原因/引导/改密回执全面去字；「记录已变更」改说「生物识别记录」（任何生物特征变化都会废掉密钥，写「指纹」是另一句谎话），`weak_only` 保留「请先在系统设置里录入一枚指纹」这一步可行指引。引导文案**不写**「切回自动重新检测」（主人真机复验 D-124 未收敛，不写做不到的话）。守门 `d126` 四条（字面量零命中 / 取值逐字 / 下一步仍在 / 禁自动承诺），变异验证三条全红。详见 §6.32。 · **v2.48 系统集成：托盘常驻 + 全局热键 + 开机自启（v1.4.10）**：①**关窗改为最小化到托盘**（首次点 X 只弹提示、不隐藏，第二次起才隐藏；退出移到托盘右键菜单）；**托盘建不出来时必须放过 CloseRequested**，否则唯一退出入口消失、变成"关不掉的程序"；②**全局热键**默认 `Ctrl+Alt+P`（避开中文输入法占用的 Ctrl+Space / Ctrl+Shift），设置页可录制自定义，按下即唤出主窗口 + 发 `app://quick-search` 让前端聚焦搜索框并全选旧词；键位规则两侧同一套（必须含 Ctrl/Alt/Win、不许重复修饰键、键名用 W3C code，**实测注册器 `P` 与 `KeyP` 都认** → 后端主动归一，保证存储唯一）；被占用时红字常驻 + **回滚旧键位**；注册放后端（前端注册要等 WebView 加载完，冷启动那几秒按了没反应）；③**开机自启默认关**，勾选框显示**系统实际状态**（读注册表，用户在任务管理器禁用后界面不撒谎）。配置落数据目录 `prefs.json`（**不进保险库**：锁屏态与冷启动就要用，且换机器不该跟着走）。新增 22 键 × 四语言（settings 12 / tray 4 / err 6）、命令面 63→67、`is-check` 行 3→4。详见 §6.33。 · **v2.49 快速解锁失效分类纠正（D-127/D-128，v1.4.12）**：主人报「装完 1.4.10 / 1.4.11 后重开软件，用 Hello 解锁弹『快速解锁配置被篡改或损坏』」。查证：生物识别代码从 1.4.9 到 HEAD **一行未改**，变的只是运行方式——**关窗改隐藏到托盘**（用户以为关了其实还在）且**没有单实例守卫**（再点一次图标就成第二个实例），两个进程抢同一把 TPM 持久密钥。真正的缺陷是**错误分类把三件事压成一件**：闸门 HRESULT 非零、TPM 密钥打不开、密文真被改，全都走到 `Tampered` → 用户看到「被篡改」。修法：新增 `SealError::Transient`（闸门抖动 ⇒ 「暂时用不了」，**不动文件**）与 `SealError::KeyGone`（密钥不在了 ⇒ 「密钥被重置」，**不写墓碑**：钥匙打不开可能只是 TPM 暂时没就绪）；封印记录加可比指纹 `key_fp`（`SHA-256(RSAPUBLICBLOB)[..8]`，`serde(default)` **不改 version 2**，否则全部旧封印会被判「从未开启」）；解封失败时指纹不同（硬证据：钥匙确实换了）⇒ `PlatformKeyReset` 并落墓碑（新文案「系统的安全密钥已被重置（常见于重装系统或系统更新），重新开启即可」），指纹相同才说篡改。新增 2 键 × 四语言（`bio_state_stale_platform_key_reset` / `bio_invalidated_platform_key_reset`）；`biometric_unlock` 每次失败**都写日志**（含 subtype 与两侧指纹）——这条失败路径此前完全静默，是这次查不出根因的直接原因。配套 **D-128 单实例守卫**（`tauri-plugin-single-instance`，桌面专属 target 依赖、builder 第一个注册，第二实例只唤出已有窗口后退出）。详见 `docs/08` §36 与 `docs/02` §3.14.31。 · **v2.50 同步自动化接线（D-129，v1.4.13）**：「自动同步」「启动时同步」两个复选框从 v1.0 起就能勾、能存、能读，**全仓却没有一处读它们来做事**——勾了等于没勾，用户以为开了自动同步就不再手动点「立即同步」，两端数据静默不同步。落地形态：调度器 `src/lib/auto-sync.ts`（照 auto-lock 的依赖注入形态，`now`/`schedule` 可注入假时钟），**60 秒心跳 + 真实时钟判到期**而不是排一个长定时器（隐藏窗口里 JS 定时器会被节流，长定时器每跑一轮都晚一点、几次后偏差到小时级）；成功 5 分钟一次、失败 15 分钟退避、最小间隔 60 秒防 `$effect` 连击；`start()` 挂在解锁后五路加载的 `then` 上（早一秒读到的是 store 默认值——开关 `false`、设备 0 台，缺陷会换个地方重演）；新增 `syncQuiet()` 与 `syncNow()` 三点刻意不同：**不弹 toast**、遍历**全部**已配对设备、用独立 `autoBusy` 不占按钮转圈态且**让路**给手动同步。锁定即停心跳。18 例单测 + 四条变异验证（删 `busy` 否决 / 删幂等守卫 / 退避压成成功间隔 / 删 `deviceCount` 否决）全部真红。详见 `docs/02` §3.21。 · **v2.51 自动同步「跑了吗」的三层真相（D-130/D-131，v1.4.14）**：主人实测两条反馈——「两个开关勾了还要点保存，用户易忽视保存按钮」「没有实现启动时同步，等了很久也没有自动同步，上次同步时间没变」，随后补充「刚才发现不在一个网段，现在改成一个网段，启动时也没有同步」。**日志证明调度器其实在跑**（`[sync_now] failed` 成对出现、间隔 5.5 秒 = 遍历两台设备各超时一次），跑不动的是链路，而**失败被完全吞掉**——界面上唯一的痕迹是「上次同步时间没变」，而「没变」同时对应「没跑」「跑了失败」「跑成功但没变化」三种现实，用户只能猜，于是得出「功能没实现」。三层修：①**勾选即存**（`saveSyncPrefs` 只写这两个字段、失败回滚复选框 + 卡片内常驻「无需点保存」提示）；②**状态页如实回执**（`AutoSyncOutcome` 记时间/成败/台数/首个错误 key，新增「开关状态」「上次自动同步」两行 + 失败时的行动指引「对端锁屏就连不上，请解锁并保持运行，最慢 5 分钟重试一次」）；③**退避改渐进**（2 → 4 → 5 分钟封顶、成功清零——原固定 15 分钟与「手机锁屏是常态」根本不匹配，用户解锁手机改完条目，下一次重试还排在十几分钟后）。根因里最深的一条另立 **D-131**：Android 从未申请 `CHANGE_WIFI_MULTICAST_STATE` 也没有 `MulticastLock`，**手机根本收不到 UDP 广播**，于是「对端换 IP → 广播找回」这条唯一的自愈通道在手机上一直是哑的——这解释了主人「换网段后怎么都同步不上」。修法：清单补权限 + `MainActivity` 在 `onResume`/`onPause` 持有/释放锁（后台常驻是白耗电）。20 例单测 + 三条变异（退避改回 15 分钟 / 成功不清零 / 失败不累加）全部真红。详见 `docs/02` §3.22。 · **v2.52 自动同步回退 + 手动同步网络信息上屏（D-133/D-134，v1.4.16）**：设置页「同步」组的「自动同步 / 启动时同步」两个复选框**整组删除**，只留一行事实说明 `settings.sync_manual_only`「同步只在你点『立即同步』时发生」；「同步 → 状态」页删除「开关状态」「上次自动同步」两行回执，改为常驻**本机网络**（本机全部 IPv4 + 当前重同步监听端口，`listen_port === null` 时单独说「未在监听」而不是留白）+ 每台设备行的**配对记录地址**（`peer_ip:peer_port`，缺失显示「未记录地址」）+ 一句行动指引（先解锁对端并保持前台）。回退理由与实测证据见 `docs/02` §3.24。 · **v2.53 复制用户名不再「提示已复制、粘贴是空的」（D-135，v1.4.17）**：详情页用户名与密码改走**同一个出口**，都按用户配置 TTL 到期清空并在 toast 里写明「已复制，{n} 秒后自动清除」+ 密码行下方倒计时（此前用户名传 TTL=0，后端读成「0 秒后清空」，写入即被清掉）；配对码复制同样改为 30 秒 TTL。实现细节见 `docs/02` §3.25，本节见 §6.33。 · **v2.54 删掉设置页的「同步」空卡片 + 失败指引改指向对端发起（D-136，v1.4.18）**：设置页「同步」组**整块删除**（v1.4.16 回退后只剩一句「同步只在你点『立即同步』时发生」，没有任何可操作控件，主人判定「放着已经没有意义了」），四语言 `settings.group_sync` 与 `settings.sync_manual_only` 两键一并移除；`err.network_unreachable` 四语言补上唯一可操作的出路——**对端是锁屏/休眠的手机时请改为在对端设备上点「立即同步」**（实测手机休眠后 16405 个端口零回应、连 RST 都没有，电脑主动连它永远不可能成功）。同步页的本机网络/记录地址两行保持不动。详见 `docs/02` §3.26、本节 §6.35。 · **v2.55 更新提示按版本过滤 + 卸载前必须导出（D-142/D-143，v1.5.1）**：①**D-142**——绿色版升级后设置页仍挂「有新版本」，点一次检查更新才隐去。根因是 D-107 的 localStorage 缓存「上次查到什么」**不与当前版本比对**（1.4.19 时缓存了 `1.5.0`，本机升到 1.5.0 后仍是「新版本」），且手动检查只改内存态不清缓存（当场隐去、重进又冒）。修法在判定层：`storedLatest(s)` → `pendingUpdateVersion(s, currentVersion)`（`compareVersions(cached, current) > 0` 才显示，否则清缓存；节流时间戳不动），新增 `setPendingUpdate` 供手动分支写回。②**D-143**——Android 卸载把整个保险库删掉。`allowBackup=false` + 三份规则全 exclude 是我们刻意的安全策略（库不进第三方云），代价是 `/data/data/<pkg>` 随卸载整体消失。两条腿：Android 清单加 `android:hasFragileUserData="true"`（**从系统设置卸载**时系统问「是否保留应用数据」，重装**同签名** APK 即可恢复——这是「正式签名永不更换」的又一条硬理由；商店/adb 卸载不弹框）；设置页「导出保险库」卡片**顶部**加 `.pms-alert.is-danger` 常驻警示（红=会丢数据，与下方黄底「导出的是加密副本」形成两级），文案跨平台通用、不做 UA 平台判定。守门 `d142-d143-guard.test.ts` 5 例，含「`allowBackup` 不许变 `true`」这条方向性断言，变异各验一次。详见 §6.36。

---

## 0. 硬约束（不许违反）

1. **零外部资源**。不引 Web 字体、不引图标库、不引 CSS 框架、不加外链。图标继续用 `common/Icon.svelte` 的内联 SVG，字体继续用系统字体栈。
2. **体积**。纯 CSS 改动对体积影响可忽略，但禁止借此引入任何新依赖（Windows ≤10MB / APK ≤12MB 的门禁不许破）。
3. **i18n**。组件内**禁止中文字面量**，一律走 `ui.t()`。新增 key **必须同时**加到 `src/lib/i18n/` 下**全部四个字典**（`zh-CN.ts` / `zh-TW.ts` / `en-US.ts` / `th.ts`，键结构以 zh-CN 为唯一事实来源；有 `i18n.test.ts` / `i18n-usage.test.ts` 做键位与用法校验）。
4. **双主题**。暗色与浅色都要好看，不允许"暗色精修、浅色将就"。

---

## 1. 命名的根因修复（D-19）

### 事故回顾

`global.css` 里有 `.field { display:flex; flex-direction:column; gap:.35rem; margin-bottom:.75rem }`；
`CreateVaultWizard.svelte` / `LockScreen.svelte` 里又各自定义了同名局部类 `.field { display:flex; align-items:center; ... }`。

Svelte 给局部样式加 hash 抬优先级，所以 `display`、`align-items` 由局部胜出；
**但 `flex-direction: column` 只存在于全局规则里，局部没覆盖它，于是"漏"了过来**。

后果：输入框与眼睛按钮被**纵向堆叠**，外面套一层边框 → 看起来是一个怪高的大框，
"至少 8 位"孤零零占上半截、眼睛浮在下半截，**用户找不到该在哪里输入**。

### 从此以后的规定

1. **共享类一律加 `pms-` 前缀**，只允许写在 `src/styles/global.css`。
2. **组件局部类禁止与 `pms-` 共享类同名**；局部类建议加组件前缀（`wz-`、`lock-`、`item-`、`sync-`…）。
3. **列布局与行布局必须是两个不同的类名**，从结构上杜绝这次的事故：
   - `.pms-field` = **纵向**（label 在上，控件在下）
   - `.pms-input-group` = **横向**（输入框 + 尾部按钮）
4. 旧的无前缀类（`.btn` / `.field` / `.icon-btn` / `.check` / `.field-row`）**全部废弃**，本次一并改名，不留别名。

---

## 2. 设计令牌（`global.css` `:root`）

```css
:root {
  /* —— 字体 —— */
  --pms-font: system-ui, -apple-system, 'Segoe UI', 'Noto Sans SC', sans-serif;
  --pms-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;

  /* —— 圆角 —— */
  --pms-r-sm: 8px;
  --pms-r: 12px;
  --pms-r-lg: 16px;
  --pms-r-pill: 999px;

  /* —— 控件尺寸（桌面）—— */
  --pms-ctl-h: 42px;      /* 单行输入 / 按钮 */
  --pms-ctl-h-lg: 46px;   /* 主行动按钮 */
  --pms-hit: 34px;        /* 图标按钮最小点击区 */

  /* —— 动效 —— */
  --pms-dur: 140ms;
  --pms-ease: cubic-bezier(.4, 0, .2, 1);
}

/* ========== 暗色：主打方向，科技感 ========== */
@media (prefers-color-scheme: dark) {
  :root {
    --pms-bg:            #0A0E14;
    --pms-bg-2:          #0E141C;
    --pms-surface:       #121A24;
    --pms-elevated:      #17212D;
    --pms-border:        #1E2A38;
    --pms-border-strong: #2C3E52;
    --pms-fg:            #E6EEF7;
    --pms-muted:         #8AA0B6;
    --pms-faint:         #5C7186;
    --pms-accent:        #2DD4BF;
    --pms-accent-hover:  #5EEAD4;   /* 修正 v1.2：悬停必须显式给色，不能靠 filter: brightness() */
    --pms-accent-2:      #58A6FF;
    --pms-accent-ink:    #04211D;
    --pms-accent-soft:   rgba(45, 212, 191, .12);
    --pms-danger:        #F87171;
    --pms-danger-hover:  #FCA5A5;
    --pms-danger-ink:    #2A0A0A;   /* 修正 v1.2：原固定 #fff 压浅红 #F87171 只有 2.77:1 */
    --pms-danger-soft:   rgba(248, 113, 113, .12);
    --pms-warning:       #F2B45C;
    --pms-warning-soft:  rgba(242, 180, 92, .12);
    --pms-success:       #3DDC97;
    --pms-track:         #2C3E52;   /* 修正 v1.1：原 #1E2A38 叠在卡片 #121A24 上 RGB 差仅 24，肉眼不可见 */
    --pms-shadow:        0 1px 2px rgba(0,0,0,.55), 0 10px 28px -14px rgba(0,0,0,.8);
    --pms-glow:          0 0 0 1px rgba(45,212,191,.45), 0 0 26px -10px rgba(45,212,191,.55);
  }
}

/* ========== 浅色：精修，干净专业 ========== */
@media (prefers-color-scheme: light) {
  :root {
    --pms-bg:            #F3F5F8;
    --pms-bg-2:          #EAEEF3;
    --pms-surface:       #FFFFFF;
    --pms-elevated:      #FFFFFF;
    --pms-border:        #DFE5EC;
    --pms-border-strong: #C3CDD9;
    --pms-fg:            #0E1620;
    --pms-muted:         #5A6B7E;
    --pms-faint:         #8B9AAB;
    --pms-accent:        #0D9488;
    --pms-accent-hover:  #0F766E;
    --pms-accent-2:      #2563EB;
    --pms-accent-ink:    #FFFFFF;
    --pms-accent-soft:   rgba(13, 148, 136, .10);
    --pms-danger:        #D64545;
    --pms-danger-hover:  #B93A3A;
    --pms-danger-ink:    #FFFFFF;
    --pms-danger-soft:   rgba(214, 69, 69, .10);
    --pms-warning:       #B7791F;
    --pms-warning-soft:  rgba(183, 121, 31, .12);
    --pms-success:       #17845A;
    --pms-track:         #C3CDD9;   /* 修正 v1.1：原 #E3E8EF 太浅 */
    --pms-shadow:        0 1px 2px rgba(16,24,40,.06), 0 10px 26px -16px rgba(16,24,40,.22);
    --pms-glow:          0 0 0 3px rgba(13,148,136,.20);
  }
}
```

> 兼容老令牌名：`--pms-hover` 保留并指向 `--pms-bg-2`，避免一次性改动过大。

---

## 3. 共享类（`global.css`，可直接落盘）

```css
/* ---------- 基线 ---------- */
* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0;
  background: var(--pms-bg); color: var(--pms-fg);
  font-family: var(--pms-font); font-size: 15px; line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
#app { min-height: 100vh; }

:where(a, button, input, textarea, select, [tabindex]):focus-visible {
  outline: none;
  box-shadow: var(--pms-glow);
  border-color: var(--pms-accent);
}

/* ---------- 按钮 ----------
 * 【硬性不变量 · D-27】通用规则 `.pms-btn:hover:not(:disabled)` 的特异性是 (0,3,0)，
 * 会抢走任何特异性更低的选择器所设的 background。因此：
 *   ① 每个颜色变体（is-primary / is-danger / is-ghost）必须自带 `:hover:not(:disabled)` 规则；
 *   ② 该规则必须把 background / border-color / color **三项全部显式写出**；
 *   ③ 不要用 filter: brightness() 表达悬停 —— 它同时创建层叠上下文，且无法被本规范校验。
 * 违反后果实测：主按钮悬停时 background 被抢成 --pms-bg-2，白字压浅灰，
 * 浅色 1.17:1 / 暗色 1.09:1 —— 按钮"一片空白"，且两个主题全中招。
 * 由 scripts/check-css-contract.mjs 的 INV-1 守门，新增变体需同步其 CASES 矩阵。 */
.pms-btn {
  display: inline-flex; align-items: center; justify-content: center;
  gap: .4rem; min-height: var(--pms-ctl-h); padding: 0 .95rem;
  border: 1px solid var(--pms-border-strong);
  border-radius: var(--pms-r); background: var(--pms-elevated);
  color: var(--pms-fg); font-size: .875rem; font-family: inherit;
  font-weight: 500; cursor: pointer; white-space: nowrap;
  transition: background var(--pms-dur) var(--pms-ease),
              border-color var(--pms-dur) var(--pms-ease),
              transform var(--pms-dur) var(--pms-ease);
}
.pms-btn:hover:not(:disabled) { background: var(--pms-bg-2); border-color: var(--pms-accent); }
.pms-btn:active:not(:disabled) { transform: translateY(1px); }
.pms-btn:disabled { opacity: .5; cursor: not-allowed; }

.pms-btn.is-primary {
  background: var(--pms-accent); border-color: var(--pms-accent);
  color: var(--pms-accent-ink); font-weight: 600;
}
.pms-btn.is-primary:hover:not(:disabled) {
  background: var(--pms-accent-hover); border-color: var(--pms-accent-hover);
  color: var(--pms-accent-ink);
}
.pms-btn.is-danger {
  background: var(--pms-danger); border-color: var(--pms-danger);
  color: var(--pms-danger-ink); font-weight: 600;
}
.pms-btn.is-danger:hover:not(:disabled) {
  background: var(--pms-danger-hover); border-color: var(--pms-danger-hover);
  color: var(--pms-danger-ink);
}
.pms-btn.is-ghost { background: transparent; border-color: transparent; color: var(--pms-muted); }
.pms-btn.is-ghost:hover:not(:disabled) {
  background: var(--pms-bg-2); border-color: transparent; color: var(--pms-fg);
}
.pms-btn.is-sm      { min-height: 30px; padding: 0 .6rem; font-size: .8rem; border-radius: var(--pms-r-sm); }
.pms-btn.is-block   { width: 100%; }
.pms-btn.is-lg      { min-height: var(--pms-ctl-h-lg); font-size: .95rem; }

/* ---------- 图标按钮：右端对齐、有热区 ---------- */
.pms-icon-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: var(--pms-hit); height: var(--pms-hit); flex: 0 0 var(--pms-hit);
  border: none; background: transparent; color: var(--pms-muted);
  border-radius: var(--pms-r-sm); cursor: pointer;
  transition: color var(--pms-dur) var(--pms-ease), background var(--pms-dur) var(--pms-ease);
}
.pms-icon-btn:hover { color: var(--pms-fg); background: var(--pms-bg-2); }

/* ---------- 输入族 ---------- */
.pms-input {
  width: 100%; min-height: var(--pms-ctl-h);
  padding: 0 .75rem;
  border: 1px solid var(--pms-border-strong);
  border-radius: var(--pms-r);
  background: var(--pms-bg-2); color: var(--pms-fg);
  font-size: .93rem; font-family: inherit; outline: none;
  transition: border-color var(--pms-dur) var(--pms-ease), box-shadow var(--pms-dur) var(--pms-ease);
}
.pms-input::placeholder { color: var(--pms-faint); }
.pms-input:hover:not(:disabled) { border-color: var(--pms-accent); }
.pms-input:disabled { opacity: .55; }
textarea.pms-input { padding: .6rem .75rem; line-height: 1.6; resize: vertical; min-height: 96px; }

/* 纵向：label 上、控件下 */
.pms-field { display: flex; flex-direction: column; gap: .4rem; margin-bottom: .9rem; }
.pms-field > label,
.pms-label { font-size: .8rem; font-weight: 500; color: var(--pms-muted); }

/* 横向：输入框 + 尾部按钮（就是原来想要的那个"一行"结构） */
.pms-input-group {
  display: flex; flex-direction: row; align-items: center; gap: .25rem;
  padding-right: .25rem;
  border: 1px solid var(--pms-border-strong);
  border-radius: var(--pms-r); background: var(--pms-bg-2);
  transition: border-color var(--pms-dur) var(--pms-ease), box-shadow var(--pms-dur) var(--pms-ease);
}
.pms-input-group:focus-within { border-color: var(--pms-accent); box-shadow: var(--pms-glow); }
.pms-input-group > .pms-input {
  flex: 1 1 auto; border: none; background: transparent; min-width: 0;
}
.pms-input-group > .pms-input:focus-visible,
.pms-input-group > .pms-input:hover { border-color: transparent; box-shadow: none; }

/* ---------- 复选框行 ---------- */
.pms-check {
  display: flex; align-items: center; gap: .55rem;
  font-size: .86rem; color: var(--pms-fg); cursor: pointer;
  user-select: none;
}
.pms-check input[type='checkbox'] {
  width: 17px; height: 17px; flex: 0 0 17px; margin: 0;
  accent-color: var(--pms-accent); cursor: pointer;
}

/* ---------- 内联链接按钮（D-63：勾选行的「免责声明 / 用户协议」入口） ---------- */
/* 语义 = 按钮但长得像链接；不继承 .pms-btn 的盒子（padding/bg/border 全清）。
   字号一律 `font: inherit`（D-64 起不再写死 0.86rem）——窄屏勾选行靠容器收敛字号，
   写死会让链接比同行文字大、把行撑折。下划线 offset 2px 防止贴住中文笔画。
   与 checkbox 的 label 必须互为**兄弟节点**（见 §5.5「点链接不切换勾选」）。 */
.pms-link {
  display: inline;
  border: none; background: none; padding: 0; margin: 0;
  color: var(--pms-accent);
  font: inherit;
  cursor: pointer;
  text-decoration: underline; text-underline-offset: 2px;
}
.pms-link:hover { color: var(--pms-accent-hover); }
.pms-link:focus-visible { outline: 2px solid var(--pms-accent); outline-offset: 2px; border-radius: 2px; }

/* ---------- 容器与文字 ---------- */
.pms-card {
  background: var(--pms-surface);
  border: 1px solid var(--pms-border);
  border-radius: var(--pms-r-lg);
  box-shadow: var(--pms-shadow);
}
.pms-meta  { font-size: .8rem; color: var(--pms-muted); }
.pms-hint  { font-size: .78rem; color: var(--pms-faint); margin: .1rem 0 0; }

.pms-badge {
  display: inline-flex; align-items: center; gap: .25rem;
  padding: .1rem .5rem; border-radius: var(--pms-r-pill);
  font-size: .74rem; font-weight: 600;
}
.pms-badge.is-accent  { background: var(--pms-accent-soft);  color: var(--pms-accent); }
.pms-badge.is-danger  { background: var(--pms-danger-soft);  color: var(--pms-danger); }
.pms-badge.is-warning { background: var(--pms-warning-soft); color: var(--pms-warning); }

/* ---------- 提示条 ---------- */
.pms-alert {
  display: flex; align-items: flex-start; gap: .55rem;
  padding: .7rem .85rem; border-radius: var(--pms-r);
  font-size: .82rem; line-height: 1.5;
}
.pms-alert.is-warning { background: var(--pms-warning-soft); color: var(--pms-warning); }
.pms-alert.is-danger  { background: var(--pms-danger-soft);  color: var(--pms-danger); }

@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
```

---

## 4. 交互规范

| 项 | 规则 |
|---|---|
| **密码可见性图标** | **隐藏（显示星号）时 → `eye_off`（带斜杠的眼睛）**；**明文时 → `eye`（睁眼）**。即 `name={showPassword ? 'eye' : 'eye_off'}`。**当前 4 处全反了**（见 §6 D-20）。 |
| **图标位置** | 眼睛一律在输入框**最右端**，用 `.pms-input-group` 承载；`--pms-hit` 34px 热区，鼠标悬停有底色。 |
| **label 与 placeholder** | 两者**文案必须不同**。label 说"是什么"（主密码），placeholder 说"怎么填"（请输入主密码 / 至少 8 位 / 再次输入主密码）。**禁止同一条 key 同时当 label 与 placeholder**。 |
| **焦点环** | 统一 `:focus-visible` → `--pms-glow`；输入组用 `:focus-within`。不许出现浏览器默认蓝框。 |
| **错误提示** | 就地内联小字（`.pms-hint` 形态 + `--pms-danger` 色），**不要**弹大块红字。 |
| **触控目标** | 所有可点元素 ≥ 40px（移动端 ≥ 44px）。 |
| **动效** | 只做 background / border-color / transform / opacity，≤160ms；尊重 `prefers-reduced-motion`。 |
| **原生控件的干涉（D-30）** | WebView2/Blink 会为 `input[type=password]` **渲染一个原生密码揭示按钮**（`::-ms-reveal`）。它和我们自己的 `.pms-icon-btn` 眼睛会**同时出现**，用户看到两个眼睛。**凡是自绘了眼睛的密码框，必须一并关掉原生那个**（见 §3 `::-ms-reveal` 段）。同理，`::-ms-clear`（原生清除叉）也要关。 |
| **右侧详情面板的状态机（D-31）** | 右侧面板只有三种态：`detail`（看）/ `create`（新建）/ `edit`（编辑）。**`select`（点击列表项）、`done`（保存完成）、`section`（点顶栏分区）三个事件都必须强制回到 `detail`**。绝对禁止把"是否处于新建态"与"当前选中了哪一项"拆成两个互不相关的布尔/字符串来各自维护 —— 那正是 D-31 的成因。逻辑收敛在 `src/lib/pane-mode.ts` 的纯 reducer 里，有 `pane-mode.test.ts` 8 例守门（含 `create + select → detail` 回归用例）。 |
| **窗口标题栏主题（D-32）** | 原生标题栏（`tauri.conf.json` 的 `app.windows[0].theme`）与应用主题**必须同步**。默认窗口主题是 `Dark`；用户把主题改成 `light` / `dark` 时，由 `theme.svelte.ts` 的 `syncWindowChrome()` 调 `getCurrentWindow().setTheme()` 跟随；选 `system` 时传 `null` 交还系统。**不这么做的话，浅色系统上会出现"白色标题栏 + 深色应用"的硬切缝**（实测 y=0~56 是 `rgb(242,242,242)`，y=60 起是 `#121A24`，无过渡）。 |
| **生成器必须"能被发现"** | 密码生成器是核心卖点功能，**必须有两个入口**：① 密码输入框右侧的骰子图标（`.pms-icon-btn` + `title` 提示）；② 顶栏的「生成密码」按钮（只生成+复制，不写回条目）。**禁止**把它藏在一个无 tooltip 的 `⟳` 图标里 —— 客户实测反馈"根本找不到"。弹窗形态用 `PasswordGeneratorModal.svelte`（Modal 内部 `{#if open}` 包裹 → 关闭即卸载，不残留请求/toast）。 |

---

## 5. 逐页改造要求

### 5.1 解锁页 `LockScreen.svelte`（P0）

```
.pms-lock            /* 居中容器，min-height:100vh，padding 1.5rem，背景加一层极淡的青绿径向光晕 */
  .pms-card.pms-lock__card   /* width: min(400px,100%)，padding 2rem */
    .pms-lock__brand
      .pms-lock__logo   /* 44px 圆角方块，--pms-accent-soft 底，内嵌 shield 图标 --pms-accent 色 */
      h1  PasswordMS     /* 1.35rem / 600 */
      p   tagline        /* .pms-meta */
    form
      .pms-field
        label  "主密码"                      ← 新增 key `lock.password_label`
        .pms-input-group
          input.pms-input  placeholder="请输入主密码"
          button.pms-icon-btn（眼睛，右端）
      {错误时} p.pms-hint（--pms-danger）
      button.pms-btn.is-primary.is-block.is-lg  "解锁"
    button.pms-btn.is-ghost.is-block  "创建新保险库"
    button.pms-btn.is-ghost.is-block  "从备份恢复"（D-55，紧随其后，ghost 块钮）
      ↳ 流程：dialog.open（filter 仅 .vault）选备份 → 主密码为空先 toast
        `lock.restore_password_required`（不新增第二个密码框，复用上方密码框的值）
        → ui.confirm 警告「备份将替换本机当前库，原库自动备份为 .bak」
        → `restore_backup`（后端校验 magic，不合法返回 ERR_VALIDATION 且不触碰本机库；
          本机库已存在时先留 `passwordms.vault.bak-<unix_ms>`；fs::copy 保留 mtime）
        → 成功后用密码框的值走既有 `unlock` 流程（unlock_check 校验的是备份创建时
          的主密码；失败仍走 A-05 统一提示）。恢复过程中解锁/恢复/创建钮全部禁用。
```

### 5.2 创建保险库 `CreateVaultWizard.svelte`（P0）

```
.pms-wizard            /* 同布局；width: min(460px,100%) */
  .pms-card.pms-wizard__card   /* padding 2rem */
    h1 "创建保险库" + p.pms-meta tagline
    .pms-alert.is-warning   /* 图标 + "主密码无法找回。请妥善保管……" —— 换成真正的提示条，不要再是裸橙字 */

    .pms-field
      label "主密码"
      .pms-input-group  >  input.pms-input[placeholder="至少 8 位"]  +  眼睛 .pms-icon-btn
      StrengthMeter       ← 改成 4 段彩色条 + 右侧文字（弱/一般/强/很强），未输入时整条压暗
      p.pms-hint "8 位以上，建议混合大小写、数字与符号"
      {tooShort} p.pms-hint（--pms-danger）

    .pms-field
      label "确认主密码"
      .pms-input-group  >  input.pms-input[placeholder="再次输入主密码"]  +  眼睛 .pms-icon-btn
      ← **必须与上面完全同构**（含眼睛），否则两个框长得不一样又会让人困惑
      {mismatch} p.pms-hint（--pms-danger）

    .pms-wizard__ack      /* 浅底圆角块，包住 checkbox 行，视觉上独立成区 */
      /* v2.8（D-64）：**必须单行放下**（375px 手机实测原排版折两行）。
         文案精炼为「我已阅读并同意」（15 字）+ 整行字号收敛：≤767px 时 0.8rem / gap 0.2rem /
         padding 0.6rem 0.7rem / checkbox 16px。flex-wrap 保留作兜底（极端窄屏仍可折行不溢出）。 */
      label.pms-check  "我已阅读并同意"      /* 只包 checkbox + create.acknowledge_prefix */
      button.pms-link  "免责声明"            /* ← label 的**兄弟节点**，点它只开弹窗 */
      span.wz-ack-mid  "与"                  /* create.acknowledge_middle */
      button.pms-link  "用户协议"            /* ← 同上 */

    button.pms-btn.is-primary.is-block.is-lg  "创建并解锁"
    button.pms-btn.is-ghost.is-block  "返回"
```

> `MIN_MASTER_PASSWORD_LEN` 的硬拦截、`acknowledged` 门禁、`canSubmit` 逻辑**一律不许改**，只动样式与结构。
> 新增 i18n key：`lock.password_label`、`create.password_label`、`create.confirm_placeholder`、`create.hint`。
> **v2.7（D-63）**：`create.acknowledge` 一条整串拆成 `acknowledge_prefix` / `disclaimer_link` / `acknowledge_middle` / `terms_link` 四键（旧键已删）。**两个链接严禁写进 `<label>` 内部**——label 的隐式关联会让点击冒泡成 toggle，用户点「用户协议」顺手把勾选取消掉。详见 §5.5。

### 5.3 主界面外壳 `MainLayout.svelte` / `FolderSidebar.svelte`

- 侧栏 240px，底色 `--pms-bg-2`，右侧 1px `--pms-border`。
- 品牌区：小号 logo 方块 + "PasswordMS"（1rem / 600）。
- 主导航项：40px 高，圆角 `--pms-r-sm`；**选中态 = `--pms-accent-soft` 底 + `--pms-accent` 文字 + 左侧 2px 青绿竖条**；悬停 = `--pms-bg-2`。
- 底部分区：导入 / 锁定，用分隔线隔开。
- **（#531，v2.16）侧栏拖拽与钉住**（完整语义见 §5.4.2）：
  - 「全部条目」行 `data-drop-id="__all__"`：**不可拖**、固定第一，但是条目行的**跨分组投放目标**（拖条目到它 = 移出分组，`move_item_to_folder(null)`）。
  - 分组行：可拖拽重排（D-84，v2.17：未钉分组之间拖动 = 一并收编进钉住块，与条目同语义）；既是分组行的投放目标（分组钉住排序），也是条目行的投放目标（拖条目进分组 = `move_item_to_folder`）。
  - **（D-85，v2.18）点钉 = 直接取消钉住**：钉住图标是可点 `button`（`side-pin`，行按钮的**兄弟节点**、与 `.side-del` 同位型 26px——嵌套 button 无效 HTML；兄弟节点天然不触发行点击/拖拽/双击改名），点击 `setFolderPin(false)`，hover 变亮；title/aria 用 `menu.unpin`。条目侧同款（`ItemList.svelte` 的 `list-pin`，`li` 相对定位 + 行 `has-pin` 右内边距让位收藏星）。
  - **（D-85，v2.18）分组重命名**：右键/长按菜单新增「重命名」（`menu.rename`）→ `Modal`（`folder.rename_title`）+ `pms-input` 预填当前组名 + 保存按钮（`folder.rename_confirm`）；**空名/纯空白前端先挡**（不发 IPC）；提交走 `renameFolder()` = `api.folders.update(id, name, 现有icon, 现有color)` + `vault.load()`，失败按现有 `toAppError` toast 惯例；**icon/color 必须原样回传**（`update_folder` 整字段覆盖，None=清除；`vault.updateFolder` 传 null/null 不能用）；Esc/遮罩/取消不改动。**双击改名保留**，且与菜单改名共用同一条 `renameFolder()` 路径（守门：`d85-ui-guard.test.ts` 5 例，含「不得调 `vault.updateFolder(`」负向断言）。
  - 分组行右键 / 触屏长按弹上下文菜单：钉住 / 取消钉住。
  - 投放位置指示：行上缘 / 下缘 2px `--pms-accent` 指示线（`drop-above` / `drop-below` 类）。
  - 拖拽进行中渲染浮动 drag-chip（跟随指针，`pointer-events: none`，否则挡住 `elementFromPoint` 探测）。
- 顶部工具条（`.topbar`，`background: var(--pms-surface)`，`min-height: 56px`）：
  - **左**：搜索框（`.pms-input`，带 search 图标）+ "新建"主按钮。
  - **右**（`.topbar-right`，按此顺序）：**「生成密码」ghost 小按钮（骰子图标，D-30/D-33 客户反馈新增）** → 主题切换 `ThemeToggle` → 语言切换 → 导入 → 锁定。
  - 判据：**顶栏右区必须能一眼看到"生成密码"**。它不带 `onuse`，只生成 + 复制，绝不写回任何条目。

### 5.4 其余面板（同一套语言，逐条过）

| 文件 | 要点 |
|---|---|
| `ItemList.svelte` | 行高 56px；标题 600、副行 `.pms-meta`；悬停 `--pms-bg-2`；选中左侧 2px 青绿竖条；空态 = 居中图标 + 文案。**列表头两入口**：「新建登录」（主按钮）+「新建笔记」（ghost）。**（v2.5 D-60 回退 v2.4 的第三按钮）**：附件入口移入详情页附件区（附件是父条目附属内容，不再有独立附件条目）。**（#531，v2.16）行支持拖拽排序、钉住标记与上下文菜单**（钉住的行带 pin 图标）；桌面鼠标按住 6px 即拖、触屏长按 220ms 武装；右键 / 长按弹菜单（钉住 / 取消钉住 / 移动到分组）；完整语义见 §5.4.2。**（D-85，v2.18）钉住图标可点 = 直接取消钉住**（行按钮的兄弟节点，不嵌套 button；`li.has-pin` 相对定位 + 行右内边距 2.3rem 让位）。**（D-101，v2.27）搜索框一键清空**：词非空时 input 尾部渲染 22px 圆形 ❌ 按钮（既有 `close` 图标，`aria-label`/`title` 双通道），hover 红 icon + `--pms-danger-soft` 淡底；空态不渲染不占位。**点击必须先取消挂着的 220ms 防抖**（否则旧词随后 `setQuery` 写回），再 `query=''` + `setQuery('')`；不推进 `queryEpoch`（epoch 只属 D-81 外部重置路径）。守门：`d101-search-clear.test.ts` |
| `ItemDetail.svelte` | 字段用"标签 + 值 + 行尾复制按钮"三段式；密码值用 `--pms-mono`；复制按钮是 `.pms-icon-btn`。**D-60：登录/笔记条目详情底部渲染附件区**（`<AttachmentView {item} />`，仅 `login`/`secure_note` 两类父条目；遗留独立附件条目经解锁迁移后不可达）。**（D-88，v2.21）工具条第 4 个 icon 按钮「转为安全笔记」**（`item.convert_note`，file 图标，仅登录项渲染、位于编辑与删除之间）：二次确认（`item.convert_note_title/body`，明确「原字段并入正文尾部、不能自动撤销」）→ **一次 `vault.updateItem` 整只替换 kind**（后端 `repo.update_item` 允许 `item.kind = draft.kind`，item_id 不变 → 附件/收藏/分组/同步历史天然延续）；**A1 映射**：notes → 正文，url/username/password/totp/自定义字段逐行拼进正文尾部（`item.convert_fields_header` 分隔），一样不丢；成功 toast `item.convert_done`。守门：`d88-d90-ui-guard.test.ts`。**（D-97，v2.24）动态口令行错误态**：`totpSecret` 非空才渲染本行；取码失败 → `totpInvalid` 置位（toast 只弹一次）→ 行内渲染 `err.totp_invalid_detail` 红字、**停显倒计时与验证码**、停止取码循环（`if (cancelled || totpInvalid) return`）；切换条目复位。错误必须是可见的一行字——不渲染 = 把失败伪装成「本来就没有」 |
| `ItemEditor.svelte` | 全部换成 `.pms-field` / `.pms-input-group`；自定义字段区用 .pms-card 内嵌浅底块；**底部操作条 = flex 固定底栏（v2.22 D-93 起，不再是 sticky）**：字段区包进 `.editor-scroll`（`flex:1; min-height:0; overflow:auto`，padding 归滚动层），`.editor-actions` 移出滚动流（`flex-shrink:0` + border-top + 不透明背景）——sticky 的吸附范围被包含块限制，最低只能贴到内容盒底，其下 padding 空带露出、滚过的字段（分组下拉）从带里透出；内容不足一屏时工具条还停在内容末尾与容器底之间留白。**（D-81，v2.15）新建时分组预填当前选中分组**：`item?.folder_id ?? vault.selectedFolderId` —— 原来恒为 `null`，条目存进根目录，选中分组时保存即「消失」；编辑已有条目路径不变。**（D-89，v2.21）登录表单补「备注」textarea**（`#ed-notes`，绑定**早已存在**的 `notes` 状态——它一直在 save 载荷里，只是表单从未有输入控件，导入的备注「详情可见、编辑器消失、改不了」）；置于 TOTP 之后、自定义字段之前。**（D-92，v2.22）编辑表单桌面端撑满右栏**：`.pane` 桌面端 `display:contents`，`form.editor` 直接是 `.body`（flex row）的 item——旧版只在移动端媒体查询给 `flex:1`，桌面宽度按内容收缩成窄列（笔记与登录共用同一表单，同病）；现 `flex:1; min-width:0; min-height:0` 桌面/移动统一。守门：`d92-editor-layout.test.ts`。**（D-97，v2.24）TOTP 字段入库前真校验**：占位符「BASE32 或 otpauth://」；保存时先 `normalizeTotpInput`（otpauth:// 链接自动抽 secret），再 `totp_now` 试算，`ERR_VALIDATION` → 行内红字 `err.totp_invalid`（点名合法形态 A-Z / 2-7）+ `aria-invalid` + 聚焦字段 + **阻止保存**（环境类错误放行）；草稿取校验后的值。守门：`d97-totp-guard.test.ts` |
| `AttachmentView.svelte` | **D-60 改造为父条目附件区**（不再是独立附件条目的整页详情）：区头 = `paperclip` 图标 + 区标题（`attach.section_title`）+「添加附件」ghost 按钮（`attach.add`，常驻可点——空附件数组时行列表隐藏但入口保留）；附件行 = `--pms-bg-2` 浅底圆角卡（图标 + 文件名 600 + `MIME · 大小` meta 行 + 行尾两个 `.pms-icon-btn` 导出/移除）。**待同步态（D-53 语义保留）**：`attachment_blob_ready(attachment_id) = false` 时行内展示 `attach.pending_sync`（`--pms-warning` 色）并禁用导出按钮（强导会报 `ERR_BLOB_MISSING`）。导出保留明文风险二次确认（`attach.export_confirm_*`）；**导出的选目标与写盘走 `runSaveToDestination`（D-71/D-72）——取消安静返回、失败才弹红**，Android 的 `content://` 由后端经 provider fd 写入（详见 §5.8）；移除走二次确认（`attach.remove_confirm_*`，确认体带文件名插值）→ `remove_attachment` → blob 交孤儿 GC。添加/移除成功后 `vault.load()` 刷新（父条目 rev+1） |
| `ImportWizard.svelte` | 三步走：①「选择文件」+ 路径回显 ②格式单选（`json` / `csv`）③「解析预览」。**格式选择器下方必须有格式说明，不能让用户点完解析才知道文件不合法（D-72）**：`.pms-meta` 一行写支持范围（`import.supported_hint`）、`.pms-hint` 一行写细则（`import.template_hint`：CSV 列清单与 `type` 取值），两行都**常显**、不随格式切换隐藏。下一行是 `.pms-btn.is-ghost` 的「下载 CSV 模板」按钮（`download` 图标 + `import.download_template`）→ 系统保存对话框 → `save_import_template` 写盘 → success toast `import.template_saved`。**取消/失败的判定见 §5.8.2**（取消必须安静，失败必须红）。CSV 解析后展示映射表：已知列用 `.pms-badge.is-accent` 芯片、扩展列用 `.pms-badge-muted`。**（D-86，v2.19）Modal 归属本组件 + 确认导入常驻 footer**：旧版确认按钮沉在弹窗内容最底部、被 85vh 滚动区裁掉 = 主人「找不到确认按钮、导入走不完」（P0）。改为 ImportWizard 自持 `<Modal open onclose>`（Settings 只传 `open={importOpen}` + `onclose`），「确认导入」（`import.apply`，`is-primary`、`disabled={busy}`）放 **footer snippet** 且**按 preview 状态条件传入**——`footer={preview !== null ? applyFooter : undefined}`，未预览时整个 footer 不渲染（保持「先预览后导入」流程心智，不放 disabled 按钮）。**选完文件自动预览**：`choose()` 在取消早退之后 `await doPreview()`（D-73 与本次 P0 都卡在「还要手动点预览」）；格式手动变更只清 preview（`onchange`，旧 token 跨格式不可复用）不自动预览，「预览」按钮保留。组件常驻挂载后每次打开**显式重置**向导状态（原内容随 Modal 卸载天然清空，归属变更后必须补）；导入成功 `onclose()` 随 footer 一起关弹窗。**（D-87，v2.20）编码提示常驻**：`.pms-meta` 一行 `import.encoding_hint`（Excel/WPS 编辑后建议另存「CSV UTF-8」；GBK/UTF-16 自动识别转换），置于细则行之后、模板按钮之前——后端已容错，此行防止用户另存 ANSI 后误以为应用坏了。守门：`import-wizard-ui.test.ts`（5 例） |
| `Settings.svelte` | 分组标题 1rem/600 + 分组卡；每行 label 左、控件右；危险操作（改主密码、导出）用 `.pms-alert` 提示。**「导出保险库」卡片含当前主密码输入框**（D-51：后端导出用它做 `unlock_check`，为空时前端不发 IPC、直接提示 `settings.export_password_required`）。**导出的是整库的加密副本而非明文（D-54）**，且**文件的修改时间 = 库数据的最后写入时间**（`fs::copy` 保留 LastWriteTime）；备份可在锁屏页用「从备份恢复」（D-55）导入。**自动锁定档位真持久化（D-61 A 案）**：`auto_lock_minutes` 经 `get_auto_lock`/`set_auto_lock` 读写库明文头部（初始化读 IPC，换档即写 + success toast `settings.auto_lock_updated`，失败 error toast 并回滚 select 显示值）；执行层为全局闲置计时——`pointerdown`/`keydown`（passive）重置闲置起点，闲置达档位即走既有 `lockNow()`（reset 三个 store + 切锁屏路由）；Android 后台冻结计时器由 `visibilitychange` 补判（回前台超档立即锁，未超档后台时间计入闲置重排剩余）；无「从不」档；纯逻辑层 `src/lib/auto-lock.ts` 依赖注入可测（假时钟 8 例）。**「关于」分组（D-63 v2.7）**：末尾追加独立卡片（`settings.group_about`），四行 = 产品名 + 版本 / 作者 / 许可证 / 三按钮（项目主页 + 免责声明 + 用户协议，均为 `is-ghost is-sm`）；版本经 `getVersion()` **运行时读取，禁硬编码**，读取失败显示 `—`。**旁路数据失败隔离（D-73 v2.12）**：三块旁路数据（库文件信息 / 自动锁定档位 / 版本号）一律经 `src/lib/settings-page.ts::loadSettingsPageSide` **逐块独立失败隔离**（任一失败不影响其余两项；失败态显式建模，不再被 `.catch(() => null)` 吞成空白）；`draft` 深拷**必须**用 `$state.snapshot()`，**禁止 `structuredClone`**（对 `$state` 代理必抛 `DataCloneError`，且抛在 `$effect` 首行会让其后逻辑全部不执行；全仓由 `src/lib/state-clone-guard.test.ts` 守门），也**不得**用浅拷贝 `{ ...value }`（`generator` / `health` 两层仍是代理，`bind:value` 会写穿 store）；「保险库文件」卡片**有说明行** `settings.vault_file_hint`，读不到时显示 `settings.vault_file_failed` 而**不是**空白卡片。**同步组整块删除（D-133 v1.4.16 → D-136 v1.4.18）**：自动同步整条链路已回退删除（调度器 `src/lib/auto-sync.ts`、`syncQuiet()`、`autoBusy`/`autoLast`、Rust 侧 `auto_sync`/`sync_on_start` 字段、四语言 14 键一并移除）；v1.4.16 当时保留的那句 `settings.sync_manual_only`「同步只在你点『立即同步』时发生」在 v1.4.18 也删了——整张卡片只剩一句说明、没有任何可操作控件，主人判定「放着已经没有意义了」。**删功能就要删到底**：留一个没人读的勾选框（D-129）与留一句没人需要的话是同一类残留，界面不该替不存在的功能占位。详见 `docs/02` §3.24.2 与 §3.26.1 |
| `PasswordGenerator.svelte` / `PasswordGeneratorModal.svelte` | 结果用 `--pms-mono` 大字 + `.pms-input-group` 承载复制/刷新按钮；选项区两列网格。**一律以弹窗形态出现**（`PasswordGeneratorModal` 内 Modal 自带 `{#if open}` 包裹 → 关闭即卸载，不残留请求/toast）。位数用**数字输入框**（输入中不钳制，失焦/回车才 clamp 到 8–64）；四类字符复选；**一类都不选时生成按钮 `disabled` 并给出提示**；结果下方带 `StrengthMeter`。**生成器参数（位数 / 四类字符 / 排除易混 / 自选符号集）变更后防抖 300ms 静默持久化**（D-52：走 `SettingsStore.saveQuiet` 不弹 toast，用显式变更点触发而非 `$effect` → 初始化不会把未变更默认值写回）；初始值优先级 `initial`（调用方显式传入）> 设置里持久化的偏好 > 默认值，`symbol_set` 空时回退 `+-_.,:` |
| `common/ThemeToggle.svelte` | 三态循环（系统 → 浅色 → 暗色），图标用 `sun` / `moon`，并带 `title`。切换时**同时**更新 `document.documentElement` 的 `data-theme` **和**原生窗口标题栏（见 §4 D-32）。挂载点：解锁页右上角、主界面顶栏右区。 |
| `HealthCheck.svelte` | 健康分做大字环形/大数字 + 4 个统计卡（弱口令/重复/超期/总数），弱项用 `.pms-badge.is-danger`。**（D-99，v2.26）重复密码按组渲染**：每组一个小框（`health-group`，边框圆角）+ `health.reused_group`「第 {n} 组」标签 + 组内 chip；标题映射用体检时并行拉取的**全量**条目（`titleMap`），不得用 `vault.items`（筛选后列表，视图外条目退化为裸 UUID） |
| `Trash.svelte` | 与 ItemList 同构；到期时间用 `.pms-badge.is-warning` |
| `sync/*.svelte` | 4 个 tab 统一；配对二维码容器加 `.pms-card` 与留白；设备行 = 图标 + 名称（**可重命名，行内编辑，D-66**）+ **指纹**（= `DeviceDto.fingerprint`，16 位小写 hex；**不是** `device_id`，D-67）+ **配对时间** + 上次同步 + 铅笔改名 `.pms-icon-btn` + 解绑 ghost 按钮。**初始标签按配对状态（D-58b）**：主菜单进入「同步」时，若用户从未手动点过任何 tab，则已有配对设备（`sync.devices.length > 0`）优先显示「状态」，无配对设备优先显示「配对」；用户一旦手动点过任何 tab 即永久尊重其选择（`syncTabTouched`），不再自动调整；不做持久化。**「立即同步」忙碌态按设备隔离（D-66）**：占用态是 `sync.syncingDeviceId`（单个设备 id，不是 store 级布尔）——被点的那台显示 `<Spinner>` + `sync.syncing`，其余台仅 `disabled` **不转圈**，期间**全部**不可点（禁止并发重同步）；判定收敛在纯函数 `syncButtonState()`（`src/lib/device-label.ts`，5 例单测守门）。设备行内改名的硬约束见 §5.6，指纹取值规则见 §5.6.3。**配对两屏显示会话码（D-68 立项 / D-69 修正口径）**：电脑屏在二维码/配对文本下方显示 `PairingDto.session_code`（本次配对核对码）+ `sync.session_code_hint`，手机屏在加入表单下方显示 `sync.lastPairSessionCode`（电脑的会话码）+ 对端设备名 + 同一句提示；判定走纯函数 `hasSessionCode()`，无值则**整块不渲染**（不显示空标签）。**会话码每次配对都变，不是设备指纹**；方向硬约束与样式约束见 §5.7。**本机网络与记录地址（D-134 v1.4.16）**：「状态」页设备列表下方常驻一行**本机网络**——本机全部 IPv4（多网卡用 ` / ` 分隔）+ `sync.listen_port` 插值端口；`listen_port === null` 显示「未在监听」（**不与「端口 0」混同**）；UDP 发现应答不可用时补一行 `sync.discovery_off`（换网后本机不会应答对端的自动查找）。设备行名称下方显示**配对记录地址** `peer_ip:peer_port`（D-134 前这两个值只存在于 `PairedDevice` 与日志里），无地址显示 `sync.addr_unknown`「未记录地址」；列表下方常驻 `sync.manual_sync_hint` 行动指引：先解锁对端并保持前台、两端地址应同网段、地址长期对不上就重新扫码配对 |
| `common/Modal.svelte` / `ConfirmDialog.svelte` | 遮罩 `rgba(0,0,0,.55)` + 轻微模糊；卡片 `--pms-r-lg` + `--pms-shadow`；确认按钮危险态用 `is-danger` |
| `common/Toast.svelte` | 右下角；`--pms-r`；左侧 3px 状态色竖条。**时长自适应（D-58a）**：success 3000ms；info 5000ms；error 按当前语言渲染后文案长度自适应 `min(12000, max(6000, 字数 × 150))`（6s 起步、每字 150ms、12s 封顶）——长错误文案必须给足阅读时间。关闭按钮不变 |
| `common/StrengthMeter.svelte` | 4 段；弱=红 / 一般=橙 / 强=青绿 / 很强=青绿加粗；带文字标签。**空态（未输入）不要"压暗到看不见"，也不要让空 label 占位**：轨道用中性可见色 `--pms-track`，并 `.meter[data-score='0'] .label { display:none }` 让 4 段占满整行。<br>（修正 v1.1：原写法实测暗色下条带与卡片 RGB 差仅 24，肉眼不可见，且右侧凭空多 47px 留白。）<br>**（D-100，v2.25）评分 = 信息熵**：`scoreOf` 抽到 `lib/strength.ts`（`bits = len × log2(池)`，池 26/26/10/33；阈值 40/60/80）——旧「类数+长度加成」公式 4 类全开恒封顶，生成器拖长度质量不变（主人实测）。熵假设均匀随机，对人类口令会高估，仅提示不强制（U6）。守门：`d100-strength.test.ts` |
| `common/Spinner.svelte` | 用 `currentColor`，随按钮文字色走 |

#### 5.4.1 列表过滤器与保存可见性（D-81，v2.15）

> 症状：选中某分组 → 新建登录/笔记 → 保存 → **编辑器关闭、列表没有、详情区空白**，条目「消失」。
> 实际没丢——存进了根目录，是**两层叠加**：编辑器不预填分组（层①）+ 过滤视图吞掉刚存条目（层②）。

**硬保证（store 层，`vault.svelte.ts`）**：**保存成功的条目必须立刻可见且选中**。

- `createItem` / `updateItem` 成功后先用保存前的过滤器 `load()` 一次；若条目**不在**返回列表里
  （分组 / query / favoriteOnly 任一藏了它），按纯函数 `src/lib/save-visibility.ts::revealFilterAfterSave`
  给出的回落过滤器重置并**再拉一次**，然后置 `selectedItemId` 为刚存条目。
- 回落**只清藏了它的那几位**（组不匹配清组、query 不匹配清 query、收藏不匹配清收藏），
  其余过滤位保留 —— 用户不该因为一次保存丢掉无关的过滤状态。
- 三个过滤位按字段判断全都匹配、条目却不在列表里（状态不一致 / 陈旧）→ **保守回落全部条目**。
- 搜索匹配语义与后端 `Repository::list_items`（`item_matches`）**逐字对齐**：needle =
  `query.trim().toLowerCase()`，匹配 title / login.username / login.url，子串包含、大小写不敏感；
  **后端语义一变，`matchesSavedItemQuery` 必须跟着变**，否则判定会说「可见」而列表里没有。
- **搜索框显示 = 实际过滤**（验收项）：回落会清空 store 的 `query`，`ItemList` 的搜索框是
  本地 state + 220ms 防抖，靠 `vault.queryEpoch`（外部重置时 +1；用户打字走 `setQuery` 不加）
  区分「自己的防抖延迟」与「外部重置」——前者不动输入框（否则每个按键被清掉），
  后者**取消挂着的防抖并同步显示**，防止迟到的 `setQuery` 把刚清掉的过滤原样写回。
- 判据见 `src/lib/save-visibility.test.ts`（9 例：五种藏匿情形 + 三个边界）与
  `src/lib/stores/vault.test.ts`（7 例：回落 / 原样 / 只清一位 / epoch 信号）。

#### 5.4.2 拖拽排序与频度置顶（#531，v2.16；D-84 修订，v2.17）

> 客户拍板的排序模型：**钉住块 → 未钉按频度**（D-213（1.6.12）起未钉区改为「最近用过优先」，见下条与 §6.84）。收藏不再置顶（旧「收藏第一」语义作废）。
> **D-84 修订（v2.17，真机走查反馈）**：**未钉区也可手动排序**——拖 A 到 B 上把 B 一并收编进钉住块（原「未钉拖未钉 = 无动作」是交互死锁：主人库一个钉住的都没有，未钉之间永远拖不动）。

**排序语义（后端裁决序，前端不自行排序）**：

- 列表序 = 钉住条目块（按 `pin_order` 升序）+ 未钉条目块（**D-213 起**：`last_used_at` DESC → `use_count` DESC → `updated_at` DESC，即「最近用过优先」；#531 原序为 `use_count` 在前，见 §6.84）。从未被拖过的条目继续自动排（钉住块之后），不变。
- **使用记录由复制与自动输入累积**：详情页复制密码 / 用户名 / TOTP 成功、浮层自动输入成功（D-206 起）都会调 `record_item_usage`（`ItemDetail.svelte` 的 `copyText` 成功路径与 `AutotypePicker.svelte` 的 `fill` 成功路径），后端 `use_count + 1` 并刷新 `last_used_at`。看条目不算用。
- **（D-84）拖 A 到 B 上 = B 与 A 一并收编进钉住块**，A 按插入方向排在 B 前/后（before → [...钉住块, A, B]；after → [...钉住块, B, A]）——视觉与拖放位置一致（两者相邻），顺序持久。覆盖四种组合：都未钉 / A 已钉 B 未钉（B 收编）/ A 未钉 B 已钉（既有行为）/ 都已钉（纯重排，不变）。分组侧完全同理。
- **（D-84）拖到空白处/非行目标（targetId=null）**：已钉 A = 挪到钉住块末尾；未钉 A = 无动作。拖回原位 / 拖到自己 = 零 IPC；目标已在钉住集合不重复收编。结算纯函数 `dnd.ts::pinnedOrderAfterDrop`（23 例单测，其中 D-84 收编语义 6 例）。
- **（D-84）松手结算三连（全部 await 串行）**：新收编目标先 `set_*_pin(true)` → 被拖者按需 `set_*_pin(true)` → `reorder_pinned_*(新序)`。串行保证 reorder 时后端 pinned 集合已含两者（后端整体校验「id 必须已钉住」，否则 `ERR_VALIDATION`）；order 数组原样下发（已含新收编目标），无需预过滤。后端模型 / IPC 契约零改动。
- 钉住的条目带 pin 图标标记；分组侧栏同理（分组 `use_count` 为组内聚合值）。
- **「全部条目」固定第一、不可拖**，仅作为条目的跨分组投放目标（§5.3）。
- 后端字段未落地时组件以 `pinned === true` 守卫读 DTO 新字段（防旧帧 `undefined` 误发命令）。

**拖拽基建（自写 pointer 事件，零第三方库）**：

- 为什么不用 HTML5 DnD：Android WebView 上 `dragstart` / `drop` 不可靠且样式不可控 → 全自写。
- `src/lib/dnd.ts` 纯逻辑（可 node 单测）：`DRAG_START_THRESHOLD_PX = 6`、`LONG_PRESS_MS = 220`、`exceededDragThreshold` / `isLongPress` / `insertBefore` / `computeDropTarget` / `autoScrollDelta` / `pinnedOrderAfterDrop`（23 例单测，含 D-84 收编语义）。
- `src/lib/dnd.svelte.ts` 状态与控制器（`$state` 只能在 `.svelte.ts`）：`drag` 单例 store（active / kind / draggedId / label / x / y / overKind / overId / overBefore）+ `beginRowDrag(kind, id, event, callbacks)` 控制器 + `finishDrag` 结算路径（D-83：**先 onDrop 后 end()**，时序由 `dnd-settle.test.ts` 3 例钉死）。
- **桌面**：鼠标按下、位移超 6px 即进入拖拽。**触屏**：按下后长按 220ms 武装；武装前位移超 6px = 取消（当作滚动）；武装后位移超 6px = 开始拖。
- 拖拽激活后挂 non-passive `touchmove` 并 `preventDefault` **压住页面滚动**；列表容器边缘 48px 内由 `autoScrollDelta` 驱动 rAF 自动滚动，底部预留区参数计入移动端底部导航 56px（§6.12）。
- **跨组件投放解耦**：发起组件在 `pointermove` 里用 `elementFromPoint` + `closest('[data-drop-id]')` 探测目标（浮动 chip 必须 `pointer-events: none`），目标组件不重复挂监听、不互相 import；结算回调由发起方持有——条目拖放的结算在 `ItemList.handleItemDrop`（含进分组 / 移出分组 / 钉住序），分组拖放的结算在 `FolderSidebar.handleFolderDrop`。
- 拖后抑制 click：拖拽结束的同一指针序列里抑制行点击（`clickSuppressed`），避免松手误开详情。

**上下文菜单**：

- 行右键（桌面）/ 触屏长按（`isLongPress`，220ms 未超位移，长按后震感由系统处理）弹 `ContextMenu.svelte`。
- 条目菜单：钉住 / 取消钉住 / 移动到分组（后者打开 `Modal` 移动分组弹层，含「未分组」项）。
- 分组菜单（`FolderSidebar`）：钉住 / 取消钉住。
- 菜单打开后拖拽状态必须先结束；长按菜单的落点用拖拽控制器记录的 lastX/lastY（长按场景浏览器不派发后续坐标事件）。

**守门**：`dnd.test.ts`（23 例，含 D-84 收编语义）、`dnd-settle.test.ts`（3 例，D-83 结算时序）、`vault.test.ts` 扩到 13 例（6 命令透传 + 失败不抛不 reload）、`ipc-contract.test.ts` 六命令双侧在册锚点（`rename_all` 计数 53 → 59，后端 `ordering_cmd.rs` 已落地）、`usage-tracking.test.ts`（5 例，复制成功路径埋点源码断言：ItemDetail 三出口 + SecureNoteView 正文第四出口）。

### 5.5 「关于」分组与法律条款弹窗（D-63，v2.7）

> 需求来源（客户原话）：「我已知晓并同意免责申明和用户协议，免责申明和用户协议应该可以点击进去，并有实质内容。」「请添加关于内容，否则不知道软件的版本是多少，作者是谁。」
> 两个文件：`src/components/LegalDialog.svelte`（弹窗）、`src/lib/legal-content.ts`（正文数据源）。正文**不进 i18n**——它是长文，混进 key 表会污染键位校验与翻译流程。

#### 5.5.1 勾选行：链接与 checkbox 必须互为兄弟节点（硬约束）

```
.wz-ack                     /* display:flex; flex-wrap:wrap; align-items:center; gap:.25rem */
  label.pms-check           /* ← 只包 input[type=checkbox] + create.acknowledge_prefix */
    input[type=checkbox]
    span                    /* 「我已阅读并同意」 */
  button.pms-link           /* 「免责声明」 create.disclaimer_link  ← 兄弟节点 */
  span.wz-ack-mid           /* 「与」      create.acknowledge_middle */
  button.pms-link           /* 「用户协议」 create.terms_link      ← 兄弟节点 */
```

**为什么不能把 `<button>` 塞进 `<label>`**：`<label>` 对内部任意可点元素的点击都会**隐式转发**给关联控件（HTML 规范行为，不是 bug）。链接一旦进了 label，点击就会冒泡成「勾选/取消勾选」——用户在同意页点「用户协议」，弹窗打开的同时勾选被取消，关掉弹窗才发现按钮变灰。绕过方式只有 `preventDefault() + stopPropagation()` 这种「靠人记得写」的写法；**拆成兄弟节点是从结构上消灭这个 bug**，任何后续改动都复现不出来。

- 尺寸：`.pms-link` 与 `.pms-check` 同为 `0.86rem`，视觉上是一条完整句子；`text-underline-offset: 2px` 防止下划线贴中文字脚。
- 触控：行内 `padding: 0`，靠 `.wz-ack` 的 `gap:.25rem` 与 `.pms-check` 的 `gap:.55rem` 留白；移动端 `<768px` 由 `flex-wrap` 自然折行，**不要**给 `.pms-link` 加 `min-height:44px`（会把一行句子撑成大块，视觉上不再是「一句话」）。
- 门禁不变：`acknowledged`、`canSubmit`、`MIN_MASTER_PASSWORD_LEN` 一个字都不动；链接回调 `openLegal(kind)` **只写弹窗状态**（`legalOpen` / `legalKind`），**从不写 `acknowledged`**。

#### 5.5.2 法律条款弹窗 `LegalDialog.svelte`

| 项 | 规范 |
|---|---|
| 承载 | 复用 `common/Modal.svelte`（遮罩 `rgba(0,0,0,.55)` + 模糊，卡片 `--pms-r-lg` + `--pms-shadow`，宽度 `min(560px,100%)`） |
| props | `open`（`$bindable(false)`，父组件 `bind:open`）+ `kind: 'disclaimer' \| 'terms'`。**不传 open 时默认 false**，避免误挂载 |
| 标题 | `modal titleKey` = `legal.disclaimer_title` / `legal.terms_title`；同时作为 `aria-label` |
| 语言 | `$derived`：`ui.locale === 'zh-CN' ? 'zh' : ui.locale === 'en-US' ? 'en' : ui.locale`（zh-TW→zh-TW、th→th 直通），**跟随 UI 语言即时切换**（不缓存、不落盘） |
| 滚动区 | `.legal { max-height: min(60vh, 420px); overflow-y: auto; padding-right: .4rem }` —— `padding-right` 是给滚动条留槽位，避免长短文档切换时正文横向抖动 |
| 排版 | `legal.updated` meta 行（`.pms-meta`）置顶 → 每节 `h4`（0.9rem / 600 / `--pms-fg`，编号 `N.` 由渲染时拼）→ 每段 `p`（0.85rem / line-height 1.65 / `--pms-muted`）。节间距 `h4 { margin: 1rem 0 .35rem }`，首节 `margin-top: .5rem` |
| 底部 | `{#snippet footer()}` 单个 `pms-btn.is-primary`「我知道了」（`legal.understood`）→ `open = false`；右上角 × 与点遮罩同样关闭 |
| 正文数据 | `src/lib/legal-content.ts`：免责 6 条 / 用户协议 8 条，每条 1–2 段实质内容（生效日期等条目可为 1 段）；`LEGAL_UPDATED = '2026-10-20'` 八份文档（4 语言 × 2 篇）统一；导出 `getDisclaimer(lang)` / `getTerms(lang)`，`LegalLang = 'zh' \| 'zh-TW' \| 'en' \| 'th'`（D-102，四语言全真翻，A 案主人拍板 2026-10-26） |

**样式落点**：`.legal*` 三条规则写在 `LegalDialog.svelte` 的 `<style>` 内（组件私有，不污染 `global.css`）；只有 `.pms-link` 进 `global.css`（跨组件共享类，见 §3）。

#### 5.5.3 Settings「关于」分组

```
div.pms-card.set-card
  h3                              settings.group_about
  .set-row.is-info  span.set-name  "PasswordMS"   +   span.pms-meta  "版本: {appVersion ?? '—'}"
  .set-row.is-info  span.set-label 作者    +   span.pms-meta  "hengletime"
  .set-row.is-info  span.set-label 许可证  +   span.pms-meta  "MIT License"
  .set-row.is-actions  button.pms-btn.is-ghost.is-sm ×3
              ① Icon(name="external",14) + settings.about_homepage
              ② settings.about_disclaimer
              ③ settings.about_terms
```

- **行类型必须显式标注**（D-73，v2.12）：前三行是纯信息行 → `.is-info`；末行是按钮行 → `.is-actions`。
  漏标就会被窄屏的 `.set-row { flex-direction: column }` 一并堆叠（信息行左右拆散、按钮拉成满宽竖排）。详见 **§6.10**。
- **版本禁止硬编码**：`getVersion()`（`@tauri-apps/api/app`）在 `$effect` 里读一次，失败置 `null` → 模板渲染 `appVersion ?? '—'`。写死 `1.2.2` 会在下个版本立刻变成假信息。
- **项目主页**：常量 `HOMEPAGE_URL = 'https://github.com/hengletime/PasswordMS'`，点击前先过 `isSafeUrl()`（复用 `src/lib/url-safety.ts`，与条目 URL 同一套白名单），再走既有 `api.system.openUrl`。**不要**引 `@tauri-apps/plugin-opener` 新依赖——已有 IPC 够了。
- **图标**：主页按钮用 `external`（Icon 里没有 `link`，写错名会静默不渲染）。按钮尺寸 `is-ghost is-sm`，与卡片内其它行同高，不用主色，避免「关于」抢走安全设置的注意力。
- 这一组**必须排在最后**（在「保险库文件」卡之后）：关于信息是低频内容，不给它抢首屏。

### 5.6 设备行内改名与同步忙碌态隔离（D-66 / D-67，v2.9）

> 需求来源（主人真机反馈）：「设备」页两台手机都显示 `PasswordMS-3dd4390a` 这类名字，**分不清哪台是哪台**；
> 点其中一台「立即同步」，**两台同时显示正在同步**，看不出在等哪台。

#### 5.6.1 忙碌态按设备隔离（硬约束）

```
同步 store
  syncingDeviceId: string | null     ← **唯一**占用态真相（D-66 新增）
  busy: boolean                      ← 语义收窄为「**配对流程**进行中」（PairScan / PairShow 用）
```

- **禁止**用 store 级单一布尔控制 `{#each}` 里的每行按钮 —— 那正是本缺陷成因：一台在同步，
  所有行都命中 `{#if sync.busy}`，两台手机一起转圈。
- 每行状态由纯函数解算，**不在模板里写判定表达式**：
  ```ts
  // src/lib/device-label.ts
  syncButtonState(syncingDeviceId, deviceId): { syncing: boolean; disabled: boolean }
  //   全空闲                → { syncing: false, disabled: false }
  //   命中那台              → { syncing: true,  disabled: true  }
  //   未命中但整体忙碌      → { syncing: false, disabled: true  }   ← 只置灰，不转圈
  ```
- `syncNow(deviceId)`：**不再碰 `busy`**；进函数先 `if (syncingDeviceId !== null) return;` 防重入，
  然后 `syncingDeviceId = deviceId`，`finally` 置回 `null`。`reset()`（锁定）必须一并置 `null`，
  否则解锁后所有同步按钮永久置灰。
- 空字符串 `deviceId` **永不判为命中**（空 id 不是合法设备，跟着转圈等于把「查不到设备」
  伪装成「正在同步」）。

#### 5.6.2 行内改名（交互硬约束）

```
li.sync-device
  span.sync-device-icon        Icon(name="device")
  div.sync-device-meta         纵向
    {#if 编辑态}
      input.pms-input           ← 初值 = 当前名，挂载即聚焦并全选（`use:` action）
      div.sync-rename-actions   保存 is-primary is-sm + 取消 is-ghost is-sm
    {:else}
      span.sync-device-name
    {/if}
    span.sync-device-sub       指纹 fingerprint（.sync-mono，title=device_id）
    span.sync-device-sub       配对时间 paired_at
    span.sync-device-sub       上次同步 last_sync_at
  button.pms-icon-btn          pencil（非编辑态才渲染）
  button.pms-btn.is-ghost.is-sm.sync-danger   解除配对
```

| 约束 | 规则 |
|---|---|
| 编辑态唯一性 | **同时只允许一行**处于编辑态。用 `let editingId = $state<string \| null>(null)` **单一状态源**，禁止再拆一个 `isEditing` 布尔（同 D-31 的教训） |
| 键盘 | `Enter` 保存、`Esc` 取消，两者都 `preventDefault()`（防 Enter 触发表单默认提交 / Esc 冒泡） |
| 空名 | `draft.trim().length === 0` → 保存按钮 `disabled`，且 `saveEdit` 提前返回（不打 IPC） |
| 字节口径 | 数字节**必须在 `trim()` 之后**（模板的 `tooLong` 与 `saveEdit` 的守卫都用 `draft.trim()`），且与后端 `name.trim()` 同序。**两处必须调同一个 trim 方法**：不许一处 `draft.trim()`、另一处 `draft.trimEnd()`，否则「尾部空格算不算进 64 字节」在「提示」和「保存」之间会不一致 —— 提示说不超、保存却被拒（或反过来），用户会以为按钮坏了。反例：拿原始 `draft` 数，「21 个汉字 + 首尾各一空格」= 65 字节会被前端误拦，而后端 trim 后（63 字节）本来收得下 → 前端比后端严，用户会觉得「明明放得下却不让存」 |
| 超长 | 上限 **64 字节**（与 core 的 `MAX_DEVICE_NAME_BYTES` 同口径），**按 UTF-8 字节算**：22 个汉字 = 66 字节即超限。超限时同样 `disabled` + 就地 `.pms-hint`（`--pms-danger`）显示 `sync.rename_too_long`。**光靠 `maxlength` 不够**——它只数 UTF-16 码元，会放过 64 个汉字的名称，让后端回笼统的「输入无效。」。改这个数字要**四处同改**：前端常量 / core 常量 / core 测试 `rename_rejects_over_64_bytes` 的边界构造 / `sync.rename_too_long` 中英文案（其中「约 21 个汉字」= `floor(64/3)`；Emoji 4 字节/个，故文案只说汉字、不说「或 N 个字符」） |
| 提交中 | `saving` 为真时保存/取消按钮都 `disabled`，防重复提交 |
| 输入框样式 | **必须** `class="pms-input"`，**不得**在组件 `<style>` 里重写 `border` / `background` / `font-size`（只允许父级布局类） |
| 按钮文案 | 复用既有 `common.rename`（铅笔 `title` / `aria-label`、输入框 `aria-label`）、`common.save`、`common.cancel`；**不新建重复键** |
| 成功后 | 由 store 的 `loadDevices()` 刷新数据（含后端返回的新名称），组件只负责 `editingId = null` |
| 副行顺序 | 指纹 → **配对时间** → 上次同步（配对时间用 `DeviceDto.paired_at` + `formatDateTime`，为 0 时回退 `common.unknown`） |
| 指纹来源 | 必须显示 `DeviceDto.fingerprint`（16 位小写 hex），**不得**用 `device_id` 冒充；判定走纯函数 `fingerprintText()`，详见 §5.6.3 |
| 昵称语义 | **本地昵称**：只存在本机设备表，不回写对端、不进同步载荷；文案不承诺「会同步到手机」。**这不是约定而是结构保证**——`Repository::export_changes` 的类型白名单只放行 `RECORD_TYPE_ITEM` / `RECORD_TYPE_FOLDER`，`RECORD_TYPE_DEVICE` 等其余记录一律 `continue`（搜 `repository.rs` 里 `export_changes` 函数体第一个 `if`），所以设备名**在结构上不可能**进 wire。同时改名只写 `device_name` 后 `upsert_paired_device`，不调 `touch_device_sync` → `last_sync_at` / `paired_at` / 指纹 / 共享密钥均不变（core 测试 `rename_touches_only_device_name` 钉死）。**引用源码位置一律给符号名不给行号**——本条白名单从 `1259` 漂到 `1528` 只用了一天（D-66 插入 + `cargo fmt` 各贡献一段），行号的保鲜期是「天」级 |

#### 5.6.3 指纹必须是真指纹（D-67，硬约束）

**缺陷回顾**：设备行的「设备指纹」一行原先渲染的是 `device.device_id`（36 位 UUID），而 `DeviceDto.fingerprint` 字段一直存在、却**在 UI 上一处都没露过**（全仓 `sync.fingerprint` 只此一处；旧键 `sync.confirm_fingerprint` 长期零调用，已在 D-68 删除）。

这不只是显示难看 —— 是**安全提示在说谎**：

| | 真指纹 | 被冒充的 `device_id` |
|---|---|---|
| 来源 | `handshake::fingerprint_of()` = `sha256(对端公钥)` 前 8 字节 | 随机 UUID（v4） |
| 形式 | **16 位小写 hex** | 36 位带连字符 |
| 写入点 | 配对握手时写入 `PairedDevice.fingerprint`（主机侧 `server.rs` / 加入侧 `client.rs`） | 配对时生成 |
| 安全含义 | 与对端公钥绑定 → 中间人无法伪造出相同值 | **零**：与公钥无关，中间人隔开两端时用户照 UUID 比对也永远「一致」 |

硬约束：

```
{#if hasSessionCode(device.fingerprint)}
  {ui.t('sync.fingerprint')}: <span class="sync-mono" title={device.device_id}>
    {fingerprintText(device.fingerprint)}
  </span>
{/if}
```

| 约束 | 规则 |
|---|---|
| 取值 | 必须 `DeviceDto.fingerprint`，**禁止**把 `device_id` 当指纹渲染 |
| 判定位置 | 走纯函数 `hasSessionCode()`（非空判定）+ `fingerprintText()`（仅 `trim`）（`src/lib/device-label.ts`），**不在模板里写 `||` / 三元判定** |
| 空值**不渲染** | 指纹为空串 / 纯空白 / `null` / `undefined` → **该行整行不渲染**（不是回退 `device_id`、也不是留空白）。**D-69 改口径**：回退 `device_id` 等于用 UUID 冒充指纹，正是 D-67 定性过的错误。空值不是假设——`PairedDevice.fingerprint` 带 `#[serde(default)]`，老记录读出来就是空串；**D-70（v1.5.6）之前配对产生的记录全部为空**，且老版本手机端不发长期身份公钥，重配也是空。空串因此有两种成因（历史记录 / 老客户端），UI 都不渲染，也不猜 |
| `device_id` 的位置 | 只挂 `<span title={device.device_id}>`，悬停可查（排查用）；**不单独占一行**，副行已够挤且 UUID 对用户零意义 |
| 大小写 | 后端输出即小写 hex，前端**不做**大小写变换（比对的是同一个串，改了反而对不上） |
| 单测 | `device-label.test.ts` 覆盖：正常 / 前后空白 / 空串 / 纯空白 / `null` / `undefined`，且断言**任何输入都不返回 `device_id` 顶替** |

### 5.7 配对**会话码**核对（D-69，v2.9 修正 D-68）

> 缺陷背景（分两层，别混）：
>
> **第一层（D-68 立项理由）**：i18n 里曾躺着一条 `sync.confirm_fingerprint`「请核对两端显示的设备指纹是否一致。」——
> **只叫用户核对、不告诉他核对出问题怎么办**，且**全仓零调用点**。因为配对两屏都不显示指纹：
> 电脑屏（`PairShow`）只出二维码/地址/配对文本，手机屏（`PairScan`）配对成功后只弹一句「配对成功」。
> **核对动作在 UI 上无处可做**，那句文案等于一句没人能执行的嘱咐。（D-67 修的是「设备页不再说谎」，不等于「能核对」。）
>
> **第二层（D-68 首版实现是负收益，D-69 修正）**：首版让电脑屏显示 `identity.fingerprint()`
> （`sha256(长期身份公钥)`，与二维码 `QRPayload.fp` 同源），却让手机屏显示
> `fingerprint_of(&Accept.host_pub)` —— 而 `Accept.host_pub` 是**每次配对重新生成的临时 X25519 公钥**
> （`server.rs` 的 `handle_stream`）。两把不同的密钥 → **两屏必然不等**，用户按提示核对必然看到
> 「不一致」。根因是 `Accept`（`protocol.rs`）里**根本没有长期身份公钥**，手机端拿不到能与电脑屏对齐的值。
> 结论：**显示一个永远不等的值，比不显示更糟**——它会把每台设备都报成中间人。

#### 5.7.1 三个量必须分清（**混用就是缺陷本身**）

| 量 | 数据来源 | 稳定吗 | 用途 | 出现在哪 |
|---|---|---|---|---|
| **会话码** `session_code` | `sha256(host_eph 公钥)` 前 8 字节 hex（16 位小写） | **每次配对都变**（绑本次握手的临时密钥） | **本次**人工核对（中间人检测） | 电脑屏 `PairShow`、手机屏 `PairScan` |
| **设备指纹** `DeviceDto.fingerprint` | `sha256(长期身份公钥)` 前 8 字节 hex（16 位小写） | **稳定不变** | 设备列表辨识「这台是谁」 | 「同步 → 设备」页副行（§5.6.3） |
| `device_id` | 随机 UUID v4 | 稳定 | 排查用（只做 `title` 悬停） | 悬停提示，**永不作为指纹文本渲染** |

会话码**不能**当设备身份用（下次配对就变），设备指纹**不能**当核对码用（它不绑本次握手，
中继式中间人两侧看到的是同一台电脑的同一个长期指纹，比对永远「一致」→ 检测不出任何东西）。

#### 5.7.2 方向硬约束（**禁止反过来**）

| 屏幕 | 显示谁的会话码 | 数据来源 |
|---|---|---|
| 电脑 `PairShow.svelte` | **电脑自己的**（主机侧本次会话） | `PairingDto.session_code`（=`SyncServer::session_code()`） |
| 手机 `PairScan.svelte` | **电脑的**（对端本次会话） | `PairResultDto.session_code`（=`JoinerSession::session_code()`，由 `Accept.host_pub` 算出）→ 落在 `sync.lastPairSessionCode` |

**为什么两屏「必然相同」**（这是核对能成立的根据，不是巧合）：

- 电脑屏的值来自 `SyncServer::start()` 里一次生成的 `host_eph`，`session_code()` 就是 `fingerprint_of(host_eph.public_bytes())`；
- 手机收到的 `Accept.host_pub` **就是同一把 `host_eph` 的公钥**（`server.rs` 的 `handle_stream` 用 `self.host_eph` 组包）；
- 两者输入完全相同的 32 字节 → 输出必然逐字相同。**没有第二把密钥参与**，所以不存在时序差。

临时密钥**从每连接生成前移到 `start()` 一次生成**，正是为了让电脑屏在手机连上之前就能显示这个值
（否则要等握手完成才知道，用户没得比）。配对令牌用后即焚（`used`），一个 `SyncServer` 生命周期内
只允许完成一次配对，因此复用这把临时密钥不引入额外风险。

**中间人为什么能被抓出来**：中继式攻击者必须对两侧分别用自己的临时公钥，于是电脑屏算的是
`fp(真实 host_eph)`、手机屏算的是 `fp(攻击者的公钥)` → 两码不等 → 用户看到不一致即中止。
（反过来说，若两屏显示的是同一个**长期**指纹，中继两侧看到的仍是同一个值，比对必然「一致」——这就是
首版负收益的技术原因。）

前端**不做任何自动比对、也不做任何格式化**（不转大小写、不插分隔空格、不截断）：一旦美化就会让「逐字比对」失效。
折行只用 `word-break: break-all`，它改变的是**渲染换行**、不改变字符内容。

**手机不显示自己的会话码**：电脑的「设备」页已经能看到手机这台设备（§5.6.3 / D-67），
配对屏再显示一遍只会让用户不知道该拿哪个和哪个比 —— 方向一乱，核对本身就失效了。

#### 5.7.3 文案键与判定

| 位置 | 键 | 说明 |
|---|---|---|
| 电脑屏标签 | `sync.session_code` | 「本次配对核对码」/ "Pairing code (this session)" |
| 手机屏标签 | `sync.peer_session_code` | 「电脑上的核对码」/ "Code shown on the computer" |
| 手机屏对端设备名 | 直接渲染 `sync.lastPairDeviceName` | 让用户确认「是哪台」，非 i18n 键 |
| 两屏共同提示 | `sync.session_code_hint` | 含**不一致时的处置**：立即解除配对并重试 |

> 文案纪律：这两处**不得**再出现「设备指纹」字样。会话码每次配对都变，叫成指纹会诱导用户
> 把它记下来当身份凭据（那是 §5.6.3 「设备指纹」的职责，稳定不变）。

显示判定必须走纯函数，**模板里不写 `if (x)` 判定**：

```ts
// src/lib/device-label.ts
hasSessionCode(value: string | null | undefined): boolean
//   string 且 trim() 后非空 → true；null / undefined / 空串 / 纯空白 → false
```

**缺失时整块不渲染**（不是渲染一个空标签）—— 「核对码：」后面留空的危害比不显示更大：
用户会读成「码是空的，那应该没事吧」。这条同时兜住「老后端 `PairingDto` 还没带
`session_code` 字段」的过渡期：拿到 `undefined` → 静默不显示，不会崩也不会显示半个空块。

#### 5.7.4 样式与交互硬约束

| 约束 | 规则 |
|---|---|
| 类名 | 块容器 `.sync-fp`、等宽码 `.sync-mono.sync-fp-code`；标签用 `.pms-label`、说明用 `.pms-meta` / `.pms-hint` |
| 只做布局 | `.sync-fp` 仅 `display:flex; flex-direction:column; gap`；`.sync-fp-code` 仅 `font-family: var(--pms-mono)` + `word-break: break-all`。**不得**自写 `font-size` / `color` / `border` / `background` |
| 断行 | 16 位 hex 在窄屏（手机 390px）必须能整块看到，故必须 `word-break: break-all`，禁止 `text-overflow: ellipsis`（截断后无法逐字核对） |
| 提示色 | 手机屏用 `.pms-hint.is-warning`（`--pms-warning`）—— 这是**要求用户执行的安全动作**，不是普通说明；电脑屏用 `.pms-meta`（中性说明） |
| 位置 | 电脑屏：二维码 + 配对文本 + 有效期之后、取消按钮之前；手机屏：加入表单之后 |
| 生命周期 | `join()` 进门先清 `lastPairSessionCode = null` / `lastPairDeviceName = ''`（防止把「上一台电脑」的码显示成「这一台」的）；`reset()`（锁定）同样清空，不跨解锁残留 |
| 配对完成后 | 配对页的块只服务于**配对当下**的核对；事后再想认设备看「同步 → 设备」页的**设备指纹**（§5.6.3），两者不是同一个量 |

#### 5.7.5 配对面板状态机与「成功态」（D-75，v2.13）

> 缺陷来源（主人真机实测）：手机上扫完电脑的配对二维码 → 手机端弹出「请核对电脑上的会话码」，
> **而电脑屏的配对面板在这一瞬间已经关闭了**，会话码随之消失；重新生成二维码 → 又是新会话、新码。
> ⇒ §5.7 那套核对**从未真正可用**（功能写着，用不上）。

**根因不是显示 bug，是时序互斥**（写成一句话以便不再犯）：

> 「会话结束」事件把「核对会话码」这个动作的**前提**一起删掉了 —— 会话码挂在 `pairing` 对象上，
> 而事件一到就无条件清空它；偏偏手机端的核对提示**正好在事件之后才出现**。

后端在两种结局都发同一个事件（`sync_cmd.rs`）：`completed`（成功）/ `aborted`（失败/超时）。
前端旧实现只按「结束」处理、不分辨结局，于是成功也被当成「结束」清屏。

**状态机（四个态，`completed` 与 `aborted` 分叉）**

| 态 | 判据 | 面板显示 |
|---|---|---|
| 生成中 | `busy === true` | 「生成配对二维码」按钮转圈、禁用 |
| 已生成 | `pairing !== null && !pairCompleted` | 二维码 + 配对文本 + 有效期 + **会话码** + 取消按钮 |
| **配对成功（待核对）** | `pairCompleted && pairing !== null` | **无二维码**；一行「配对成功」+ 一行核对提示 + **会话码大字** + 主按钮「完成」 |
| 失败/超时 | `pairing === null && pairEnded` | `sync.pair_ended` 提示 + 「生成配对二维码」按钮 |

**硬约束**：

1. `pairing://ended` 的载荷**必须**经纯函数 `nextPairingState(payload)`（`src/lib/pairing-state.ts`）翻译成
   `{ clearPairing, completed, ended }` **三件套**，不许在 `listen` 回调里直接写 `if (payload === 'completed')`：
   - `completed` → `clearPairing: false`（**保留** `pairing`，会话码还在里面）、`completed: true`、`ended: false`；
   - 其余（`aborted` / 空串 / `null` / 未知）→ `clearPairing: true`、`completed: false`、`ended: true`。
2. **未知载荷按失败处理**（宁可让用户重新生成一次二维码，也不留一个「看起来成功了、其实没核对」的假成功态）。
3. 成功态**优先判定**（模板里排在二维码分支之前），且成功态**不渲染二维码** —— 码已经扫过了，留着会让人以为还能再扫一次。
4. 退出成功态只有两条路：用户点「完成」（`sync.endPairing()`，只清内存、**不打 IPC** —— 后端发 `completed` 之前
   已 `*state.pairing = None` 并 `break` 了 worker）／重新生成 / 取消 / 锁定，后三者都把 `pairCompleted` 复位为 `false`。
5. 会话码仍走 `hasSessionCode()` 判空后渲染（§5.7.3），成功态不得例外。

**机器守卫**：`src/lib/pairing-state.test.ts`（16 例）三层：
① 纯函数语义（成功不清屏 / 未知保守 / 三字段互斥）；② store 的 handler **必须先算状态再决定清屏**（`nextPairingState(` 的下标早于任何 `sync.pairing = null`），且不得退回字面量比较；③ `PairShow.svelte` 成功态分支存在、位于二维码分支之前、块内无 `qr_svg` / `sync-qr`（含「块长度 > 200」的前置断言，防止整块被删后负向断言恒绿）。


---

### 5.8 文件落盘：Android SAF 与「取消不是错误」（D-71 / D-72，v2.11）

> 需求来源（客户原话）：「手机端想把附件下载保存时，提示：文件读写错误。」「在设置有个导入功能，对导入内容的格式有什么要求？是否需要给用户一个模板？」

#### 5.8.1 症状与根因：两个独立缺陷，同一条流程

| 缺陷 | 症状 | 根因 |
|---|---|---|
| **D-71** | 手机导出附件 → 红字「文件读写出错。」 | 保存对话框回传的是 `content://` SAF URI，被当内核路径交给 `std::fs::write` → `EINVAL` → `ERR_IO` |
| **D-72** | ① 导入面板不说格式要求、无模板可抄 ② 保存流程「点取消弹红」「真失败静默」 | ① 能力缺口 ② 「Android 取消是 reject」这条约定被外包给每个调用点，三处各写一遍、三种错法 |

D-71 因果链（**不是权限问题、不是路径分隔符问题**）：

1. `@tauri-apps/plugin-dialog` 的 `save()` 在 Android 走 `Intent.ACTION_CREATE_DOCUMENT`，回传 `content://com.android.providers.downloads.documents/…`（`DialogPlugin.kt`：`callResult.put("file", uri.toString())`）；
2. 前端把这个字符串当路径交给后端，后端 `std::fs::write(&dest_path, …)` → **ContentProvider URI 没有内核路径** → `ERR_IO`；
3. 前端 toast `err.io`「文件读写出错。」（`src/lib/i18n/zh-CN.ts:390`）。

修复收敛在 `src-tauri/src/content_uri.rs`，经 provider 的 file descriptor 读写（`tauri-plugin-fs` 的 Android 实现 → `FsPlugin.kt::openAssetFileDescriptor`）：

| 决策 | 取值 | 理由 |
|---|---|---|
| 读模式 | `"r"` | 只读打开 |
| **写模式** | **`"wt"`** | `OpenOptions` = read=false + write=true + truncate=**true** → `android_mode()` 映射 `"wt"` |
| 为何必须 truncate | — | `ACTION_CREATE_DOCUMENT` **已经建好**目标文件；新内容比旧的短时不截断会留尾部残字节 |
| 为何不用 `"rwt"` | — | 多要一个读权限，部分 provider 直接拒 |
| 为何不带 create | — | 文件由系统创建，`"wt"` 不含 `O_CREAT` 语义 |
| capabilities | **无需改动** | Rust 侧直接调插件 API，不经 IPC 权限层 |
| 读上限 | `MAX_ATTACHMENT_BYTES` + 1 字节 | SAF 允许选中几百 MB 视频，不能先整份读进内存再让 core 拒掉（Android 上是 OOM 级尖峰）；超限即 `ERR_ATTACHMENT_TOO_LARGE` |

⚠️ `content_uri.rs` 的两个函数**不加 `cfg` 门控**：桌面侧 `Fs::open` / `FilePath` / `OpenOptions` 与 Android 同名同签名，不门控才能被 `cargo check` / clippy 在桌面目标下覆盖（**没编过等于没写过**）。只有 **Android 才会真正调用**，故各命令的 `content://` 分支都在 `cfg(target_os = "android")` 内。

#### 5.8.2 「取消不是错误」的唯一口径（硬约束）

Android 上 dialog 插件**取消时 reject**，桌面**resolve `null`**。历史实现散落三处、三种错法：

| 位置 | 错法 | 用户实际看到 |
|---|---|---|
| `src/lib/vault-export.ts` `pickDestination()` 写在 try **外** | Android 取消 = reject 逃出函数，`Settings.svelte` 那侧无 try/catch → **未捕获 rejection** | 点取消**毫无反应**（控制台一条未捕获异常） |
| `AttachmentView.exportAttachment` try 包住 save + IPC | 取消被当成失败 | **点取消弹红「内部错误」** |
| `ImportWizard.downloadTemplate` 空 `catch { return }` | 真失败也被一起吞掉 | 写盘真失败 → **静默无反应** |

**硬约束一：判定只有一处。** 一律走 `src/lib/save-dialog.ts` 的 `runSaveToDestination(deps): Promise<SaveOutcome>`，其中 `SaveOutcome = { kind: 'cancelled' } | { kind: 'saved' } | { kind: 'failed'; messageKey: string }`。三个调用点（`vault-export` / `AttachmentView` / `ImportWizard`）**全部走它**，组件里**禁止**再出现 `catch {}` 或 `dest === null` 之类的判定——留两处判断就是留两个口径。

**硬约束二：try 里只放对话框调用。** 对话框抛 = 取消（用户主动行为，不是错误）；`write` 抛 = 真实失败（必须红）。这样**不用赌**插件取消时到底走 reject 还是 resolve(null)，两条都判成取消。

**硬约束三：取消必须完全安静，失败必须红。** 取消 → 无 toast、且 `write` **一次都不得被调用**；失败 → error toast，文案取 `toAppError(err).messageKey`，**不得自定义**（保持 `err.io` 等既有码位可解释）。

**硬约束四：空串按取消处理**（`typeof dest !== 'string' || dest.length === 0`）。只判 `dest === null` 会在「插件回空串」时漏掉，`save-dialog.test.ts` 有专门一例钉住。

#### 5.8.3 导入格式说明与模板按钮（D-72）

导入面板必须在**用户选文件之前**就说清「什么能导、列名叫什么」——而不是等解析完给一堆跳过计数让用户自己猜。三件套：

| 元素 | 类名 | 文案键 | 内容 |
|---|---|---|---|
| 支持范围 | `.pms-meta` | `import.supported_hint` | 一行说清支持 Bitwarden JSON / CSV |
| 细则 | `.pms-hint` | `import.template_hint` | CSV 列清单 + `type` 取值，可照着填 |
| **编码提示（D-87，v2.20）** | `.pms-meta` | `import.encoding_hint` | Excel / WPS 编辑后建议另存「CSV UTF-8」；GBK（ANSI）/ UTF-16 自动识别转换 |
| 模板按钮 | `.pms-btn.is-ghost` | `import.download_template` | `download` 图标（15px）；成功后 toast `import.template_saved` |

- 两行说明**常显**，不随格式单选切换而隐藏（用户要判断的正是「我手上这个 json / csv 能不能导」）。
- **D-87 编码容错（后端行为，UI 只做说明）**：中文 Windows 上 Excel / WPS 编辑 CSV 另存会写成 ANSI（GBK），旧实现 `std::fs::read_to_string` 严格 UTF-8 → `InvalidData` 被误映射 `ERR_IO`「文件读写出错」，且前端表头识别走 `TextDecoder`（非 fatal、坏字节静默替换）把问题掩盖——表头照常识别、预览必失败、确认按钮（D-86 footer，preview 非 null 才渲染）随之不出现。修法：core 新增 `import::decode_source`（UTF-8 BOM 剥离 → UTF-16 LE/BE BOM → UTF-8 严格 → GBK 兜底 → 仍失败报 `ERR_IMPORT_PARSE`，文案 `err.import_parse` 同步改准确），桌面路径与 Android `content://` 字节路径统一走它；`encoding_rs` 入 §8.1 白名单。守门：`crates/passwordms-core/tests/import_encoding.rs`（8 例，含「错误码不得回落 ERR_IO」回归钉）+ `import-wizard-ui.test.ts` D-87 组。
- 模板内容固定取 `passwordms_core::import::template::CSV_TEMPLATE`，**禁止在前端拼字符串**——前端拼的模板迟早和解析器漂移。
- **模板自身导入必须 0 跳过**：表头 10 列与 `KNOWN_COLUMNS` **逐字同序**；示例行**不得溢出到 `custom_fields`**（列数 = 表头数）。两条均由 `crates/passwordms-core/tests/import_template.rs` 锁死，改模板必须同步改测试。
- 模板只做「照着填」的示范，**不做通用列映射向导**（主人本轮拍板：不做）。

#### 5.8.4 样式与交互硬约束

| 约束 | 规则 |
|---|---|
| 类名 | 说明两行用 `.pms-meta`（中性说明）/ `.pms-hint`（细则），**不新造类**；按钮复用 `.pms-btn.is-ghost` |
| 顺序 | 格式单选 → `.pms-meta`（支持范围）→ `.pms-hint` → `.pms-meta`（编码提示，D-87）→ 模板按钮 → 映射表。**说明必须在解析按钮之前**，这是本条缺陷的核心 |
| 图标 | `Icon name="download"`，`size={15}`（与生成器同一档 ghost 按钮） |
| 禁用态 | 模板按钮**不因「未选文件」而禁用**——用户常常先拿模板、再填文件 |
| 模板文件名 | `passwordms-import-template.csv`（`filters` 限 `csv`），桌面 `defaultPath` 即此名 |

---

## 6. 移动端布局（<768px）

> 客户拍板 **方案 A：单栏推进 + 底部导航**。目标机型：安卓 APK（手机竖屏，视口 ≈ 390×844）。
> 缺陷背景见 §7 D-35：改动前三栏写死、零断点，手机视口下**最小内容宽度 785px**、**82 个元素横向溢出**，主界面不可用。

### 6.1 断点约定（硬约束）

- `@media (max-width: 767px)` = **移动端布局**。
- `@media (min-width: 768px)` / 默认 = **桌面端，必须完全不变**（验收红线：1100×720 逐像素对比）。
- 桌面三栏宽度（分组 240 / 列表 300 / 详情 `flex:1`）**一个字都不改**；所有移动端规则一律只写在 `<768px` 块内。

### 6.2 顶栏改造（`MainLayout.svelte`）

| 元素 | 桌面（≥768px） | 移动（<768px） |
|---|---|---|
| `.topbar-nav`（5 个 tab） | 显示 | **隐藏**（移到 §6.3 底部导航） |
| `.topbar-right`（生成密码 / 语言 / 导入 / 锁定） | 显示 | **隐藏**，收进「⋯」溢出菜单 |
| 左侧按钮 `.topbar-lead` | 隐藏 | 显示：列表态 = ☰（打开分组抽屉）；详情/编辑态 = ←（返回） |
| 标题 | `app.title` | 当前分区名（`NAV` 里按 `ui.section` 取 `ui.t(entry.label)`） |
| 「⋯」菜单 `.topbar-more` | 隐藏 | 显示，`z-index: 70` 高于内容 |

- 「⋯」下拉菜单项依次：**生成密码**（`genOpen=true`）/ **语言**（显示当前 locale，`switchLocale()`）/ **主题**（三态：系统·浅色·暗色，复用 `theme` store 的 `mode` + `setMode()`，同 `Settings.svelte` 写法）/ **导入**（`importOpen=true`）/ **锁定**（`lockNow()`）。
- **点菜单外部即关闭**（`<svelte:window onclick>` 判定点击是否落在菜单容器外）。
- 左侧按钮仅在 `ui.section === 'items'` 渲染；health / trash / sync / settings 四个分区**不显示**它。

### 6.3 底部导航栏（移动端 only）

- `position: fixed; bottom: 0; left: 0; right: 0`，高度 `56px`，**并加 `padding-bottom: env(safe-area-inset-bottom)`**（安卓手势条 / 刘海机型）。
- 背景 `var(--pms-surface)`，顶部 1px `var(--pms-border)`，`z-index: 50`。
- **5 个 tab**，与顶栏 `NAV` 数组一一对应（items / health / trash / sync / settings），每个 `flex: 1` 平分，**图标在上、文字在下**（小字号）。
- **选中态（v1.5 定稿）：胶囊 + 柔光，不给整格铺色。**
  - 图标必须先包一层 `<span class="tab-glyph">`（46×26，`border-radius: var(--pms-r-pill)`），柔光加在这层上才有形状；直接加在 `<button>` 上又会变成"整格铺色"。
  - 选中：`.bottom-nav-tab.active` 只改文字/图标颜色为 `var(--pms-accent)`（按钮自身 `background: transparent`）；
    `.bottom-nav-tab.active .tab-glyph { background: var(--pms-accent-soft); box-shadow: 0 0 16px -6px var(--pms-accent); transform: translateY(-1px); }`
  - 悬停：`.bottom-nav-tab:hover .tab-glyph { background: var(--pms-bg-2); }`
  - **`.tab-glyph` 上不能有 `overflow: hidden`**（由 `.tab-label` 单独承担省略号），否则柔光会被裁掉。
  - 理由：原先 `.active` 是整格 `--pms-accent-soft` 铺底，底栏被切成 5 个色块，方块感重、视线被"框住"；改为胶囊后**底栏始终是一条干净的横线**，当前分区靠一颗亮起的胶囊 + 柔光表达。
- 点击行为与桌面顶栏**完全一致**：`ui.setSection(key)` 然后 `dispatch({ type: 'section' })`。
- **短标签**：底部格子仅约 78px 宽，塞不下「全部条目」「密码体检」这类长文案，故新增短标签键（`nav.tab_items` / `nav.tab_health` / `nav.tab_trash` / `nav.tab_sync` / `nav.tab_settings`）。
- 因为底栏固定，**主内容区 `.body` 移动端预留 `padding-bottom: calc(56px + env(safe-area-inset-bottom))`**，否则最后一条会被挡住。
- 桌面端 `display: none`。

### 6.4 分组抽屉（移动端 only）

`FolderSidebar` 由 `.drawer` 包裹层 + `.drawer-backdrop` 遮罩承载：

- **桌面端**：`.drawer { display: contents }` —— 包裹层在布局上「透明」，三栏布局**一个字都不变**。
- **移动端**：
  ```css
  .drawer { position: fixed; top: 0; bottom: 0; left: 0;
            width: min(84vw, 300px); z-index: 60;
            transform: translateX(-100%);
            transition: transform var(--pms-dur) var(--pms-ease); }
  .drawer.open { transform: none; }
  .drawer-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 55; }
  ```
- 点遮罩关闭抽屉；在抽屉里选了分组 / 收藏后**自动关闭**（`FolderSidebar` 新增可选 `onpicked?: () => void` prop）。
- `FolderSidebar.svelte` 自身在 `<768px` 把 `width: 240px` 改为 `width: 100%; height: 100%`，否则抽屉里会留白。

### 6.5 单栏推进（移动端 only）—— 关键设计决策

**列表与详情两栏在移动端同屏只显示一栏**，用「已选条目」作唯一真相推进：

- 给 `<main class="body">` 加动态 class：`class:showing-detail={vault.selectedItemId !== null || editing}`。
- 列表与详情各包一层 `.pane`：桌面端 `.pane { display: contents }`（保证三栏布局不变）；移动端：
  ```css
  @media (max-width: 767px) {
    .pane { display: flex; flex: 1; min-width: 0; }
    .body:not(.showing-detail) .pane-detail { display: none; }
    .body.showing-detail .pane-list { display: none; }
  }
  ```
- 移动端 `.body` 本身保持 `display: flex`（横向），因为同一时刻只显示一栏。
- **返回**：`editing` → `finishEdit()`（回只读详情；新建态因 `selectedItemId` 为 null 自然落到列表）；`!editing && selectedItemId !== null` → `vault.selectItem(null)`（回列表）。

> **设计决策与理由（务必遵守）**：单栏切换**只用 `vault.selectedItemId`（配合派生于单一 `pane` reducer 的 `editing`）作为唯一真相**，**禁止**新增任何「当前是列表还是详情」的独立布尔/媒体查询状态变量。
> 理由：本项目出过一次 **D-31 事故** —— 用两个独立状态分别描述「是否新建态」与「选中了哪一项」，二者不同步，导致点条目右侧毫无反应。**同一件事只能有一个状态源**；`selectItem(itemId: string | null)` 本就支持传 `null`，`selectedItem` 是 getter，`selectedItemId === null` 时返回 `null`，足以表达全部状态。

### 6.6 子组件宽度适配（各自加 `@media (max-width: 767px)`）

| 文件 | 移动端改动 |
|---|---|
| `ItemList.svelte` | `width: 300px` → `width: auto; flex: 1; border-right: none;` |
| `ItemDetail.svelte` | 已具备 `flex: 1; min-width: 0`，无需改动 |
| `ItemEditor.svelte` | `flex: 1; min-width: 0` 桌面/移动**统一生效**（v2.22 D-92：不再只写在移动端媒体查询里；桌面端 `.pane` 是 `display:contents`，不给就按内容收缩）；底部操作条 v2.22 起为 flex 固定底栏（非 sticky），随 `.editor` 撑满贴底，移动端因 `.body` 预留了底栏高度而不会被遮挡 |
| `Settings.svelte` | `.set-row` 由「label 左 / 控件右」改为上下堆叠，`.set-ctl` 占满整宽（避免 160px 固定宽控件 + 长文案溢出）。⚠️ **仅限控件行**；纯信息行加 `.is-info`、按钮行加 `.is-actions` 覆盖回左右 / 横排，详见 **§6.10**（D-73 同轮） |
| `Trash.svelte` | `.trash-row` 允许换行，动作按钮落到下一行 |
| `MainLayout.svelte` `.sync-grid` | `minmax(300px, 1fr)` 在 390px 下会溢出 → 改单列 `grid-template-columns: 1fr` |

### 6.7 新增图标与 i18n

- `common/Icon.svelte` 新增 `menu`（汉堡）、`arrow_left`（返回）、`more`（⋯）三个内联 SVG（24×24 viewBox、`fill="none"`、`stroke="currentColor"`，与既有条目同构，零外部依赖）。
- 新增 i18n 键（zh-CN / en-US 双份）：`nav.tab_items`、`nav.tab_health`、`nav.tab_trash`、`nav.tab_sync`、`nav.tab_settings`、`nav.more`、`nav.open_folders`、`nav.language`。

### 6.8 移动端类名契约（供自动化断言，不得随意改名）

| 元素 | 类名 | 选中/打开态 |
|---|---|---|
| 底部导航栏容器 | `.bottom-nav` | — |
| 底栏每个 tab | `.bottom-nav-tab` | 选中加 `.active` |
| 底栏 tab 的图标胶囊层 | `.tab-glyph` | 随父级 `.active` 亮起（背景 + 柔光） |
| 底栏 tab 的文字层 | `.tab-label` | — |
| 分组抽屉容器 | `.drawer` | 打开加 `.open` |
| 抽屉遮罩 | `.drawer-backdrop` | 打开加 `.open` |
| 顶栏左侧「☰ / ←」按钮 | `.topbar-lead` | — |
| 顶栏右侧「⋯」按钮 | `.topbar-more` | — |
| 「⋯」弹出的菜单容器 | `.topbar-more-menu` | — |

可断言行为（硬性）：

1. **桌面（≥768px）**：`.bottom-nav` 的 computed `display` = `none`；`.drawer` 的 computed `display` = `contents`；`.topbar-tab` 共 5 个且可见。
2. **移动（<768px）**：`.bottom-nav` 可见；`.topbar-tab` 不可见（本实现**显式**给 `.topbar-tab { display: none }`，故 computed `display` 直接为 `none`，不依赖父级链）；`.topbar-more` 可见。
3. 移动端点 `.bottom-nav-tab` 能切换 `ui.section`（与桌面顶栏 tab 等效，同为 `pickSection(key)`）。

---

### 6.9 顶栏信息架构与桌面收缩档（D-37/D-38，≥768px）

> 起因一（D-37）：切到英文后顶栏撑爆 —— 英文文案比中文长一大截（`Health check` / `Password generator` / `Import`），
> 全展开需 **~1100px** → 顶栏文字折行 + **整页横向滚动条**。
> 起因二（D-38，客户裁定）：信息架构不科学 —— 常用动作（生成器/锁定）和低频设置（语言/主题/导入）混在一处，
> 窄窗时**常用的反被收起、低频的却常驻**。

**信息架构（D-38，客户拍板「常用的放外面，不常用的放设置里」）**：

- **顶栏右区只放高频动作**：`密码生成` / `锁定` 两个按钮。
- **低频项全部移入「设置」页**，并按频率分组排卡：**外观**（主题 + 语言，置顶）→ 安全 → 体检阈值 → 同步 → **数据**（导入 + 导出）→ 设备 → 修改主密码 → 库文件（沉底）。
- 「⋯」溢出菜单**从桌面收缩序列中退役**，仅移动端（`<768px`）使用，内容同步精简为 生成 / 锁定 两项。
- 顶栏文本一律 `white-space: nowrap`，宁可让层级提前收缩，也不许出现折行。

| 窗宽 | 档位 | 右区两钮 | 顶栏 tab |
|---|---|---|---|
| `<768px` | 移动端（§6） | 收进「⋯」 | 隐藏，走底栏 |
| `768–899px` | **桌面紧凑二档** | 图标化（title 保留） | **纯图标**（title 保留），`padding` 收窄 |
| `900–1199px` | **桌面紧凑一档** | 图标化（title 保留） | 文字齐全，`padding` 收窄 |
| `≥1200px` | 完整桌面 | 图标 + 文字 | 文字齐全 |

- 收缩手段从「整体藏进 ⋯」改为**按钮文字图标化**（文案包在 `.btn-text` span 里，窄档 `display:none`）——
  右区只有两个高频钮，藏起来等于自废入口；图标化既保入口又在最窄档省 ~180px。
- 窗口三钮 `WindowControls` **不受档位影响**，永远在最右（它是 `.topbar` 直接子级，见 §8）。
- 需求宽实测账：紧凑二档 ≈ 660px（768 起）、紧凑一档 ≈ 870px（900 起，英文 tab 最坏值）、完整档 ≈ 1060px（1200 起），各档均有余量。

### 6.10 设置页：控件行与信息行必须分开处理（D-73，v2.12）

> 起因：主人装 1.2.6 后发来 390px 截图 —— 「关于」卡片里**每个「标签 / 值」都被拆成上下两行、左对齐**，
> 三个按钮被拉成**三条满宽竖排**。这是 §6.6 表里 `Settings.svelte` 那条改动**误伤**出来的。

**根因不是「规则写错了」，而是「规则的适用范围没写」**：

```css
/* ↓ 这条规则是为「控件行」写的：.set-ctl 那 160px 固定宽在 390px 会溢出 */
@media (max-width: 767px) {
  .set-row { flex-direction: column; align-items: stretch; gap: 0.35rem; }
  .set-ctl { width: 100%; }
  .set-seg { align-self: flex-start; }
}
```

它只判了 `.set-row` 一律堆叠，于是把**纯信息行**和**按钮行**一起改了：

- 信息行：`作者` 与 `hengletime` 变成两行左对齐 → 读起来像两条独立信息，且与上一行的对应关系丢失；
- 按钮行：`align-items: stretch` 把三个 `.pms-btn.is-ghost.is-sm` 拉成满宽竖排 → 三条按钮吃掉小半屏。

**硬约束**（写死，不许再犯）：

> `@media (max-width: 767px)` 的 `.set-row { flex-direction: column }` **只适用于含控件的行**
> （`.set-ctl` / 输入 / 分段控件）。
> 纯信息行（左标签 + 右文本）必须加 `.is-info` 保持左右两端对齐；按钮行必须加 `.is-actions` 保持横排换行。
> 判据：390px 下「关于」组仍是「作者 ……… hengletime」同一行两端对齐，三个按钮横向排布（必要时换行）；
> 1100px 下逐像素不变。

**实现要点**：

1. 三类行用**显式类名**区分，**不许用 `:has()`**（WebView 版本差异，别赌）。
2. 覆盖规则必须写在同一个 `@media` 块内、且**位于 `.set-row` 之后** —— 同位阶靠源码顺序取胜；**不许新开第二个 `@media`**，会把层叠关系搅乱。
3. 桌面（≥768px）**一个像素都不许变**：`.set-row` 本来就是 `space-between`，`is-info` / `is-actions` 在桌面不需要任何新规则。
4. 主题 / 语言 / 自动锁定 / 剪贴板 / 体检阈值 / 改密码 那些行**都是控件行，窄屏堆叠是对的**，继续走原规则，不许加 `is-*`。
5. 设备组用的是 `.set-list-row`（§6.8 契约），走另一条链路，**不受本规则影响，不要去动它**。
6. **机器守卫**：`src/lib/settings-row-type-guard.test.ts`（8 例）扫 `Settings.svelte` 原文，锁死
   ① 恰好 **5** 条 `is-info` + 1 条 `is-actions`，且**全文件只有这 6 条**带 `is-*`（控件行不许被误标）
      —— 计数由 D-76 从「3 + 1」升到「5 + 1」：新增的两条是「保险库文件」卡片里的体积构成行
      （`已删附件占 24.0 MB` / `可回收 24.0 MB`），它们同样是**纯信息行**，必须带 `is-info`
      否则窄屏会被堆叠规则拆成两行、读成两条无关信息（与 D-73 症状⑤ 同型）。
      **改这个数字等于改「哪些行是信息行」的定义，必须同时改本节与 §6.11**；
   ② 覆盖规则在**同一个** `@media (max-width: 767px)` 块内、位于一刀切 `.set-row` 之后；
   ③ 媒体块**外**没有任何 `.set-row.is-info` / `.set-row.is-actions` ⇒ 桌面逐像素不变
      （判定前先剥注释：markup 说明里会写出选择器本身，直接扫全文会把注释当规则）；
   ④ 全文件无 `:has(`（同上，负向断言先剥注释再扫，否则注释里写「不许用 `:has()`」会把自己判红）。

### 6.11 保险库压缩入口（D-76，v2.14）

> 起因：主人实测「把 2.4M 的附件删除后，设置里的保险库文件还是 24M，重启也没变化。保险库有那么大吗？」
> **实测结论：24.34 MiB 里只有 0.30 MiB 是活数据（1.28%），24.03 MiB 全是墓碑帧**（其中 6 个已删附件占 24.0 MiB）。
> 容器是原地改写 + 只打墓碑标志，**从不回收空间**，且全系统此前**没有任何 compression 路径**（连导出备份都是 `fs::copy` 原样复制）。

**本节解决两件事**：① 让用户**看见**体积构成（回答"为什么这么大"）；② 提供一个**可控的回收动作**。

#### 6.11.1 位置与结构（设置在「保险库文件」卡片内，不新增卡片）

在现有卡片（`Settings.svelte:333` `settings.vault_file`）内，`size_bytes` 那行**之后**追加，顺序固定：

```
保险库文件                          ← 卡片标题（既有）
这条说明……                          ← settings.vault_file_hint（既有，D-73）
<路径，等宽可折行>                  ← fileInfo.path（既有）
大小: 24.3 MB                       ← settings.size（既有）
已删附件占 24.0 MB                  ← 新增，仅 attachment_dead_bytes > 0 时显示
可回收 24.0 MB                      ← 新增，仅 reclaimable_bytes > 0 时显示
[压缩保险库]                        ← 新增按钮，仅 reclaimable_bytes > 0 时显示
没有可回收的空间                    ← 新增，reclaimable_bytes == 0 时显示这句（不显示按钮）
```

**为什么单独显示「已删附件占」**：主人问的就是这一句。只给「可回收」不解释来源，用户会以为体积统计坏了。
两个数字都走 `formatBytes()`，与既有大小同一格式函数，不许自己拼单位。

> **D-80（v1.2.11）文案语义核对 —— 前端零改动，本轮不动任何 i18n 键**：
> D-80 让**已仲裁冲突**停止保活其两端快照里的附件（`attachment_blob_refs()` 遇 `resolved` 跳过），
> 副作用是**仲裁后 `reclaimable_bytes` 会增大**——那些 blob 从「被已仲裁快照钉住」转为「可回收」。
> 语义核对：`reclaimable_bytes = file_bytes − (header_bytes + kept)`（`repository.rs:1822`），
> 定义就是**「现在压缩能省多少」**，本来就该随引用集合变化 ⇒ **「可回收 / Reclaimable」文案正确，不用改**；
> `compact_label_dead`（「已删附件占 / Deleted attachments」）对应的是**墓碑帧字节**，
> 而仲裁**不产生新墓碑**（只改 `resolved` 标志 + 写活条目/副本）⇒ **该数字不受影响**。
> 结论：**不需要新增或修改任何界面文案**；`settings-row-type-guard.test.ts` 的「5 + 1」信息行计数同样不变。

#### 6.11.2 按钮与禁用条件（三条，缺一不可）

| 条件 | 处理 | 理由 |
|---|---|---|
| `reclaimable_bytes === 0` | **不渲染按钮**，显示 `settings.compact_none` | 一个点了没有效果的按钮 = 假功能 |
| `sync.syncingDeviceId !== null`（同步进行中） | **禁用** + 提示 `settings.compact_wait_sync` | 后端 `compact_vault` 在 `state.session` 锁内执行，与同步**结构互斥**；不禁用的话用户会以为卡死 |
| 压缩自身进行中 | 禁用 + `Spinner`，文案换 `settings.compacting` | 重写 200MB 级容器可能几秒 |

按钮样式：`.pms-btn.is-ghost`（**不是** `is-primary` / `is-danger`）。压缩不改数据、不破坏内容，**不许用危险色**误导用户以为会删东西。

#### 6.11.3 二次确认（必须列出四个数字 + 三条提示）

用现有 `ui.confirm()` 机制不可行（它只支持标题 + 一句正文），**必须用自定义确认块**（同 `LegalDialog` 的形态），内容：

```
压缩保险库？

  当前大小      24.3 MB
  压缩后约      317 KB
  可回收        24.0 MB
  已删附件占    24.0 MB

  · 压缩不改任何数据，也不需要输入主密码。
  · 回收站里的附件不会被回收，需先清空回收站。
  · 压缩期间会临时占用约 2 倍磁盘空间，请勿关闭程序。

                        [取消]  [开始压缩]
```

**三条提示缺一不可**，理由：
1. 「不改数据、不要主密码」——否则用户以为要重新验密码，直接放弃；
2. 「回收站附件不回收」——**这是最容易被误解成"功能没生效"的地方**：`attachment_blob_refs` 把回收站快照里的附件算作"有引用"（为了还原），所以删进回收站的附件压缩不掉。**同理，冲突快照（`local_snapshot` / `remote_snapshot`）引用的附件也压缩不掉**（D-79）——这是正确的：用户还没仲裁，任何一侧的附件都不能替他扔掉。文案只说"回收站"是因为对客户而言那是他能操作的那一个；冲突引用是系统内部的保活，不需要他理解。
3. 「2 倍磁盘 + 别关程序」——压缩先写 tmp 再原子替换，峰值是 2×；中途杀进程虽然安全（旧库还在）但会让用户白等。

#### 6.11.4 完成与失败反馈

- 成功：`ui.toast('success', 'settings.compact_done', { size })`，**并且必须刷新** `fileInfo` 与 `compactionStats`（否则卡片上还是旧大小，用户以为没生效）。
- 失败：`ui.toast('error', toAppError(err).messageKey)`，**不改动任何显示数字**（宁可显示旧值，不许显示"已压缩"）。
- 失败后**不要**自动重试。

#### 6.11.5 数据来源与加载时机

`vault_compaction_stats` 是**只读、廉价**（只读元数据 + 解密少量墓碑帧），可以随 `loadSettingsPageSide` 一起加载，作为它的**第四块**，同样遵守 D-73 的**逐块失败隔离**（stats 失败只影响「已删附件占 / 可回收」两行与按钮，不影响大小、档位、版本号）。

⚠️ **不许**为了拿 stats 去调 `compact_vault`，也**不许**在 stats 失败时把按钮当"可点"渲染。

#### 6.11.6 i18n 键（zh-CN / en-US 都要，键名固定）

| 键 | zh | en |
|---|---|---|
| `settings.compact` | 压缩保险库 | Compact vault |
| `settings.compact_dead_attachments` | 已删附件占 {size} | Deleted attachments use {size} |
| `settings.compact_reclaimable` | 可回收 {size} | {size} reclaimable |
| `settings.compact_none` | 没有可回收的空间 | Nothing to reclaim |
| `settings.compact_stats_failed` | 读取失败：未能取得体积构成（条目本身不受影响）。 | Could not read the size breakdown. Your items are unaffected. |
| `settings.compacting` | 正在压缩… | Compacting… |
| `settings.compact_wait_sync` | 同步进行中，请稍候 | Syncing, please wait |
| `settings.compact_confirm_title` | 压缩保险库？ | Compact the vault? |
| `settings.compact_label_before` | 当前大小 | Current size |
| `settings.compact_label_after` | 压缩后约 | After compaction |
| `settings.compact_label_reclaim` | 可回收 | Reclaimable |
| `settings.compact_label_dead` | 已删附件占 | Deleted attachments |
| `settings.compact_hint_no_password` | 压缩不改任何数据，也不需要输入主密码。 | Compaction changes no data and does not require your master password. |
| `settings.compact_hint_trash` | 回收站里的附件不会被回收，需先清空回收站。 | Attachments in the trash are not reclaimed; empty the trash first. |
| `settings.compact_hint_disk` | 压缩期间会临时占用约 2 倍磁盘空间，请勿关闭程序。 | Compaction temporarily needs about twice the disk space. Do not close the app. |
| `settings.compact_start` | 开始压缩 | Start |
| `settings.compact_done` | 已回收 {size} | Reclaimed {size} |
| `settings.compact_failed` | 压缩未完成，保险库原样保留，数据没有变化。 | Compaction did not finish. Your vault is unchanged. |

#### 6.11.7 验收判据（可测，不许只靠肉眼）

1. `reclaimable_bytes === 0` 时**按钮不存在**于 DOM（不是 disabled）。
2. 同步进行中按钮 `disabled`，且出现 `settings.compact_wait_sync`。
3. 确认块内**四个数字与三条提示全部存在**（可对 markup 做结构断言）。
4. 压缩成功后 `fileInfo.size_bytes` 与 `compactionStats` **都被重新拉取**（断言代码里有一次 reload，不是只 toast）。
5. 压缩失败时界面数字**保持压缩前值**。
6. 窄屏 390px 下：新增的两行信息走 `.is-info`，确认块可滚动、按钮不溢出一屏（见 §6.10）。
7. 压缩进行中 `reloadSideData()` **短路返回**（不得重拉 stats：后端持 session 锁时会挂住）；
   成功路径那次 reload 用 `reloadSideData(true)`（`force`）绕过守卫 —— **不要**改成
   「先复位 `compacting` 再 reload」：那样 reload 与 effect 触发的 reload 会并发，
   且按钮在 reload 窗口内已可点。
8. 压缩失败时，通用内部错误显示 `settings.compact_failed`（说明库原样保留），不是 `err.internal`；
   体积构成读取失败显示 `settings.compact_stats_failed`，且**不渲染压缩按钮**。

**实现补记（v2.14 落地时补的五点，均已写进代码与守卫）**：

- **键表补了一个 `settings.compact_label_dead`。** 原表只有整句 `compact_dead_attachments`（「已删附件占 {size}」），
  而确认块是「左标签 / 右数值」四行，整句塞不进标签格。故补这一个**标签形态**键；
  整句那个仍用于卡片正文（对客户「是不是附件都还在库里」的回答用整句更自然）。
- **键表补了一个 `settings.compact_stats_failed`（规格缺口）。** 原表没有「体积构成读取失败」的文案，
  最省事的写法是复用 `settings.vault_file_failed`，但那条的主语是**保险库文件路径/大小**，
  安到体积构成上是**归因错位**；而留空、或退化成 `compact_none`（「没有可回收的空间」）更糟——
  后者是一个**结论**，可我们此刻根本不知道（失败伪装成结论 = D-27 / D-73 同族）。
  故单起一句，只陈述「没读到」并立刻安抚「条目本身不受影响」。失败分支也**不渲染压缩按钮**。
- **卡片那两行的实际形态是「整句 + `is-info`」**：文案键本身就带 `{size}`，所以每行只有一个
  `<span>`，`.is-info` 在这里的作用是**让该行不被窄屏 `.set-row` 堆叠规则误伤**，
  而不是真的把一句话劈成左右两段。若将来要真正的「左标签 / 右数值」两端对齐，
  换成 `compact_label_dead` + `compact_label_reclaim` 两个标签键即可（键已在表里）。
- **新增判据 7（竞态）：压缩期间 `reloadSideData()` 必须短路。** 后端 `compact_vault` 在
  `state.session` 锁内执行，此时再调 `vault_compaction_stats` **不失败、也不超时，会一直挂住**——
  前六条判据与 D-73 的「逐块失败隔离」都救不了「挂住」（那不是失败）。触发路径真实存在：
  压缩中离开设置页再回来 → `$effect` 重跑 → 第四次 IPC 挂住，表现为「已删附件占 / 可回收」两行空着。
  修法：`reloadSideData(force = false)`，守卫写成 `if (!force && compacting) return;`；
  成功路径那次显式刷新传 `true`（那一刻 `compact_vault` 已返回、session 锁已释放，读到的是真值）。
  **反例（务必不要这么写）**：`if (compacting) return;` + 在 `try` 里先 `compacting = false` 再
  `await reloadSideData()`。表面上 reload 能绕过守卫，但它让「压缩期间」与「压缩之后」两个意图
  靠**副作用时序**区分，且 `compacting` 是 `$effect` 的依赖（`reloadSideData` 在首个 `await` 之前
  同步读它），复位会再触发一次 effect reload → 两组四块读取并发、按钮在 reload 窗口内已可点。
  用参数区分意图，语义清楚且显式那次**一定真的执行**。
- **新增键 `settings.compact_failed`。** 压缩失败时只弹 `toAppError(err).messageKey`，而通用兜底是
  `err.internal`（「内部错误」）——压缩是大动作，这句话会让用户以为库被写坏。故**通用内部错误**
  换成本键（「保险库原样保留，数据没有变化」）；后端给了**具体原因**时仍照原样透出，
  因为那句更可操作，且同样不改变「数据没变」这个事实（判据 5）。

> 判据 1/2/3/4/5 + 竞态（7）+ 失败文案的守门文件是 `src/lib/vault-compact-ui.test.ts`（**19 例**），
> 判据 6 见 §6.10 与 `src/lib/settings-row-type-guard.test.ts`。
> **已知且接受的代价**：`finally` 里复位 `compacting` 会让 `$effect` 再跑一次 `reloadSideData()`
> （force=false、compacting=false → 放行），所以成功路径一共**两组**四块读取。第二组在压缩结束、
> 锁已释放之后，读到的是同一份真值，不会阻塞也不会写错；为省它引 `untrack` 属过度设计。
> ⚠️ 「两组」这个**条数是按依赖关系推的，不是测出来的，且已决定不测**（成本 > 收益，不是测不出）：
> `environment: 'node'` 下 `$effect` 在 `.svelte.ts` 里不 flush（试过 `$effect.root` + `flushSync` /
> `tick` / `settled` 三种刷法，effect body 一次都没执行）；唯一可测路径是单出一份开 devtools 的
> release 构建、数 `vault_compaction_stats` 出现次数，而它**不改变任何用户可见结果**，不值得多跑一轮
> 构建。**所以不要把它当成已测量的事实引用。** 真正需要保证的是「显式 `reloadSideData(true)` 确实
> 执行了」，它已由 `vault-compact-ui.test.ts` 的 `force` 用例钉住，并有现场判据：压缩点完**停在
> 设置页不动**，大小与两行构成应在 1–2 秒内自动更新；若必须切走再回来才变，即为缺陷。

### 6.12 移动端长按交互与触屏拖拽（#531，v2.16）

- 触屏**没有右键**：上下文菜单统一由**长按 220ms**（位移 ≤6px）唤出，与桌面右键同一份 `ContextMenu`；菜单落点用控制器记录的 lastX/lastY。
- **长按与滚动的边界**：按下后 220ms 内位移超 6px = 用户在滚动，取消武装、不弹菜单；武装后拖拽激活即挂 non-passive `touchmove` `preventDefault` 压住滚动（§5.4.2）。长按原地点菜单、竖直滑动列表滚动的两条手势路径互不干扰。
- **自动滚动底部预留**：`autoScrollDelta` 的 `bottomReserve` 计入移动端底部导航高度 **56px**（`ItemList.svelte` 的 `MOBILE_BOTTOM_NAV_PX`）+ `env(safe-area-inset-bottom)`，否则拖到屏幕底缘时条目被底栏挡住、看不到投放位置。桌面端 reserve 为 0。
- 移动端分组抽屉（§6.4）内的分组行同样支持长按菜单与拖拽排序；抽屉滚动手势与上述边界同一套规则。
- **待真机验证**（已知未决点）：Android WebView 上长按震感 / 长按系统文本选择是否被抑制、220ms 阈值手感、drag-chip 在触屏上的渲染位置——需真机过一轮，模拟器不替代。

### 6.13 移动端「向左滑动返回」（D-95，v2.23）

> 需求（主人 2026-10-24）：手机上打开条目后返回要点左上角 ←，改为**在详情页上向左滑动**即可返回
> （手指向左 = 详情内容跟手往左退 = 回到左边的列表，主人自己的心智模型，顺其自然）。

- **手势判定**（`src/lib/swipe-back.ts`，纯函数状态机可单测）：单指触屏（`pointerType === 'touch'` 且 `isPrimary`）、
  **水平向左 ≥ 72px**（`SWIPE_BACK_THRESHOLD_PX`）且**水平主导**（`|dx| ≥ 2|dy|`，`SWIPE_BACK_VERTICAL_RATIO`——垂直滚动时浏览器
  接管指针、dy 大，判定不成立，天然不打架）；一次手势只触发一次（`triggered` 锁定，滑过头不重复返回）；
  多指只跟主 pointerId，第二根手指事件直接忽略。
- **启用范围（A 案，主人拍板）**：仅**详情查看态**（`inItems && !editing && vault.selectedItemId !== null`）。
  **编辑/新建态刻意不启用**——未保存的表单内容不能被一个手势丢掉，取消按钮语义保留；主人若后续要编辑态，必须带脏确认弹窗。
- **接线**（`MainLayout.svelte`）：4 个 pointer 事件绑在 `.pane pane-detail`（`role="presentation"` 满足 a11y），
  触发即调**既有 `goBack()`**——编辑态回详情、详情态回列表全走它，**不新增任何导航状态**（D-31 铁律）；
  `pointerup`/`pointercancel` 都清手势状态（跨手势不复用）。桌面鼠标被 `pointerType` 过滤天然免疫
  （`display:contents` 下事件会冒泡到 pane-detail，靠 pointerType 挡，**不赌盒模型**）。
- **与系统手势的关系**：Android 全面屏的边缘返回手势由系统处理，页内**全页任意位置**向左滑不与其冲突；
  顶部 ← 键保留，两种返回方式并存。
- **V1 不做跟手动画**（松手前无位移动画，达标即返回）；真机体验后若嫌生硬再加跟手位移 + 阈值弹回。
- **⚠️ 真机坑（v1.2.18 补丁，主人实测「完全没反应」）**：`touch-action` 全仓未设时，Android WebView 对
  触摸位移的滚动/手势判定会发 **`pointercancel`**——`.detail` 是默认 `auto`，向左滑的 pointermove 序列
  在达到 72px 阈值前就被掐断，手势永不成立。修法 = `.detail { touch-action: pan-y; }`：垂直滚动照常由
  浏览器处理（判定不成立的场景本就不该触发），水平方向归 JS 手势；桌面鼠标不受该属性影响。
  **教训：WebView 里写 pointer 手势，`touch-action` 不是可选项，是手势成立的前提。** 守门：`swipe-back.test.ts`
  第 14 例锁 `.detail` 必须带 `touch-action: pan-y`。
- **验证口径**：触屏手势**桌面走查包验不了**（鼠标不启用），最终判据 = Android 真机；守门 `swipe-back.test.ts`
  14 例（判定 10 例 + 接线源码断言 3 例 + touch-action 守门 1 例）。

### 6.33 系统集成：托盘 / 全局热键 / 开机自启（v1.4.10）

> 本节对应的不是"一个页面"，而是**程序与操作系统的边界**：窗口关掉之后还在不在、按一个键能不能叫出来、开机自己起不起来。三条都属于「本机怎么用这个程序」，**不进保险库**（换台机器不该跟着走），所以配置落在数据目录的 `prefs.json`，锁屏态与冷启动即可读写。

#### 6.33.1 托盘常驻与关窗最小化

| 交互 | 行为 |
|---|---|
| 左键单击托盘图标 | 唤出主窗口（`unminimize + show + set_focus`） |
| 右键 | 菜单：显示主窗口 / 锁定 / —— / 退出 |
| 点窗口右上角 X（**首次**） | **不隐藏**，弹一条 toast 说明「仍在托盘运行、再点一次最小化、退出走托盘菜单」，并把 `tray_hint_shown` 落盘 |
| 点 X（第二次起） | 隐藏到托盘（进程不退，解锁态保留） |
| 托盘菜单「退出」 | 真正退出（走 `app.exit(0)`，`RunEvent::Exit` 的剪贴板清理照常触发） |

**为什么首次不直接隐藏**：静默隐藏会让用户以为程序崩了或"点了没反应"。宁可多一次点击，也不制造"程序偷偷跑着"的困惑。

**为什么「退出」只能从托盘走**：`CloseRequested` 已被改成隐藏，关窗退不出去。这是刻意的——退出要有明确的、不容易误触的入口。

**兜底（硬约束）**：托盘图标建不出来时（`default_window_icon()` 为空），`on_window_event` 必须**直接放过** `CloseRequested`，让关窗恢复成"正常退出"。否则唯一退出入口消失，用户只能去任务管理器杀进程——"有个功能没生效"会升级成"关不掉的程序"。

托盘菜单文案由前端按界面语言注入（`tray_set_labels`），Rust 侧读不到用户选的 UI 语言；注入前用中文默认值兜底。

#### 6.33.2 全局热键

| 项 | 规格 |
|---|---|
| 默认键位 | `Ctrl + Alt + P`（避开中文输入法占用的 `Ctrl+Space` / `Ctrl+Shift`） |
| 可自定义 | 设置页「系统集成」卡的按钮，点击即进入录制 |
| 录制交互 | 按钮显示「请按下组合键…」；按到合法组合立即保存；`Esc` 取消；只按修饰键时保持等待态 |
| 按下后 | 唤出主窗口（同托盘左键）→ 发 `app://quick-search` → 前端把焦点打到搜索框并全选旧关键词 |
| 存储形态 | 规范化串 `ctrl+alt+KeyP`（小写修饰符 + W3C `KeyboardEvent.code`） |

**键位合法性（与后端同一套规则，任一侧放宽都是 bug）**：

* 必须含 `Ctrl` / `Alt` / `Win` 之一——只按 `Shift` 会和正常打字打架（`Shift+A` 就是大写 A）；
* 同一修饰键不许出现两次；
* 键名用 W3C code（`KeyP` / `Digit1` / `F5` / `ArrowLeft`）。单字母 `P`、单数字 `1` **会被后端归一**成 `KeyP` / `Digit1`（实测注册器两种都认，但存储必须唯一，否则"改个写法"在配置里看起来像换了键）。

**失败必须说清楚**：键位被别的程序占用时，设置页该行下方常驻红字（`settings.hotkey_unavailable`），并**回滚到旧键位**——不能出现"设置里写着新键位、实际没生效"。

**为什么注册在后端**：前端注册要等 WebView 加载完，冷启动后那几秒按热键没反应，而那正是最想按的时候。附带好处：`capabilities/default.json` 不用加任何插件权限。

#### 6.33.3 开机自启

* **默认关闭**，设置页一个复选框（`.set-row.is-check`）。不擅自改系统启动项。
* 勾选框显示的是**系统实际状态**（读注册表），不是我们记的值——用户在任务管理器里禁用了启动项，界面要如实反映。
* 写入失败（被组策略锁）时提示 `err.autostart_failed` 并重读真实状态回滚勾选。

#### 6.33.4 卡片位置与行类型

「系统集成」卡排在**外观之后、安全之前**（本机使用偏好在先，凭据安全在后）。

行类型：热键是**控件行**（裸 `.set-row` + `.set-ctl`），自启是 **`.is-check`** 行（v2.34 起的第三种行类型，窄屏要覆盖回横排）。两行各带一句 `.pms-hint` 说明。

#### 6.33.5 已知边界

* 热键按下时若主窗口正在**锁屏态**，唤出的是锁屏页，不会去聚焦（那里根本没有搜索框）；
* 改键位时先注销旧键再注册新键，中间有毫秒级空窗——期间按键无响应，不可感知；
* 多显示器/全屏游戏下热键仍有效（系统级注册），但唤出的窗口可能出现在副屏，取决于系统的窗口放置策略，本版不做跨屏记忆。

#### 6.33.6 平台边界：手机上这张卡不存在

Android 上「系统集成」整卡**不渲染**——移动端没有托盘、没有全局热键、没有"开机自启"这三样东西，置灰也没意义（那是给不存在的功能做广告，同 D-116 的裁定）。

判定**不靠 UA 嗅探**，靠后端自报：`PrefsDto.supported` 由 `prefs_cmd` 的两套实现各自给出（桌面 `true`，移动端 `false`）。前端三种态各有各的渲染：

| 状态 | 条件 | 渲染 |
|---|---|---|
| 加载中 | `prefsDto === null && !prefsFailed` | 卡片骨架（不闪空白） |
| 本平台没有 | `prefsDto.supported === false` | 整卡不渲染 |
| 读取失败 | `prefsFailed` | 卡片显示 `settings.prefs_load_failed`（**必须可见**，不能装作没有这功能） |

注意第三行与第二行的区别：`supported:false` 是**事实**（这平台就是没有），读失败是**故障**（该有却读不出来）。前者静默、后者必须说话——把故障渲染成"没有"，用户会以为自己装错版本。

Rust 侧为什么必须写两份实现、不能共用一份，见 `docs/02-arch.md` §3.14.29。

### 6.34 快速搜索小窗（v1.4.11）

> v1.4.10 的热键是"把主窗口端上来 + 聚焦搜索框"。真用起来才发现这条路上有一半是无用功：主窗口 1000×700，从任何程序里按一下就把整块屏幕盖住，而用户真正要做的只有一件事——**找到那条，把密码弄到剪贴板**。所以这一步把它换成一个 440×520 的浮层。

#### 6.34.1 热键按下之后

| 当前状态 | 行为 | 为什么 |
|---|---|---|
| 已解锁、小窗不可见 | 唤出小窗（鼠标所在屏幕居中） | 取密码的主路径 |
| 已解锁、小窗已可见 | 收起小窗 | 一个键管开也管关，比"再按一次没反应"自然 |
| **锁屏态** | 唤**主窗口**（解锁页） | 小窗的全部用途是取明文，锁着的时候没有明文可取；此时用户唯一能做的事是输主密码，那只有主窗口有 |

托盘图标左键仍是"唤主窗口"，两个入口分工：**热键 = 我要一条密码，托盘 = 我要回主界面**。

#### 6.34.2 窗口形态

无边框、置顶、不进任务栏、不可缩放、有阴影。尺寸 440×520 逻辑像素，**按鼠标所在的那块屏幕居中**（不是 `center()`——那个只在主显示器居中，多屏用户从副屏按热键时窗口会跳到另一块屏去，这类"位置不对"最容易被误报成"热键没反应"）。

启动时就建好并隐藏，热键只做 `show`：首次建窗口要初始化一个完整 WebView，几百毫秒；而热键最需要立刻回应的时刻恰恰是刚开机、主窗口还缩在托盘的时候。

#### 6.34.3 界面与键盘

```
┌────────────────────────────┐
│ ⌕ 搜索登录条目…        ×   │  ← 唤出即清空旧词并聚焦
├────────────────────────────┤
│  标题                       │
│  用户名                     │  ← 选中行 accent-soft 底色
│  标题 2                     │
├────────────────────────────┤
│ Enter 复制密码  Shift+Enter 复制用户名  Esc 关闭 │
└────────────────────────────┘
```

| 键 | 行为 |
|---|---|
| `Enter` | 复制**密码**，显示回执，450ms 后自动收起 |
| `Shift+Enter` | 复制**用户名**（登录通常先填用户名后填密码，两部都用同一只手） |
| `↑` / `↓` | 移动选中项，**到头回卷**（结果通常只有几条，夹在最后一条不动会让人以为键盘坏了） |
| `Esc` | 立即收起 |

复制后**必须**先显示回执（「密码已复制」/「用户名已复制」）再收起：没有反馈用户会怀疑没成功而重按，然后得到一个自己没意识到的错误密码。

#### 6.34.4 只搜登录条目

笔记与附件**不进结果**。它们的价值是"看内容"，而小窗的全部作用是把一段字符串送进别人的输入框——混进来只会让回车变成"什么都没发生"。

空结果文案因此必须说清范围：查了但没匹配 → 「没有匹配的登录条目」；库里一条登录都没有 → 「库里还没有登录条目」。**不能笼统写「没找到」**——那会让用户以为自己的笔记丢了。

#### 6.34.5 密码不回显

列表只显示标题与用户名，密码自始至终不出现在小窗里。小窗面积小、又是从别的程序里唤出来的，屏幕上随时可能有人在看；要看明文请回主窗口。

#### 6.34.6 与锁屏的联动

* 显示期间触发自动锁定 → 小窗**立刻收起**（留一个能读明文的窗口开在锁屏之后，等于把锁屏做成装饰）；
* 复制密码后剪贴板按用户配置的 TTL 自动清空（复用既有 `copy_secret`，后端另有兜底线程，小窗关掉也照常清）。

#### 6.34.7 语言与主题

小窗与主窗口是**两个独立 WebView，store 不共享**，但 `localStorage` 同源共享——界面语言与主题因此自动继承，不需要宿主传参，也不会出现「主界面英文、小窗中文」这种割裂。

#### 6.34.8 边界与代价

* 小窗不支持拖动（居中浮层，没有拖的需求；也省掉一项窗口权限）；
* 不显示 TOTP 动态码（二期）；
* 手机上不存在这个窗口——热键本身是桌面专属；
* **常驻内存 +64 MB**（+1 个 WebView2 渲染进程）：这是"启动即预建、热键零等待"的代价，实测数据见 `docs/02-arch.md` §3.14.30。低配机器上若嫌重，可改回懒建（首次唤出多几百毫秒）。

## 7. 本次必须修的缺陷


| 编号 | 级别 | 内容 | 位置 |
|---|---|---|---|
| **D-19** | P0 可用性 | 全局 `.field{flex-direction:column}` 泄漏进组件同名局部类 → 输入框与眼睛**纵向堆叠**，用户找不到输入位置 | `CreateVaultWizard.svelte:133`、`LockScreen.svelte:106` |
| **D-20** | P0 语义 | 眼睛图标**语义反了**（隐藏时给 `eye`，明文时给 `eye_off`） | `CreateVaultWizard:60`、`LockScreen:49`、`ItemDetail:207`、`ItemEditor:132` |
| **D-21** | P1 文案 | label 与 placeholder 用了**同一条 key** `lock.password_placeholder`，界面出现两遍"请输入主密码" | `LockScreen.svelte:33 / :39` |
| **D-22** | P1 体验 | 眼睛无固定位置、热区偏小（`padding:.35rem` 且居中） | 同上两处，随 `.pms-input-group` 一并解决 |
| **D-23** | P2 一致性 | 全 app 视觉语言不统一（字号/圆角/间距/阴影各写各的） | 全组件，随设计令牌统一 |
| **D-27** | **P0 不可用** | **本规范 §3 自带的缺陷**：`.is-primary:hover` 只补了 `filter`/`border-color`，**漏了 `background`** → 被通用 `:hover` (0,3,0) 抢走 → 悬停时文字压同明度底色，**浅色 1.17:1 / 暗色 1.09:1，按钮"一片空白"**。`.is-danger` 同病；`.is-ghost` 悬停时 `border-color` 被抢成青色，平白多出一圈描边 | 规范 §3 按钮段 + `global.css:155-178`，v1.2 已修 |
| **D-28** | P1 可读性 | `.pms-btn.is-danger` 写死 `color:#fff`，暗色下 `#fff` 压 `#F87171` 只有 **2.77:1**（低于控件底线 3.0）。同一 bug 此前无人察觉，因为危险按钮只在确认框/彻底删除里出现 | v1.2 引入 `--pms-danger-ink`（浅 `#FFFFFF` / 暗 `#2A0A0A`）→ 6.62:1 |
| **D-29** | P1 可读性 | `.pms-icon-btn` 静止色用 `--pms-faint`，浅色下 `#8B9AAB` 压白底仅 **2.87:1**（眼睛图标、可见性开关全是这个色） | v1.2 改用 `--pms-muted` → 浅 5.47:1 / 暗 6.49:1 |
| **D-30** | **P0 观感** | **密码框出现两个眼睛**：WebView2/Blink 会给 `input[type=password]` 渲染**原生密码揭示按钮**（`::-ms-reveal`），与我们自己的 `.pms-icon-btn` 眼睛并存。客户截图实测：一个 42px 高的密码框里挤了 **4 个图标**（3 个原生 + 1 个自绘） | `global.css` 新增 `input[type='password']::-ms-reveal, ::-ms-clear { display:none }`（v1.3） |
| **D-31** | **P0 功能不可用** | **点击已保存条目，右侧不显示详情**：`MainLayout` 把「是否处于新建/编辑态」（`editing` / `creatingKind`）与「当前选中项」（`vault.selectedItem`）**当成两个独立状态各自维护**，二者完全解耦。用户一旦点过"新建笔记"，`editing` 就恒为 `true`，此后点列表项只改 `selectedItem`，右侧渲染分支仍停在新建表单 → **右侧毫无变化** | 抽成纯 reducer `src/lib/pane-mode.ts`（`detail` / `create` / `edit` 三态），**`select` / `done` / `section` 三个事件一律强制回 `detail`**；`MainLayout` 改为 `pane` 单一状态源 + `dispatch()`；有 8 例单测守门（v1.3） |
| **D-32** | P1 观感 | **顶部白色标题栏与应用暗色界面硬切**：`tauri.conf.json` 的窗口配置里没有 `theme` 字段，原生标题栏跟随系统（浅色），而应用是暗色。逐像素实测：y=0~56 为 `rgb(242,242,242)`（99% 浅色像素），y=60 起为 `#121A24`（99% 深色），**中间无过渡** | ① `tauri.conf.json` 加 `"theme": "Dark"`；② `capabilities/default.json` 加 `core:window:allow-set-theme`；③ `theme.svelte.ts` 新增 `syncWindowChrome()`，主题切 `light`/`dark` 时调 `getCurrentWindow().setTheme()`，选 `system` 传 `null`（v1.3） |
| **D-33** | **P0 构建** | **不是 UI 缺陷，但让上面所有 UI 改动无法出包**：`tauri-winres` → `embed-resource` 在 Windows+GNU 宿主上写死 `Command::new("windres")`（只认 PATH），而本机 windres 在自备目录里、那条 `export PATH` 从未固化 → 一换构建入口就 `NotAttempted("windres")` panic。已知无效的修法：`.cargo/config.toml` 的 `[env] PATH prepend`（Windows 下被系统注入的 `Path` 吃掉）、`RC` 环境变量、`set_windres_path()`（no-op）、`~/bin`（不在 Windows PATH 上） | `src-tauri/build.rs` 新增 `ensure_windres_on_path()`，按 `PMS_WINRES_DIR` → `%USERPROFILE%\.workbuddy\tools\mingw-bin` → 常见 mingw 路径 探测并前置进本进程 PATH（v1.3，详见 `03b-verification.md` §8.2） |
| **D-34** | P1 可发现性 | **密码生成器"根本找不到"**：功能早已实现（位数 8–64 + 四类字符 + 排除易混），但入口是密码框右侧一个**无 tooltip 的 `⟳` 刷新图标**、行内展开 | ① 图标换成骰子 `dice` 并加 `title`；② 改为 `PasswordGeneratorModal.svelte` 弹窗；③ 顶栏新增「生成密码」入口；④ 补数字输入框、强度条、"至少选一类字符"约束（v1.3） |
| **D-35** | **P0 不可用** | **手机端主界面横向溢出 / 不可用**：全项目零响应式断点（`global.css` 仅 `prefers-color-scheme` / `prefers-reduced-motion` 两条 `@media`，组件 `@media` 数量为 0），三栏宽度写死（`FolderSidebar.svelte` `width:240px` / `ItemList.svelte` `width:300px`）。390×844 手机视口实测：**最小内容宽度 785px、82 个元素横向溢出**（顶栏合计需 785px = 品牌区 159 + `nav.topbar-nav` 286 + `div.topbar-right` 324）—— 顶栏导航文字被压成**竖排单字**，顶栏右侧 4 个按钮被**整个挤出屏幕**，分组栏吃掉近半屏，详情面板在屏幕外，生成器弹窗被挤到右下角且内容裁切。桌面 1100px 窗口一切正常，故长期未暴露 | 见 §6：移动端单栏推进 + 底部导航（v1.4）。实测（无头 Edge，390×844，注入假 IPC 经真实解锁进入主界面）：改后 `documentElement.scrollWidth = 390`、溢出元素 `0`；桌面 1100px 下 `side=240 / list=300` 等逐项不变 |
| **D-36** | P1 观感 | **原生标题栏与页面品牌重复**：原生标题栏（图标 + `PasswordMS`）紧贴页面顶栏（品牌标 + `PasswordMS`），上下两套标题；且原生图标长期是 Tauri 默认假图标（`icon.ico` 仅 390 B）。另查明：桌面/标题栏图标"没改过来"实为**装了旧包**——20:24 前的 exe 内嵌的还是旧图标（已用 ico 内 PNG 指纹在 exe 二进制中命中 1 次证明新 exe 嵌入了新图标），装新包 + 刷新 Windows 图标缓存（`ie4uinit -show`）即可 | 见 §8：`decorations:false` + `WindowControls.svelte` + `data-tauri-drag-region`（v1.6）。原生标题条整条消失，重复不复存在；桌面/任务栏/安装包图标统一为新 LOGO |
| **D-37** | **P1 可用性** | **切英文后桌面顶栏撑爆**：英文文案比中文长（`Health check`/`Password generator`/`Import`），顶栏全展开需 ~1100px，默认窗宽 1100 / 实测 1081 装不下 → tab 文字折行（"All items" 两行）+ **整页横向滚动条**。根因：桌面顶栏**没有任何收缩策略**，中文塞得下纯属巧合；且顶栏文本未锁 `nowrap` | 见 §6.9（v1.7）：①顶栏文本一律 `white-space: nowrap`；②新增两档桌面收缩——`900–1199px` 右区四钮收进「⋯」（复用移动端交互）、`768–899px` tab 再收成纯图标；`≥1200px` 才完整展开。各档需求宽（≈600 / ≈800 / ≈1100）均有余量 |
| **D-38** | **P1 信息架构** | **顶栏常用/低频动作混排**（客户实测裁定）：右区四钮把低频的「语言 / 导入」常驻顶栏，而 ⋯ 菜单里塞了生成器/语言/主题/导入/锁定五项大杂烩；窄窗收缩时**常用的生成器/锁定反被收起**。设置页分组也无频率层次（主题卡独占"通用"置顶，导入入口却在顶栏） | 见 §6.9（v1.8）：①顶栏右区只留 `密码生成`/`锁定`；②语言/主题移入设置「外观」组（语言改 中文/English 分段钮）、导入移入设置「数据」组（Modal 随迁）；③⋯ 菜单退役为移动端专用（仅 生成/锁定）；④桌面收缩档改按钮图标化（`.btn-text`），不再整体藏 ⋯；⑤设置页按频率重排：外观→安全→体检→同步→数据→设备→改密码→库文件 |
| **D-39** | P2 状态可视 | **已收藏项目的五角星仍是空心**：列表行与详情页的收藏星用同一个 outline 图标，选中与否毫无区分，扫一眼分不清哪些收藏过（客户截图反馈） | `Icon.svelte` 新增 `filled` prop（`fill: currentColor` 覆盖全局 `fill="none"`）；列表星恒实心（仅在收藏时渲染）+ 详情星 `filled={item.favorite}` 且选中态整钮转 `--pms-warning` 金色、补 `aria-pressed`（v1.8） |
| **D-40** | **P0 功能不可用（Android）** | **手机端扫码必报「发生内部错误」**：`AndroidManifest.xml` 未声明 `CAMERA` 权限，而 wry 的运行时 `requestPermissions` 对未在 manifest 声明的权限**必被系统拒绝** → `getUserMedia` 抛 `NotAllowedError` → 前端兜底 toast 笼统的 `err.internal`。电脑端摄像头可开但识别率低：jsQR 全帧解码 + 400ms 抓拍间隔，定焦前摄拍手机屏困难 | ① manifest 加 `<uses-permission android:name="android.permission.CAMERA"/>`（wry 0.57 授权链已通：onPermissionRequest → 运行时请求 → grant）；② PairScan 错误分类：`NotAllowedError/NotFoundError` → 专用可行动文案 `sync.camera_unavailable`，其余留 `err.internal` + console.error 留痕；③ 相机约束 `width/height ideal 1280×720`、抓拍 400→250ms；④ `decodeQrFromVideo` 中心裁剪 75%（jsQR 建议二维码与画面边缘留白，裁剪等效放大目标） |
| **D-41** | **P0 不可用（Android）** | **系统状态栏压住应用顶栏，汉堡按钮点不到**（客户真机截图：状态栏时间「23:04」与顶栏 ☰ 重叠）：`MainActivity.kt` 里 Tauri 模板显式 `enableEdgeToEdge()` → WebView 铺满全屏，而 wry 0.57 **不处理 window insets** → 状态栏悬浮于前端顶栏之上，抢占其点击热区 | `MainActivity.kt` 给 `android.R.id.content` 根视图挂 `ViewCompat.setOnApplyWindowInsetsListener`：按 `systemBars` insets 打 padding（top/left/right/bottom），把 WebView 推到系统条之内；返回原 insets 不消费，键盘 IME insets 继续下传。前端零改动（桌面 WebView2 不经过此路径，不受影响） |
| **D-42** | P1 体验 | **界面语言重启后丢失**：`ui.locale` 仅存内存，重启回退中文 | localStorage 键 `passwordms.locale` 持久化（try/catch 兜底），`setLocale` 写入（v1.8） |
| **D-43** | **P0 可诊断性** | **Windows GUI 无 stderr，配对诊断全部丢失**：`eprintln!` 在无控制台的 GUI 进程里被丢弃，配对失败只能看到前端笼统报错，无从取证 | `state.rs` 新增 `append_log()`：落盘数据目录 `passwordms.log`（>1MB 截断重建）；`sync_join` 失败与 pairing worker 的 completed/aborted 全部留痕（v1.8） |
| **D-44** | **P0 功能不可用（配对）** | **手机配对必败且报错误导**（客户真机：扫码报「文件读写错误」、粘贴挂 ~21s 后报「同步已中止」；Host 日志仅 `CoreError("ERR_IO")`）。回环测试（`pairing_loopback.rs`，127.0.0.1 全链路）通过 → 协议无错，根因在网络层四处叠加：①多网卡机器（WSL2/Hyper-V）UDP 选路探测只广播**一个** IP，选中手机路由不到的虚拟网卡即必败；②Android `EHOSTUNREACH` 在 stable Rust 折叠为 `Uncategorized` → 文案落到「文件读写错误」；③`TcpStream::connect` 失败一律折叠成 `SyncAborted` 且无超时（SYN 被静默丢弃要挂 ~21s）；④会话死后二维码仍挂着，Host 侧 io 错误无阶段信息 | ①`QRPayload` 新增 `ips: Vec<String>`（`serde(default)` 兼容旧码），`local_ipv4s()` 枚举全部非回环 IPv4、主选排最前，Joiner 逐个尝试（各 4s 超时）；②`connect_with_timeout` 保留 io kind（超时/不可达 → 专用文案 `err.network_unreachable` 等）；③`CoreError::Io` Debug 放出 `stage\|io:Kind`（server.rs 各阶段标注 hello_recv/accept_send/…），日志可定位断开点；④worker 结束时 emit `pairing://ended`，前端收二维码 + 提示「请重新生成二维码」（`sync.pair_ended`）；⑤配对页显示本机地址 + 防火墙放行提示（v1.9） |
| **D-50** | P1 生成器体验 | **符号集不可自选**（主人需求）：D-49 把符号池精编为 6 个安全符号是「一刀切」，主人要求「用户愿意选哪些，可以参与生成密码，把常用的列出来」 | `PasswordGenerator.svelte` 勾选「符号」后展示 **34 个常用符号芯片**（`- _ . , : + ~ ? ! * @ # $ % ^ & ( ) [ ] { } < > = \| ; / \ ' " \`），点击切换、选中态用 `--pms-accent` 底 + `aria-pressed`；核心层 `GeneratorOptions` 新增 `symbol_set: Option<String>`（`serde(default)` 兼容旧库/旧前端），`effective_symbol_set()` 去重并过滤为可打印 ASCII 非字母数字，空集回退默认精编集 `+-_.,:`。回归测试：自定义集 200×32 扫描 + 过滤/兜底断言（v2.0） |
| **D-51** | **P0 功能不可用** | **「导出保险库」必报「解锁失败，请重试。」**（用户实测）：导出卡片根本没有密码输入框，而 `exportVault()` 误把「修改主密码」卡片的 `oldPassword`（几乎总是空串）传给 `api.vault.exportVault(dest, oldPassword)`；后端 `repo.export_vault` 要先对**当前主密码**做 `unlock_check` 再 copy 库文件 → 空密码必 `UnlockFailed` → 前端 toast `err.unlock_failed`，报错误导用户 | ① 导出卡片导出按钮**上方**新增当前主密码输入框（`.set-row` + `.set-label` + `.pms-input set-ctl` + `type="password"` + `autocomplete="current-password"`；文案复用 `settings.change_password_old`「当前主密码」语义一致，`id="set-pw-export"` 避免与改密码卡片重复）；② `exportVault()` 改用独立的 `exportPassword`，**为空时不发 IPC** 直接 toast `settings.export_password_required`，成功后清空（v2.1） |
| **D-54** | P1 文案 | **导出确认文案误称「明文」**：`settings.export_confirm_body` 写「导出后文件将以明文形式保存到磁盘」，而实际导出是 `unlock_check` 通过后 `fs::copy` 的**字节级加密副本**（实测导出文件与本机库 sha256 相同、magic 同为 `PMSVAULT`）——事实错误且吓退用户，还漏了「mtime = 库数据最后写入时间」这一可感知行为 | 改为「导出的是整库的加密副本（非明文），用于备份或迁移；可在锁屏页用『从备份恢复』导入。文件的修改时间为库数据的最后写入时间。」（zh/en 同步，v2.2） |
| **D-55** | **P0 功能闭环缺失** | **导出的备份全 app 无导入通道**：用户把库导出后换机/误删，没有任何界面能从备份恢复——备份只能靠手工替换 `%APPDATA%\com.passwordms.app\passwordms.vault` | 锁屏页新增「从备份恢复」入口（D-55）：core 层 `restore_backup_from(src, dest)`（magic 校验 + **恢复前整库帧流完整性校验**——尾部截断/遗留尾料一律拒绝 `corrupt_vault_backup`，杜绝「restore 成功但记录静默丢失」+ `fs::copy` 保留 mtime）+ 3 例回归测试（原密码解锁且条目数一致 / 非 vault 文件拒绝 / 错主密码 UnlockFailed）；src-tauri `restore_backup` 命令（须锁定态、覆盖前留 `.bak-<unix_ms>`、不自动解锁）；前端 dialog 选 .vault → 警告确认 → 用密码框的值走既有 unlock 流程（v2.2） |
| **D-59** | **P0 功能不可达** | **附件功能前端零入口**（#530 真机走查发现）：后端 `import_attachment` 命令、core 层校验（≤20 MB）、D-53 blob 同步、`AttachmentView` 详情渲染全就绪，但列表「新建」区只有登录/笔记两个按钮，`api.keydocs.importAttachment` **全项目零调用**——F-13 密钥文档（附件）从上线起不可达 | 列表头新增第三个「添加附件」按钮（`paperclip` 图标，zh `添加附件` / en `Add attachment`）：点击 → 系统文件对话框（单选）→ `import_attachment` 导入成功即建条目 + `vault.load()` 刷新 + 选中新条目（**不进编辑器**；标题默认取文件名含扩展名，与 core 层空 title 回退语义一致）；对话框取消 → 无动作无 toast；IPC 失败（含超限 `ERR_ATTACHMENT_TOO_LARGE`）→ 统一错误 toast。流程逻辑抽 `src/lib/attachment-import.ts` 纯逻辑层（守卫/取消/成功/失败 4 分支有单测守门）+ ipc-contract 补 `import_attachment` 双侧在册断言（v2.4）**——v2.5 起该入口按 D-60 回退：附件改依附父条目，入口移入详情页附件区（见 §5.4 AttachmentView 行）** |
| **D-75** | **P0 功能形同虚设** | **配对成功后会话码立刻消失，两屏核对从未可用**（主人真机）：手机扫码成功 → 手机端弹「请核对电脑上的会话码」，而**电脑屏的配对面板在数据库发出 `completed` 的同一瞬间已收起**，会话码无处可看；重新生成二维码 → 新会话、新码，永远差一步。D-69 的两屏核对（防中间人）**上线即不可用** | 按载荷分流（`nextPairingState`，纯函数有单测）：`completed` **保留** `pairing` 并置 `pairCompleted`，面板转为**成功态**（无二维码、大字会话码、核对提示、「完成」按钮）；`aborted`/未知 清屏并提示重新生成。详见 §5.7.5（v2.13） |
| **D-81** | **P0 数据丢失错觉** | **分组视图下新建条目「保存就消失」**（#530-W3 走查，主人实测 v1.2.10 桌面）：选中分组 → 新建登录/笔记 → 保存 → 编辑器关闭、列表没有、详情区空白。**两层叠加，条目其实没丢（在根目录）**：① `ItemEditor.svelte:34` 新建时 `folderId` 恒 `null`，**不预填当前选中分组** → 条目存进根目录；② `vault.load()` 按 `selectedFolderId` 过滤 → 刚存条目不在返回列表 → `selectedItem` getter 找不到。触发条件 = 选中了分组再新建（`selectedFolderId = null` 时一切正常，故 §② CRUD 首次走查才暴露） | ① 编辑器预填 `vault.selectedFolderId`（编辑路径不变）；② store 硬保证「保存成功的条目必须立刻可见且选中」：`createItem`/`updateItem` 成功后条目不在当前过滤列表 → 按纯函数 `save-visibility.ts::revealFilterAfterSave` 回落（只清藏住它的过滤位）并重拉、保持选中；连带 `ItemList` 搜索框经 `queryEpoch` 与 store 同步（防迟到防抖写回）。详见 §5.4.1（v2.15） |
| **D-83** | **P0 功能不可用** | **#531 拖拽松手结算全部静默 no-op**（主人真机 v1.2.13 桌面实测，发布当晚）：拖条目/分组「有边缘动画但没有拖动」——插入指示线（`drop-above/drop-below`/`drop-hover`）拖拽期间实时渲染正常，但松手后排序不动、跨分组不动。**根因是结算时序**：`dnd.svelte.ts` 的 `finish()` **先** `drag.end()`（把共享 `drag.state` 清成 null）**再** `callbacks.onDrop()`，而两个消费端（`ItemList.handleItemDrop:134` / `FolderSidebar.handleFolderDrop:108`）都在 onDrop **同步段首行**读 `drag.state` 取投放目标 → 恒为 null → 条目排序钉住 / 跨分组移动 / 分组排序三类投放全部落空且无任何报错。`onCancel` 路径不调 onDrop，不受影响 | 结算时序抽成导出函数 `finishDrag(draggedId, onDrop)`——**先 onDrop 后 `drag.end()`**（注释写明顺序不可交换），控制器 `finish()` 只调它；`end()` 顺带补 x/y 复位；新 `src/lib/dnd-settle.test.ts` 3 例防回归（onDrop 时目标仍在 / 回调返回后全清空 / x-y 复位），前端 253→256 例（v2.16.1） |

---

## 8. 自绘标题栏（decorations:false，v1.6）

> 起因（D-36）：原生标题栏的图标 + `PasswordMS` 与页面内顶栏的品牌标 + `PasswordMS` **上下重复**，观感怪。
> 主人裁定：**去掉原生标题栏**，右上角三钮与窗口拖动自己实现。

- `src-tauri/tauri.conf.json` 主窗口加 **`"decorations": false`**；`resizable` 保持 `true`
  （tao 在 Windows 上对无边框窗口仍做边缘命中测试，可拖边缩放；**此项必须真机验收**）。
- `src-tauri/capabilities/default.json` 新增：`core:window:allow-minimize` / `allow-toggle-maximize` / `allow-close` / `allow-start-dragging`。
- **窗口控制**：`common/WindowControls.svelte`（最小化 / 最大化·还原 / 关闭），46×40 命中区，
  悬停 `--pms-bg-2`，**关闭钮悬停转 `--pms-danger` + `--pms-danger-ink`**（与 Windows 习惯一致）。
  安卓上**整个不渲染**（UA 判 `Android`）—— ⚠️ 不能改用 `<768px` 媒体查询：桌面窗口缩到 360px 时
  若按钮也消失，窗口就关不掉了。
- **拖动区** = 各屏头部容器挂 `data-tauri-drag-region`（Tauri 运行时内置处理，**双击即最大化/还原**）：
  `MainLayout` 的 `.topbar`、`LockScreen` 的 `.lock-screen` + `.win-chrome`、`CreateVaultWizard` 同款。
  该属性只在「点中的正是带属性的元素」时生效，子级按钮/输入框不受影响。
- **顶条 `.win-chrome`**（锁屏 / 建库向导）：`position:fixed; top:0; left:0; right:0; height:40px`，
  右对齐放 `ThemeToggle` + `WindowControls`，背景透明（底下就是页面背景）。
- `WindowControls` 在主界面**必须是 `.topbar` 的直接子级、且排在最后**——绝不能塞进 `.topbar-right`：
  那条在 `<768px` 会被 `display:none`，而桌面窗口缩窄时恰恰最需要关闭钮。
  右对齐靠既有单数 `margin-left:auto`（桌面 `.topbar-right` / 移动 `.topbar-more-wrap`，同一时刻只有一个可见）。
- **品牌标单一事实源**：`common/Logo.svelte`（A · 盾与钥匙孔）与应用图标同一份矢量；
  改形状只改它一处，再跑 `npx tauri icon` 重出全套图标。

## 9. 验收清单

- [ ] `npm run test` 全绿（含 i18n 键位校验；新增 key 已同步全部四个字典 zh-CN / zh-TW / en-US / th）
- [ ] `npm run check`（svelte-check）零 error
- [ ] `npm run check:css`（`scripts/check-css-contract.mjs`）**0 FAIL**
- [ ] `npm run build` 成功
- [ ] **暗色与浅色两套都截图检查**（用浏览器打开 `dist/`，不依赖 Tauri）
- [ ] 解锁页与创建页：**输入框是一行**，眼睛在最右端；输入框高度正常（≈42px）
- [ ] 点眼睛：**星号→明文**时图标从"带斜杠"变"睁眼"（语义方向正确）
- [ ] 两页的 label 与 placeholder 文案**不相同**
- [ ] 确认主密码框与主密码框**外观同构**
- [ ] 全局搜索无残留旧类名：`.field` / `.icon-btn` / `.btn`（无前缀那批）已全部清除
- [ ] **D-30** 密码框内**只有一个眼睛**（原生的 `::-ms-reveal` 已关掉）
- [ ] **D-31** 点任意已保存条目，右侧**立即切到详情**；**点过"新建笔记"之后再点条目，也必须切过去**（回归重点）
- [ ] **D-32** 原生标题栏颜色**跟随应用主题**，标题栏与内容之间无硬切缝；切到"浅色"时标题栏也变浅
- [ ] **D-34** 生成器能从**两个入口**打开（密码框右侧骰子图标 / 顶栏「生成密码」）；位数可自定义；**四类字符全不勾时生成按钮禁用**
- [ ] **出包**：exe 三条硬验证通过（产物比源码新 · 新哈希名在包内且旧哈希名消失 · 体积门禁 EXIT=0）
- [ ] 无任何外部资源引用（`grep -r "http" src/` 只应命中 schema 或注释）
- [ ] **D-35** 移动端（390×844 视口）：主界面 `documentElement.scrollWidth ≤ 390` 且无横向溢出元素；底部导航 5 个 tab 可切换且与顶栏行为一致；分组抽屉可开、可点遮罩关、选分组后自动关；点列表条目进入详情屏、返回箭头回列表屏（单栏推进）；「⋯」菜单可开、点菜单外可关
- [ ] **D-36** 自绘标题栏（**真机验收，无头环境测不了原生窗口行为**）：窗口无原生标题条；顶栏/锁屏空白处按住可拖动窗口、双击可最大化还原；右上角三钮可用、关闭钮悬停变红；拖窗口四边可缩放；桌面窗口缩到 360px 宽时三钮仍在；锁屏与建库向导顶部同样有三钮；安卓 APK 里不出现三钮
- [ ] **D-37** 桌面顶栏收缩：切英文后，1100px / 1080px 窗宽下顶栏**不折行、整页无横向滚动条**；缩到 850px 时 tab 变纯图标；拉宽到 ≥1200px 右区恢复「图标+文字」；中文下 1100px 观感不变
- [ ] **D-38** 顶栏信息架构：桌面顶栏右区只有 `密码生成`/`锁定` 两钮（无语言/导入）；语言与主题在设置页「外观」组、导入在「数据」组且弹窗可用；设置页分组顺序为 外观→安全→体检→同步→数据→设备→改密码→库文件；移动端「⋯」菜单只剩 生成/锁定 两项
- [ ] **桌面端红线**（1100×720）：三栏布局（分组 240 / 列表 300 / 详情 flex）与移动端改造前**逐像素一致**；顶栏导航与右区按钮照旧、无底部导航、无汉堡按钮
- [ ] **D-60**（v2.5 已实现前端批）：附件改依附父条目——列表「添加附件」入口已撤销（回退 D-59 入口部分）；登录/笔记详情页附件区已上线（区头「添加附件」+ 附件行：文件名/MIME/大小 + 导出/移除，导出保留明文风险二次确认与待同步态，移除二次确认）；`AttachmentView` 已改造为附件区组件；流程逻辑 `runAttachmentImport(deps, itemId)` 改按父条目注入（守卫四分支单测照过）；i18n `item.new_attachment` 已删、`attach.add/remove/remove_confirm_*/section_title` 中英双份、`err.attachment_limit` 已补。**回收站父条目附件数徽标本批未做**（Trash 组件，随核批补）
- [ ] **D-61**（v2.6 已实现）：设置页「自动锁定」换档后**重启应用仍保持**（`get_auto_lock` 读回）；无操作达档位时**真的锁屏**（不是只弹 toast）；锁屏后再解锁可继续使用；安卓端切后台超过档位、回到前台**立即锁屏**，未超档则后台时间计入闲置；无「从不」档
- [ ] **D-63**（v2.7 已实现）：创建向导勾选行的「免责声明 / 用户协议」**可点击**且**点它们不会改变勾选状态**（判据：两个链接是 `label.pms-check` 的兄弟节点，`openLegal()` 只写弹窗状态；`src/lib/legal-ui.test.ts` 8 例 + 对抗实验「把链接塞回 label → 2 例变红」守门）；两份文档**有实质内容**（免责 6 条 / 协议 8 条，每条 1–2 段）；弹窗语言跟随 UI 语言切换；设置页「关于」显示**运行时版本号**（非硬编码）、作者 hengletime、MIT、项目主页可打开且过 `isSafeUrl` 白名单
- [ ] **D-66**（v2.9 已实现）：**设备可辨识 + 同步状态不串台**
  - **忙碌态隔离**（核心判据）：设备页有 A、B 两台时点 A 的「立即同步」→ **只有 A 转圈并显示「正在同步…」**，B **保持「立即同步」文案、仅置灰不转圈**；期间 B 点不动（并发重同步被拦）；A 完成后两个按钮同时恢复可点。判定由 `syncButtonState()` 5 例单测守门（含「三台设备只有一台转圈」与「空字符串 id 不误命中」）。
  - **重命名**：点设备行铅笔 → 名称变输入框（初值 = 当前名，已聚焦全选）→ 改名 + Enter（或「保存」）→ success toast `sync.renamed`，行内名称立即更新；**重启应用 / 切页回来仍在**（后端持久化）。
  - **空名不可保存**：清空输入框 → 「保存」按钮 disabled；此时按 Enter 无任何请求（不发 IPC、无 toast）。
  - **超长不可保存**：粘贴 22 个汉字（66 字节 > 64 字节上限）→ 保存按钮 disabled + 就地红字提示 `sync.rename_too_long`；21 个汉字（63 字节）可正常保存。
  - **Esc 取消**：改名后按 Esc → 恢复原名、不发请求。
  - **一次只编辑一行**：A 行处于编辑态时点 B 行铅笔 → 只有 B 行变输入框（`editingId` 单一状态源，A 自动退出）。
  - **配对时间可见**：设备行副行顺序为 指纹 → **配对时间** → 上次同步，配对时间为格式化时间（`formatDateTime`）。
  - **本地昵称**：改名**不影响**对端手机上的设备名，也不改变「上次同步 / 待同步变更」任何计数（昵称只存本机设备表；不进 wire 由 `export_changes` 的 ITEM/FOLDER 白名单结构性保证，core 测试 `rename_touches_only_device_name` 断言 `last_sync_at` / `paired_at` / 指纹 / 共享密钥全不变）。
- [ ] **D-67**（v2.9 已实现）：**设备行「指纹」必须是真指纹，不得用 `device_id` 冒充**
  - **形式判据**：设备行「设备指纹」显示的是 **16 位小写 hex**（`sha256(对端长期身份公钥)` 前 8 字节），不是 36 位带连字符的 UUID。
  - **口径一致性**：手机端该值取自**二维码 `QRPayload.fp`**（长期身份指纹，D-69 修正；不再取临时公钥指纹）；电脑端自 **D-70**（v1.5.6）起取自 HELLO 的 `joiner_identity_pub`（同一算法 `sha256(pub) 前 8 字节`），老客户端或历史记录仍为空串，前端只负责如实显示。
  - **`device_id` 不再当指纹**：完整 UUID 只出现在指纹的 `title` 悬停提示里，副行不单独占一行。
  - **空指纹整行不渲染**：构造一条 `fingerprint` 为空串的配对记录（老记录无该字段时 `#[serde(default)]` 的结果，以及电脑端的手机行）→ **该行整行不渲染**，既不留空白、**也不回退显示 `device_id`**（D-69 改口径：回退 UUID 正是本条要消灭的行为）。
  - 判定收敛在 `hasSessionCode()`（非空判定）+ `fingerprintText()`（仅 `trim`，无回退分支），单测覆盖：正常 / 前后空白 / 空串 / 纯空白 / `null` / `undefined`。
- [ ] **D-69**（v2.9 已实现，修正 D-68 首版）：**配对两屏显示同一次会话的会话码，中间人核对可执行**
  - **电脑屏**：点「生成配对二维码」后，二维码下方出现「本次配对核对码」= `PairingDto.session_code`，**16 位小写 hex**，来源于 `SyncServer::session_code()`（`sha256(host_eph 公钥)`）。**手机连上之前就有值**（临时密钥在 `SyncServer::start` 一次生成）。
  - **手机屏**：`sync_join` 成功（出现「配对成功」toast）后，加入表单下方出现「电脑上的核对码」= 电脑的会话码 + 电脑设备名 + 核对提示；**之前不显示**（进门时 `lastPairSessionCode` 已清空）。
  - **两屏必然同值**：同一对设备配对时两屏**逐字相同**——两侧算的是同一把 `host_eph` 公钥（`Accept.host_pub` 就是它），不是「一般相同」。core 测试 `pairing_session_code::both_screens_show_the_same_session_code` 钉住。
  - **会话码 ≠ 设备指纹（硬）**：会话码每次配对都变（`session_code_rotates_but_device_fingerprint_is_stable` 钉住），因此**不得**把它当设备身份、不得在文案里叫「设备指纹」、不得写进 `PairedDevice.fingerprint`。
  - **缺失不显示空块**：`PairingDto.session_code` / `PairResultDto.session_code` 为空或缺失（老后端过渡期）时，核对块**整块不渲染**，不出现「核对码：」后面空白的半截 UI（`hasSessionCode()` 单测守门：正常值 / `null` / `undefined` / 空串与纯空白）。
  - **不一致的处置可见**：两屏都显示 `sync.session_code_hint`，文案里含「立即解除配对并重试」的具体动作；手机屏用 `.pms-hint.is-warning`（警示色），电脑屏用 `.pms-meta`（中性）。
- [ ] **D-71**（v2.11 已实现）：**Android 导出附件不再报「文件读写出错」**
  - **真机判据**：详情页附件行点导出 → 明文风险二次确认 → 系统保存对话框选位置 → **出现成功 toast**，且用系统「文件」App 打开该位置能读到原文件（大小与源一致）。
  - **不走文件系统 API**：`dest_path` 以 `content://` 开头时后端必须经 provider fd 写入（`src-tauri/src/content_uri.rs::write_bytes`，`OpenOptions` read=false + write=true + **truncate=true** → `"wt"`）。**判据：文件比同名旧文件短时不得残留尾部旧字节**（不 truncate 的典型症状）。
  - **桌面不受影响**：非 `content://`（Windows 任意路径）仍走 `std::fs::write`，导出结果与 v1.2.4 一致。
  - **读侧同源**：Android `import_attachment` 的 `content://` 源码同样经 `read_to_bytes`（上限 `MAX_ATTACHMENT_BYTES` + 1 字节，超限 `ERR_ATTACHMENT_TOO_LARGE`，不得先整份读进内存）。
  - **capabilities 不得改动**：Rust 侧直调插件 API，不经 IPC 权限层。
- [ ] **D-72**（v2.11 已实现）：**「取消不是错误」唯一口径 + 导入格式说明与 CSV 模板**
  - **取消安静**（三处同判）：附件导出 / 导出保险库 / 下载模板，在保存对话框点取消 → **无 toast、无写盘、无控制台未捕获 rejection**（`vault-export` 那条历史上是 unhandled rejection，`runVaultExport` 必须**正常 resolve** 且 `invoked === false`）。
  - **失败必红**：对话框确认后写盘真失败（如磁盘只读）→ error toast，文案取 `toAppError(err).messageKey`，**不得被 catch 吞掉**（`ImportWizard` 那条历史上是空 catch）。
  - **判定单点**：三处一律走 `src/lib/save-dialog.ts::runSaveToDestination`，组件内**不得**再出现 `catch {}` 或 `dest === null` 判断。try 里**只放对话框调用**——取消时 `write` **一次都不得被调用**（单测钉住）。
  - **空串按取消**：`typeof dest !== 'string' || dest.length === 0`，不只判 `null`。
  - **导入面板说清格式**：格式单选下方常显 `import.supported_hint`（`.pms-meta`）+ `import.template_hint`（`.pms-hint`），再下面是 `.pms-btn.is-ghost` 的「下载 CSV 模板」按钮；**说明出现在解析按钮之前**，且不随格式切换隐藏。
  - **模板可导入**：下载得到的 CSV **直接喂回本应用必须 0 跳过**（`total == 2` / `items.len() == 2` / `skipped == 0`），表头 10 列与 `KNOWN_COLUMNS` 逐字同序，示例行**不得溢出到 `custom_fields`**——全部由 `crates/passwordms-core/tests/import_template.rs` 锁死。
  - **模板内容不在前端拼**：固定取 `passwordms_core::import::template::CSV_TEMPLATE`。
- [ ] **D-73**（v2.12 已实现）：**设置页五个症状全部消失**（**两处独立根因**：④ 及之前是 `$effect` 首行深拷抛错导致其后全哑；⑤ 是窄屏规则未限定适用范围。两者同轮发现、**不同根因**，修好深拷不会让⑤自动消失）
  - **根因判据（结构性）**：`Settings.svelte` 的 `$effect` 里 `draft` 的深拷**只允许** `$state.snapshot(settings.value)`。全仓（`src/**/*.{svelte,ts}`）**不得出现** `structuredClone` 的调用形态——对 `$state` 代理必抛 `DataCloneError`，而抛在 `$effect` 首行会让同一 `$effect` 内**后面所有逻辑静默不执行**（`src/lib/state-clone-guard.test.ts` 两例守门：扫描面有效性 + 零命中）。
  - **症状① 版本可见**：「关于」分组显示**真实版本号**（如 `1.2.7`），不是 `—`。
  - **症状② 库文件卡片有内容**：「保险库文件」卡片显示**路径 + 大小**两项非空（路径等宽 `.set-mono` 可折行），且**标题下方有说明行** `settings.vault_file_hint`（回答「这个文件是干什么的」），不再只有标题。
  - **症状③ 自动锁定档位真实**（客户尚未发现的隐藏症状）：把档位改成 **15 分钟** → 重启应用 → 设置页仍显示 **15 分钟**（缺陷期为恒显示 5 分钟）；改回 **1 分钟** 同样成立。判据是「显示值 == 库里 `auto_lock_minutes`」。
  - **症状④ 失败不再伪装成空**：构造库文件信息读取失败（后端返回错误）→ 卡片显示 `settings.vault_file_failed`（**有一行字**），**不得**是空白卡片；且此时版本号与自动锁定档位**仍正常显示**（逐块失败隔离的回归锚点）。
  - **失败隔离判据（可单测）**：`loadSettingsPageSide` 中任一 load reject 时，其余两项**必须仍有值**；`fileInfoFailed` / `autoLockFailed` 成功路径必须为 `false`。`src/lib/settings-page.test.ts` 5 例（三者全成功 / 库文件失败 / 版本失败 / 档位失败 / 档位返回非有限数）。
  - **导入按钮文案消歧**：按钮文案为「选择要导入的文件」/ "Choose a file to import"（不再是「选择导出文件」——本应用导出的是 `.vault` 加密备份，不从该入口导入）。
  - **「预览」可解释**：未选文件时按钮**可点**，点击出现 `import.choose_first` 提示（toast），**不得**再「置灰且无任何说明」。
  - **症状⑤ 手机「关于」组排版不散乱**（客户 1.2.6 真机截图追加）：390px 下「作者」与 `hengletime` 必须**同一行两端对齐**（标签左、值右），**不得**被拆成上下两行左对齐；「许可证 / MIT License」同理；三个按钮（项目主页 / 免责声明 / 用户协议）必须**横向排布**（必要时换行），**不得**被拉成三条满宽竖排。1100px 桌面下**逐像素不变**。结构判据由 `src/lib/settings-row-type-guard.test.ts`（8 例）锁死：恰好 3 条 `.is-info` + 1 条 `.is-actions`、全文件仅此 4 条 `is-*`、覆盖规则在同一 `@media` 块内且位于 `.set-row` 之后、媒体块外无 `is-*` 规则（⇒ 桌面不变）、无 `:has(`。
  - **症状① 在手机上也成立**：390px 下「关于」第一行显示**真实版本号**（如 `1.2.7`）而不是 `—` —— 与症状① 同源同判据，窄屏不额外退化。
  - **档位失败有出口**：`autoLockFailed = true` 时下拉旁必须出现 `settings.auto_lock_failed` 一行字（否则「5 分钟」会被误读成真实设置）。
- [x] **D-75**（v2.13 已实现）：**配对成功后会话码留在电脑屏上，两屏核对第一次真正可做**
  —— **2026-10-22 真机实测通过（v1.2.10）**：主人重新配对时电脑端保留核对码
  - **核心判据（时序）**：手机扫码成功后，**电脑屏不得收起面板** —— 面板须转为「配对成功（待核对）」态，里面仍是**本次会话**的会话码；此时手机屏的核对块也正好出现，两者逐字相同。
  - **结构判据（可单测）**：`pairing://ended` 的载荷必须经 `nextPairingState()` 翻译；`completed → { clearPairing: false, completed: true, ended: false }`；`aborted`/未知 → `{ clearPairing: true, completed: false, ended: true }`。`src/lib/pairing-state.test.ts` 16 例守门（纯函数语义 / handler 先算后清 / 组件分支存在且优先于二维码分支）。
  - **成功态约束**：`pairCompleted && pairing !== null` 时**不渲染二维码**（已扫过，留着会让人以为还能再扫），显示「配对成功」+ `sync.pair_completed_hint` + 会话码（`hasSessionCode()` 判空后）+ 主按钮「完成」（`sync.endPairing()`）。按钮文案 `sync.pair_done`。
  - **退出路径**：点「完成」/ 重新生成二维码 / 取消配对 / 锁定，四条路都必须让 `pairCompleted` 回到 `false`（否则下一轮二维码旁边会挂着上一轮的成功提示）。
  - **失败态不回归**：`aborted` 仍清屏 + 提示 `sync.pair_ended`「请重新生成二维码」。
  - **D-140（v1.4.19）**：`completed` 分支此前只更新配对面板，设备列表/冲突列表原地不动（主人的实测原话：「我看到电脑上没有一个已配对设备，状态是从未同步」）——现补齐 `vault.load()` + `sync.loadDevices()` + `sync.loadConflicts()` 三件套刷新，守门见 `pairing-state.test.ts`（completed 分支必须含三件套调用）。不改布局，只补数据刷新。


### 6.14 TOTP 密钥入库校验与展示错误态（D-97，v2.24）

**症状（主人 2026-10-25 实测，v1.2.19）**：新建登录条目，「动态口令」填 `qwer242411321`（随手测试串）。详情页「动态口令」行只剩倒计时在跳（29 秒 → 归零 → 重来），验证码区域**永远空白**；倒计时归零时、以及**每次切回该条目**都弹一条「输入无效。」toast（切几次堆几条）。

**根因（两处缺口叠加）**：

| 层 | 缺口 |
|---|---|
| 编辑器输入端 | TOTP 字段保存前只做 `trim()`，**零校验**——任意字符串都入库。`1` 不在 Base32 字母表（A-Z、2-7）内，Rust 侧 `base32::decode` 必失败（`Validation("totp_secret_invalid")`）。同理 `0/8/9`、以及直接粘贴 `otpauth://` 整串链接（含 `:` `/` `?` `&`）都解不了。 |
| 详情页展示端 | 取码失败只管弹 toast：倒计时照转（纯前端数学，永远「正常」）、不进错误态、不停止重试——**每个 30s 窗口一次 + 每次切回条目一次**。 |

**修法（三层）**：

1. **编辑器入库前真校验（A）**：`save()` 里 `kind === 'login' && totp 非空` 时——先 `normalizeTotpInput(totp)`，再 `await currentTotp(secret)` 试算（调 Rust `totp_now`，**等价 base32 真解码**，前端不重复实现密码学）。失败且 `ERR_VALIDATION` → `totpInvalid = true`：行内红字 `err.totp_invalid`（**点名合法形态**：「字母 A-Z、数字 2-7，不含 0/1/8/9，或直接粘贴 otpauth:// 链接」——只说「输入无效」用户不知道改什么）+ `aria-invalid` + `totpInput.focus()` + **阻止保存**。**环境类错误（非 ERR_VALIDATION）放行**原保存流程——不因 IPC 故障卡死编辑器。草稿 `totp_secret` 取**校验后**的 `totpSecret`（旧版直接读原始输入的路径已删）。
2. **otpauth 链接自动提取（C）**：`src/lib/totp.ts::normalizeTotpInput`——`/^otpauth://///i` 命中即 `new URL` 解析取 `secret` 参数（网站两步验证设置页默认复制格式，现在直接粘就行）；缺 `secret` 参数或解析失败原样返回（交给试算拦截）。
3. **详情页错误态（B）**：取码 catch → `totpInvalid = true`（toast **只弹一次**）→ `tick` 开头 `if (cancelled || totpInvalid) return` 停止重试循环 → 行内渲染 `err.totp_invalid_detail` 红字、**停显倒计时与验证码**。成功取码/切换条目均复位。**错误必须是可见的一行字**——不渲染 = 把失败伪装成「本来就没有」（D-73 教训同源）。

**存量坏数据处理**：本修复不自动清洗已入库的非法 secret（展示端错误态已明确指路）；用户编辑该条目重新保存时，入口校验会要求先修正——届时才能通过保存。

**守门**：`src/lib/d97-totp-guard.test.ts` 13 例——normalizeTotpInput 5 例（原样 / 提取 / 大写 scheme+空格 / 缺参数 / 非链接不误伤）、主例回归（`qwer242411321` 必须 `isValidBase32 === false`）、编辑器结构断言 3 例（校验顺序 / 草稿取校验后值 / 行内错误不静默）、详情页结构断言 3 例（停止重试 / 错误行可见且错误分支无倒计时 / 切换复位）、i18n 两键双语齐备 1 例。

- [ ] **D-97**（v2.24 已实现）：**TOTP 三层守门**
  - 编辑器：非法密钥（含 0/1/8/9、otpauth 整串、空串变体）**保存被拦**，行内红字点名合法形态并聚焦字段；合法密钥与 otpauth 链接照常保存（链接自动提取后入库的是 secret 本体）。
  - 详情页：存量坏密钥 → 一条错误 toast + 行内「动态口令密钥无效，请编辑条目修正」+ 倒计时停显 + 不再重复弹窗。
  - i18n：`err.totp_invalid` / `err.totp_invalid_detail` 双语齐备；zh 文案必须点名 Base32 字符范围。

### 6.15 强度评分改信息熵（D-100，v2.25）

**症状（主人 2026-10-25 实测）**：生成器里拖长度滑块，质量判定（弱→强）纹丝不动。

**根因**：`StrengthMeter.scoreOf` 旧公式 = `字符类数 + 长度加成（≥12 位 +1、≥20 位 +1）`，再 `Math.min(4, base)` 封顶。4 类全开时 base 起步就是 4 → **封顶把长度项整个吞掉**，任何长度都「很强」；3 类时长度也只在 12/20 两个边界点起效。

**修法**：评分改为**信息熵估算**——`bits = len × log2(字符池)`，池按实际出现的字符累计（小写 26 / 大写 26 / 数字 10 / 符号 33），阈值 `<40` 弱 / `<60` 一般 / `<80` 强 / `≥80` 很强。实现抽到 `src/lib/strength.ts`（组件零逻辑，可真单测）。

| 场景（生成器） | 旧评分 | 新评分 |
|---|---|---|
| 4 类 6 位（≈39 bits） | 很强（封顶） | 弱 |
| 4 类 8 位（≈52 bits） | 很强 | 一般 |
| 4 类 10 位（≈66 bits） | 很强 | 强 |
| 4 类 13 位（≈85 bits） | 很强 | 很强 |
| 纯小写 8 位（≈38 bits） | 弱 | 弱 |
| 纯小写 20 位（≈94 bits） | 强 | 很强 |

**已知边界（文档化）**：熵估算假设字符均匀随机——对人类口令（词典词组合、键盘序列）会**高估**，与旧公式同等局限；本指示仅提示不强制（U6 裁定不变），主密码强度确认流程不受影响。

**守门**：`src/lib/d100-strength.test.ts` 5 例——典型锚点（4 类 6/8/10/13 位 = 1/2/3/4）、长度单调不减且 6→16 位至少升 2 档、纯小写 8 位弱 / 20 位很强、空串 0、组件源码必须引用 `lib/strength` 且不含旧公式。

- [ ] **D-100**（v2.25 已实现）：**强度评分 = 字符池 × 长度的熵**
  - 生成器 / 编辑器 / 主密码向导三处共用同一 `StrengthMeter`，拖长度逐档可感知；
  - 文档化高估边界；不改变任何强制校验（U6）。

### 6.16 体检重复密码分组显示（D-99，v2.26）

**症状（主人 2026-10-25 实测）**：体检报告「重复密码 6」，chip 区 6 个徽章一排铺开——看不出 6 条是**一组共用同一密码**还是**几组各用各的**；且其中 5 个 chip 显示裸 UUID 而非条目标题。

**根因（两处叠加）**：

| 层 | 缺口 |
|---|---|
| 后端 `health.rs` | 重复判定按密码分组后**立即拍平**进 `reused: Vec<String>`——分组信息出生即丢，UI 从数据结构上不可能还原「几组」。建议文案「有 N 条条目重复使用同一密码」也是拍平口径，多组时误导。 |
| 前端 `HealthCheck.svelte` | `titleOf` 从 `vault.items` 解析标题——它是**按当前筛选过滤后的列表**（分组/搜索/收藏），不在当前视图的条目解析不到 → 回退显示裸 UUID。 |

**修法（两层）**：

1. **后端分组结构**：`HealthReport` 新增 `reused_groups: Vec<Vec<String>>`——每组 = 共用同一密码的条目 ID 列表（≥2 条才成组）。确定性输出：组内按条目 ID 升序、组间按组内最小 ID 升序（HashMap 遍历序不稳定，不排则快照比对不可复现）。拍平视图 `reused` **保留**（统计卡与扣分逻辑零改动），不变量：拍平 groups 排序去重 = reused（测试锁死）。建议文案改「有 **G 组**条目重复使用同一密码（共 N 条）」。
2. **前端全量映射 + 按组渲染**：`run()` 里体检与全量条目 `Promise.all` 并行拉取（`api.items.list(null, false, undefined)`），建 `titleMap` 供 `titleOf` 查询——不再依赖当前筛选视图；重复区每组一个小框（`.health-group` 边框圆角）+「第 {n} 组」标签（`health.reused_group` 双语）+ 组内 chip。弱口令/超期区沿用单层 chip（它们无分组语义，但标题映射已随全量修复受益）。

**存量数据兼容**：字段为纯新增，旧版本读新报告只多一个忽略字段；同版本前后端一起发，无迁移。

**守门**：`src/lib/d99-health-groups.test.ts` 4 例（全量映射结构 / Promise.all 并行 / `reused_groups` 分组渲染 + 旧拍平路径已删 / i18n 双语齐备）+ `health_and_generator.rs` 2 例（单组形态 + 3+2 多组回归与拍平不变量）。

- [ ] **D-99**（v2.26 已实现）：**体检重复密码按组显示**
  - 「6 条重复」现在一眼可辨是一组还是多组；不在当前视图的条目显示真标题不再裸 UUID；
  - 建议文案按组数措辞；确定性输出（组内/组间升序）可快照比对。

### 6.17 搜索框一键清空（D-101，v2.27）

**症状（主人 2026-10-26 反馈）**：搜索词只能逐字符退格删除，长词麻烦——搜索框要一个 ❌ 一键清空。

**设计**：

- **渲染条件**：`query.length > 0` 才在 `.pms-input-group` 尾部渲染（flex 布局 input `flex:1`，按钮天然靠右）；空态不渲染、不占位。
- **视觉**：22px 圆形 hitbox、既有 `close` 图标 14px、默认 `--pms-faint`；hover = `--pms-danger` 图标 + `--pms-danger-soft`（红 10% 半透明，双主题自动适配）淡底。`aria-label` + `title` 双通道 `common.clear_search`（清空搜索 / Clear search）。
- **行为（防 D-81 冲突）**：点击 = ① 取消挂着的 220ms 防抖 timer（**必须最先做**，否则旧词随后 `setQuery` 写回搜索框）→ ② `query = ''` → ③ `void vault.setQuery('')`（与手输路径同源，走 `load()` 刷新）。**不推进 `queryEpoch`**——epoch 是 D-81 用来区分「外部重置（同步显示）」与「自己打字中（不动输入框）」的信号，自发清空推进它会误触发显示同步。

**守门**：`src/lib/d101-search-clear.test.ts` 5 例（空态渲染条件 / clearTimeout 先于 setQuery / 不碰 epoch / aria+title+close 图标 / i18n 双语齐备）。

- [ ] **D-101**（v2.27 已实现）：**搜索框一键清空**
  - 词非空出 ❌、一键清空即刷新列表；防抖先取消；可及性双通道。

### 6.18 四语言（繁體中文 / ไทย）+ 首启跟随系统语言（D-102，v2.28）

**需求（主人 2026-10-26）**：①程序在不同语言的电脑上安装使用，**首次启动跟随电脑语言**（非简体中文切英文）；②新增**繁体中文**与**泰文**。

**设计**：

- **首启检测（D-102）**：`readStoredLocale()` 仅当 localStorage **从未存储过语言**（全新安装）时检测 `navigator.language`（Tauri WebView 恒有），经纯函数 `mapSystemLanguage()` 映射：`zh-Hant*/zh-TW/zh-HK/zh-MO → 繁體`、其余 `zh-* → 简体`、`th* → ไทย`、`en* → English`、**未支持语言一律兜底 English**（主人口径「非简体中文切换到英文」）。老用户已存语言不受影响；`navigator` 缺失（Node 测试环境）落 `DEFAULT_LOCALE`。
- **四语言清单**：`LOCALES = ['zh-CN', 'zh-TW', 'en-US', 'th']`；`Locale` 联合类型扩四值；设置页语言钮四枚、显示名用母语书写（专有名词不翻译）：中文 / 繁體中文 / English / ไทย。
- **字典**：`zh-TW.ts` / `th.ts` 各约 250 键全真翻（繁体按台湾用语：軟體/網路/匯入匯出/建立/裝置/剪貼簿/登入/使用者名稱/QR 碼/資源回收筒）；键结构以 zh-CN 为唯一事实来源，`i18n.test.ts` 键一致性测试**从两语扩展为四语全比对**。
- **法律文本（A 案拍板）**：`legal-content.ts` 新增繁体/泰文两篇 × 2（免责 6 条 + 协议 8 条结构不变，`LEGAL_UPDATED` 不变）；守门测试扩四语言，另有「泰文文档必须含泰文字符」字形守门与跨语言串语粗判（简繁同形标题如「使用限制」属合法，逐条比对只在跨文字体系间做，简繁之间比文档标题）。
- **测试环境池**：`vite.config.ts` 固化 `test.pool = 'vmForks'`（2026-10-26 默认 forks 池 worker loader 出现与项目代码无关的状态异常，VM 池实测全绿后固化；详见 vite.config.ts 注释）。

**守门**：`src/lib/d102-system-locale.test.ts` 6 例（简体变体 / 繁体变体 / 泰语 / 英语 / 未支持语言兜底 / 大小写不敏感）+ `i18n.test.ts` 四语言键集一致 + 空串禁令 + `legal-content.test.ts` 四语言结构与字形守门。

**泰文母语审校（v2.30，D-104）**：泰国朋友审阅后两类修订——① Health 语境（体检页查密码安全，非人体健康）：สุขภาพ → ตรวจสอบรหัสผ่าน 语境，波及 `nav.health` / `tab_health` / `health.title` / `health.run` / `health.score` / `health.good` / `settings.group_health` 七键；② 生成器命名从「ตัวสร้างรหัสผ่าน」（生成器）简化为「สร้างรหัสผ่าน」（泰文软件惯例）。另采纳 5 处润色（รูปลักษณ์ / เปิดโปรแกรม / 单位标注 / อัตโนมัติ / stale_days 语义补全），并按语境**保留**通用短形（บันทึก / ซิงค์ / สว่าง·มืด / แข็งแรง）。键集零变化。

- [ ] **D-102**（v2.28 已实现）：**四语言 + 首启跟随系统语言**
  - 全新安装 navigator.language 映射四语言、未支持兜底英文；老用户已存语言不受影响；设置页四枚语言钮。

### 6.19 详情页类型徽章防挤压（D-103，v2.29）

**症状**：手机端条目名称太长时，详情页标题右侧「登录/笔记」徽章被挤成逐字换行竖排（「登」上「下」）。

**根因**：`ItemDetail.svelte` 头部 `.detail-titles` 为横排 flex（`h2` 标题 + `.pms-badge` 徽章）。`h2` 虽写了 `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`，但 **flex 子项默认 `min-width: auto`**——最小宽度被内容撑到全宽，`h2` 不收缩、ellipsis 永不触发，剩余空间全被吃掉，徽章宽度不足时文字逐字折行。

**修法**（scoped，不动全局 `.pms-badge`）：

1. `h2` 加 `min-width: 0` —— 允许 flex 收缩，ellipsis 真正生效（长标题截断显示省略号）。
2. `.detail-titles :global(.pms-badge)` 加 `flex-shrink: 0` + `white-space: nowrap` —— 徽章永不被压缩、永不高换行。

**守门**：`src/lib/d103-detail-badge.test.ts` 2 例（源码断言 `min-width: 0` 与 `flex-shrink: 0` + `nowrap` 两条规则并存；源码读取走 `import.meta.glob('?raw')`，svelte-check 不认 `node:fs`）。

- [ ] **D-103**（v2.29 已实现）：**详情页类型徽章防挤压**
  - `h2` 可收缩截断；徽章禁压缩禁换行；桌面/移动端同一份 scoped 规则，行为一致。

### 6.20 外部审查修复（D-106，v2.32）

豆包外部审查（`docs/PasswordMS-审查报告-2026-10-27.md`，58 条）经逐条核实后，涉及 UI/前端的修复：

| # | 审查编号 | 修复 | 位置 |
|---|---|---|---|
| 1 | 5.2-1 | 窗口三钮 aria/title 入语言包（`common.minimize` / `maximize_restore` / `close_window`） | `WindowControls.svelte` |
| 2 | 5.2-2 | TOTP 输入框 placeholder 入语言包（`editor.totp_placeholder`） | `ItemEditor.svelte` |
| 3 | 3.5-1/2 | `vault.load()` 请求序号守卫：过期响应不写状态 / 不 toast / 不复位 busy | `vault.svelte.ts` |
| 4 | 3.5-3 | 剪贴板到期清空失败 toast（`err.clipboard_clear_failed`） | `clipboard.ts` |
| 5 | 3.5-4 | 剪贴板 TTL 双层钳制 5–120（前端 onchange/保存 + 后端 clamp） | `Settings.svelte` + `settings_cmd.rs` |
| 6 | 3.5-5 | 启动状态查询失败显式化（`statusError` + 重试面板，不进创建向导） | `session.svelte.ts` + `App.svelte` |
| 7 | 3.5-6 | 拖拽 `clickSuppressed` 兜底复位（`setTimeout(0)`） | `ItemList.svelte` |
| 8 | 5.2-9 | 泰文日期佛历 DD/MM/YYYY（年 + 543） | `constants.ts` |

Rust 侧（容器掉电一致性 / 同步大小守卫 / 解锁统一化 / 配对水位 / resync 锁 / 剪贴板 TTL）见 `docs/02-arch.md` §3.14 D-106 段；core 守门 `d106_external_audit.rs` 3 例。

**不修项**（核实后维持原状，理由见汇报）：IPC 路径白名单（3.4-4，本地单用户威胁模型下为接受风险）、Rust 侧 auto-lock 兜底线程（3.4-6，跨层改动另行排期）、read_blob 错误码细化（3.1-10，新增错误变体牵动四语言映射）、workspace cargo test（Q3，windres 环境缺 DLL，属环境项）。

### 6.21 更新检查 + 审查余项 UI（D-107/D-108，v2.33）

**D-107 更新检查**（方案 B，主理人裁定：自动检查**默认关** + 手动按钮；只提醒不下载）：

- 位置：设置 → 「关于」卡片，版本行之下。纯逻辑抽 `src/lib/update-check.ts`（版本比较 / GitHub 应答解析 / 24h 节流全为可注入单测的纯函数），UI 只做编排。
- 结构：`自动检查更新` 开关行（checkbox，默认不勾）→ 一句说明（关=零网络请求；开=每天最多一次、不含用户数据）→ 状态行（检查中 / 已是最新 / 检查失败小字）→ 发现新版本时警告条 `发现新版本 v{version}` + `前往下载` 按钮（跳 GitHub Releases，走 open_url 白名单链路）→ `检查更新` 手动按钮并入既有 is-actions 按钮行（homepage 左侧）。
- 手动检查失败显式提示、自动检查失败静默（GitHub 不可达不该打扰用户）；自动检查查到过的新版本号暂存 localStorage，再进设置页直接显示提示。
- 零 Rust 依赖：WebView `fetch` 直连 API（CSP `connect-src` 显式放行 `https://api.github.com`），不加 HTTP crate（§8.1 上限 + 10MB 体积门禁）。
- 用户协议「数据与隐私」节四语言补披露句；设置页 is-actions 行 1 → 2（守门测试同步，见 `settings-row-type-guard.test.ts`）。
- i18n 新键（四语言）：`settings.update_auto / update_auto_hint / update_check_now / update_checking / update_uptodate / update_available / update_failed / update_download`。

**D-108 前端余项**：

| # | 审查编号 | 修复 | 位置 |
|---|---|---|---|
| 1 | 3.4-6 前端侧 | Rust auto-lock 兜底触发后：App.svelte 常驻监听 `autolock://locked` → 复位三个 store + 切锁屏（后端已锁定，不再发 IPC） | `App.svelte` + `auto-lock-event.ts` |
| 2 | 3.5-7 | 死命令 `sync_accept_pair` 双侧删除（命令面 59 → 58） | `ipc.ts` / `sync_cmd.rs` / `lib.rs` |
| 3 | 3.5-8 | `saveQuiet` 独立 `quietBusy` 标志（原复用 busy） | `settings.svelte.ts` |
| 4 | 3.5-9 | CSV 表头读取失败 toast（`import.header_read_failed`，原静默重置） | `ImportWizard.svelte` |
| 5 | 3.5-10 | 解锁后五路加载：stores 的 load 加 `silent` 参数（失败上抛不弹 toast）→ MainLayout `loadAfterUnlock()` allSettled + 失败立即整组重试一次 → 仍失败合并一条 `err.load_partial` | `MainLayout.svelte` + 三个 store |
| 6 | 3.4-8 | 库文件卡片显示文件名（`fileInfo.file_name`，不再暴露绝对路径）；四语言 `vault_file_hint` 「路径见下」→「文件名见下/檔名見下/ดูชื่อไฟล์」 | `Settings.svelte` / `types.ts` / i18n×3 |
| 7 | 3.1-10 | `err.attachment_not_found` 入四语言（remove_attachment 附件定位失败） | i18n×4 |

守门：`d107-update-check.test.ts` 9 例 + `d108-audit-guard.test.ts` 12 例（含 capabilities 无 opener、CSP 纵深指令、死代码双侧删除、四语言键与披露句齐全）。全量：vitest 46 文件 362 例 / check 0/0 / CSS PASS；core 225 例 / clippy 0 / fmt 过。

### 6.22 设置页复选框行窄屏回归修复（D-110，v2.34）

**症状**（主人手机实测 1.2.24）：设置页「同步」组与「关于」组的复选框（自动同步 / 启动时同步 / 自动检查更新）跑到对应文字的**下一行**——文字一行、复选框孤零零一块。

**根因**：§6.10（v2.12/D-73）定下的窄屏行类型纪律只登记了两种例外——纯信息行 `.is-info`、按钮行 `.is-actions`。复选框行是**第三种行类型**，既非控件行（无 `.set-ctl` 固定宽输入，不需要堆叠）也非信息/按钮行，却没标任何 `is-*`，被窄屏一刀切 `.set-row { flex-direction: column; align-items: stretch }` 误伤：`.set-label` 与 `.pms-check` 被堆成上下两行。D-107 新增「自动检查更新」行时沿用了裸 `.set-row`（继承同一缺陷），手机升级 1.2.24 后三处同时显形。

**修法**（对齐既有纪律，**不许用 `:has()`**）：

- 新增第三种行类型 `.is-check`：三个复选框行 markup 标 `class="set-row is-check"`；窄屏媒体块内 `.set-row` 之后覆盖回 `flex-direction: row; align-items: center; justify-content: space-between`（文字左 / 复选框右，同桌面）。桌面 ≥768px 基础 `.set-row` 本就是横排，**零桌面规则、逐像素不变**。
- 守门测试 `settings-row-type-guard.test.ts` 扩到 10 例：is-check 共 3 条、覆盖规则在同一媒体块内且位于一刀切之后、窄屏规则含 row + space-between 且无 stretch/column、媒体块外无任何 `.set-row.is-check` 规则；标记行总数 7 → 10。
- 教训入册：**新增设置行必须先归类行类型**——控件行（裸）/ 信息行（is-info）/ 按钮行（is-actions）/ 复选框行（is-check），四类穷尽，别让「第三种行」漏网。

守门：`settings-row-type-guard.test.ts` 10 例全绿；全量 vitest / check / CSS 三门复跑通过。

### 6.23 core 层文案本地化——UI 语言全链跟随（D-112，v2.35）

**症状**（泰国朋友真机实测）：泰文 UI 下健康检查「建议」区显示中文（「密码健康状况良好，继续保持。」）。全仓排查出同病根三处：`health.rs` 4 条建议、冲突副本标题 ` (冲突副本)`、CSV 导入模板示例行——全是 Rust core 硬编码中文。

**修法**（架构裁定：**core 只出数据，前端出文案**，与 D-102 i18n 架构对齐）：

- **健康建议**：`HealthReport` 移除 `suggestions` 字段；`HealthCheck.svelte` 以 `$derived.by` 按 weak / reused_groups / stale 计数组装建议（`health.sug_weak` / `sug_reused` / `sug_stale`，皆空用既有 `health.good`），四语言字典同加。UI 外观零变化，仅文案来源换了。
- **冲突副本后缀**：仲裁「两者都留」的副本标题后缀改由前端传 `conflict.copy_suffix`（四语言： (冲突副本) / (衝突副本) / (conflict copy) / (สำเนาข้อขัดแย้ง)）。**存量副本标题不动**（数据非 UI）。
- **CSV 模板**：「下载 CSV 模板」产出的示例行随 UI 语言（`import.tpl_*` 5 键），表头与引号转义示范结构不变；泰文用户拿到泰文模板。
- 教训入册：**Rust 层禁止出现任何用户可见句子**——core 报错用错误码/键（既有 `messageKey` 机制），展示文案一律前端 i18n；新增 core→UI 文本通道时先问「这句谁翻译」。

守门：core `tests/import_template.rs` 参数化（中文基线 + 泰文双跑全量契约）、`template.rs` 单测（引号/换行注入拒绝）；core 34 组全绿、clippy 0 告警；前端三门绿。**D-112 需两端同版本升级**（`resolve_conflict` 前后端签名联动）。

### 6.24 快速解锁 UI（D-113 P2 / `docs/08`，v2.36）

两处新增，都在既有视觉体系内，**不新造控件样式**。

**① 解锁页（`LockScreen.svelte`）**：主「解锁」按钮**下方**加一枚 ghost 块按钮「使用 Windows Hello 解锁」（`lock.biometric_unlock`，图标复用既有 `unlock`）。

- **显示条件严格**：`biometric_status` 返回 `availability === 'available'` **且** `state === 'ready'`。`stale` / `corrupt` / `absent` / 平台不可用一律不渲染——失效封印点了只会弹一句「已失效」，反而像按钮坏了；重新开启的入口在设置页（那里能看到具体原因）。
- 位置语义：与主解锁按钮同组（`margin-top: .5rem`），与下方「创建新保险库 / 从备份恢复」拉开，避免被读成同级的次要入口。
- 忙碌态复用 `Spinner` + `lock.biometric_waiting`（Hello 弹框可能停留数十秒，必须让用户知道在等什么）。
- 失败提示**不折叠**（与 A-05 的密码解锁相反，理由见 `docs/08` §10）：取消 → 静默不弹；已失效 → 弹具体原因并**重查状态**（按钮随之消失）；需主密码 → 引导语且**不**点亮密码框的红色「解锁失败」。

**② 设置页新增「快速解锁」卡片（`Settings.svelte`）**：位置在「安全」之后、「体检阈值」之前。

- 独立卡片而不是塞进「安全」分组：它是**立即生效的动作**，不归底部「保存」按钮管；混进安全卡片会让用户以为改完要按保存。
- 行结构：状态行标 `.set-row.is-info`（纯信息行，窄屏不堆叠，见 §6.10 / v2.12 纪律）——左「Windows Hello 快速解锁」，右状态文字 `.bio-state`（`text-align: right; max-width: 62%`，**不套 `.set-ctl`**，那 160px 固定宽会把「主密码已修改，快速解锁已失效。」挤成竖条）。
- 状态文案四态：`已开启（{date}）` / `未开启` / `配置已损坏，请关闭后重新开启。` / **五种**失效原因各一句（`bio_state_stale_password` / `_vault_key` / `_enrollment` / `_platform_key_reset` / `_tampered`）。第五种由 D-127 加入：平台保护密钥被重置（TPM 清理 / 系统更新 / 重装）与「密文被篡改」是两件事，前者重新开启一次就好、后者才该让人警惕，混用一句「被篡改或损坏」会让用户以为自己在被攻击。
- 下方两行说明（`.pms-hint`）：功能说明 + **风险说明**（能拿到本机 Windows 登录凭据者可绕过 Hello）。平台不可用时追加一行红字（`is-danger`）+ 开启按钮置灰。
- 开启流程：点「开启」**原地展开**一个主密码输入框（`set-bio-pw`，裸 `.set-row` 控件行，窄屏正常堆叠）+ 确定/取消（`.bio-actions` 横排）。**不弹 Modal** —— 这是一个两字段动作，弹层反而更重。
- 关闭流程：`ui.confirm` 二次确认后直接删封印，**不要求主密码**（降级操作、且忘密码的用户必须能自救）。

i18n：新增 30 键 × 四语言（`lock.biometric_unlock` / `biometric_waiting`；`settings.group_biometric` / `bio_*` 25 键；`err.biometric_*` 4 键 + `err.need_master_password` + `err.bio_invalidated_*` 4 键）。

守门：`i18n.test.ts` 四语键一致性全比对、`i18n-usage.test.ts` 字面量键存在性、`settings-row-type-guard.test.ts` 行类型计数（`is-info` 5 → 6、标记行 10 → 11）、`ipc-contract.test.ts` 命令数 58 → 62 与 `invoke`/`generate_handler!` 双向一致。


### 6.25 快速解锁走查三修（D-114，v2.37）

三条都来自主人真机走查，均为**文案与流程**问题，控件样式零新增（只多一条 `.pms-alert.is-success` 的底色）。

**① 改主密码的成功回执必须留在原地**

| 项 | 旧 | 新 |
|---|---|---|
| 文案 | `common.ok`（= 按钮上的「确定」） | `settings.password_changed`「主密码已修改，下次解锁请使用新密码。」 |
| 载体 | 仅 toast，3 s 自动消失（`TOAST_SUCCESS_MS`） | 「修改主密码」卡片内**常驻**结果条 `.pms-alert.is-success`，带 `check` 图标与 `role="status"`；toast 仍给但不是唯一回执 |
| 清除时机 | —— | 三个密码输入框**任一** `oninput` 即清（避免「已修改」与「修改失败」同屏） |

**② 「快速解锁为什么没了」必须说出来**

- 改密**会**删掉快速解锁封印（§18.5 约束 2，安全上不可退让），所以不能只显示「未开启」。
- 判定：改密**前**取 `bioEnabled`（改密后恒为 false，事后取拿不到真相）→ 成功且原先开着 → `settings.password_changed_bio_off`「主密码已修改。快速解锁已因此关闭——重新开启后才能继续用 Windows Hello 解锁。」
- 同时 `refreshBiometric()`：不重查的话卡片会继续谎报「已开启（日期）」，比不提示更坏。

**③ 平台不可用的文案与出口**

- 根因（`docs/08` §20）：`UserConsentVerifierAvailability` 在「Windows Hello 从未配置」的机器上返回的是 **`DeviceNotPresent`**，而不是 `NotConfiguredForUser`——所以「没有硬件」这句话在绝大多数情况下是**错的**。
- 文案改为只陈述检测结论并留出可能性：`未检测到可用的 Windows Hello（多半是尚未设置，不一定缺少硬件）。`
- 追加一行操作指引 `bio_avail_hint` + 按钮 `bio_open_settings`「打开 Windows 登录选项」。仅当 `availability ∈ {not_present, not_configured}` 时渲染（`disabled_by_policy` 开设置页也改不了，不给假出口）。
- 命令 `open_biometric_settings` **无参数**、URI 是 Rust 编译期常量 → **不放宽** `open_url` 的 http/https 白名单（PRD F-05）。
- 窗口 `focus` 时静默重查：用户去系统设置开通后切回来，卡片立刻从「未检测到」变「可用」，不用重启应用。

四语言新增/改写：`bio_avail_not_present`（改写）、`bio_avail_not_configured`（改写）、`bio_avail_hint`、`bio_open_settings`、`password_changed`、`password_changed_bio_off`（共 4 新增 + 2 改写，四语言同步）。

守门：`src/lib/d114-feedback-guard.test.ts` 7 例。

### 6.26 错误口令文案与「已开启但不可用」（D-115，v2.38）

两条都来自 v1.3.1 真机走查。控件与布局**零新增**，只多一条 warning 色的状态行修饰类。

**① 主密码输错就说主密码输错**

| 项 | 旧 | 新 |
|---|---|---|
| 文案 | `err.unlock_failed`「解锁失败，请重试。」 | `err.wrong_master_password`「主密码错误，请重新输入。」 |
| 位置 | `ui.toast('error', …)`，右下角 3 s | **就地常驻**：`role="alert"`，输入即清 |
| 覆盖 | 开启快速解锁 | 开启快速解锁 + 改密旧密码 + 导出保险库 |

为什么可以点名「主密码」而不违反 A-05：A-05 的范围是**锁屏入口**（未认证调用者，防错误码被当 oracle）。这三个点只在**已解锁会话**里可达，用户已认证、手里就有库文件（可自行离线试），隐藏「密码对不对」零收益。

`is-danger` 提示在开启卡片里紧贴输入框下方（`.pms-hint.is-danger`），在改密卡片里用 `.pms-alert.is-danger.pwd-result`（与 §6.25 的成功绿条同一位置、同一清除机制 `clearPwdReceipt`）。

**② 「已开启」与「不可用」不许同屏打架**

`biometric_status` 的 `state` 与 `availability` 是**两个独立事实**：

| 组合 | 含义 | 状态行 |
|---|---|---|
| `ready` + `available` | 开着、能用 | 已开启（{date}） （`.bio-state`，正文色） |
| `ready` + 非 `available` | **封印完好，但当前用不了**（Hello 被关/被策略禁用/被占用） | **已开启，但当前不可用（{date}）**（`.bio-state.is-warn`，warning 色） |
| `stale` / `corrupt` | 已失效 / 已损坏 | 沿用既有三条文案 |
| `absent` | 未开启 | 未开启 |

降级态追加一句 `bio_degraded_hint`（`.pms-hint`，非红字——这不是错误，是状态说明）：

> Windows Hello 关闭或未开通期间，快速解锁一次也用不了。重新开通后会自动恢复——已保存的配置不会被删除，也不需要重输主密码；要彻底撤销请点「关闭」。

这句话同时回答三个必问：**现在能不能用**（不能）、**会不会丢配置**（不会）、**想彻底撤销怎么做**（按关闭）。缺任何一句，用户都会自己猜，而这次猜错了方向（以为关 Hello 就等于撤销）。

四语言新增 3 键：`err.wrong_master_password`、`bio_state_on_unavailable`（含 `{date}`）、`bio_degraded_hint`。

守门：`src/lib/d115-bio-state-guard.test.ts` 7 例（含「状态行必须先判降级再判已开启」的顺序断言——顺序反了降级分支永远走不到）。

### 6.27 未实现平台不渲染快速解锁卡片（D-116，v2.39）

安卓 v1.3.1 装完，设置页出现「Windows Hello 快速解锁 · 未开启 · 当前平台不支持快速解锁」——手机明明有指纹和人脸。两处都错：名词错（Windows 专属）、理由错（不是「不支持」，是「还没做」）。

**规则（新增）：** 快速解锁卡片只在**本平台存在适配器**时渲染。

| `availability` | 卡片 | 理由 |
|---|---|---|
| `available` / `not_configured` / `not_present` / `disabled_by_policy` / `busy` / `unsupported` | 渲染 | 都是「本机能谈这件事」，差别只是在不在状态 |
| **`not_implemented`** | **整卡不渲染** | 平台根本没接（Android 属 P3）。置灰也不行——那是给不存在的功能做广告 |
| `bio === null`（状态未读到 / 读失败） | 不渲染 | 宁晚一帧，不谎报「未开启」 |

**`unsupported` 的文案改口径**（四语言）：`当前平台不支持快速解锁` → `Windows Hello 组件在当前系统上无法调用，暂时不能使用快速解锁。` 它现在只对应真实故障（WinRT 激活失败 / 系统被裁剪）。

**不采用「置灰 + 敬请期待」**：①置灰入口会被当成承诺，用户会反复回来找；②真要显示，Android 文案必须是「指纹 / 人脸」，那是 P3 落地才有的东西，现在写就是二次说谎；③桌面端从未接过的平台也不该出现在设置里。

P3 落地时这张卡按平台取词（Windows = Windows Hello / Android = 指纹、人脸），风险说明也要按平台重写——Android 的 `AUTH_BIOMETRIC_STRONG` 是硬绑定（新增指纹即永久失效、PIN 顶替不了），不能照搬 Windows 的「登录凭据可绕过」。登记见 `docs/08` §22.4。

守门：`src/lib/d116-platform-gate.test.ts` 4 例。

### 6.28 快速解锁卡片平台化（D-113 P3 / Android Keystore，v2.40）

D-116 把这张卡在安卓上整块藏起来，理由是「功能还不存在」。P3 落地后它真的存在了，**D-116 的判定条件因此改写**：

| 平台 | `platform` | 卡片 |
|---|---|---|
| Windows | `windows` | 渲染（`availability` 判据不变） |
| Android | `android` | **渲染**（P3 起），全部文案走 `_android` 变体 |
| 其它 | `other` | 不渲染（`not_implemented`） |

**① 为什么由后端说「我是谁」**

`BiometricStatusDto` 新增 `platform: "windows" | "android" | "other"`。不用 `navigator.userAgent`：WebView 的 UA 随系统版本和厂商 ROM 漂移（有的 ROM 会把 UA 改得看不出平台），而后端**编译期就知道自己是哪个 target**，这是唯一不会说谎的来源。

**② 名词替换表（`{noun}` 插值）**

同一句通用话（「本机尚未设置 {noun}」「{noun} 已被系统策略禁用」）在两端要填不同的词。四种语言各写两遍会变成 8 个键，用插值只需 2 个：

| 语言 | `bio_noun`（Windows） | `bio_noun_android` |
|---|---|---|
| zh-CN | Windows Hello | 指纹 / 人脸 |
| zh-TW | Windows Hello | 指紋 / 臉部 |
| en-US | Windows Hello | **Biometric unlock** |
| th | Windows Hello | ชีวมิติ |

英文这一列特意不是 `fingerprint / face`——那会让「…is not set up」「…was detected」这类句子动词错位（复数主语 + 单数谓语的直觉冲突，读起来像机器翻译）。

**③ 必须分平台重写的三处**

| 键 | Windows | Android | 为什么不能共用 |
|---|---|---|---|
| `bio_desc` | 密钥只在本机、本 Windows 账户下可用 | 密钥由设备的安全芯片保管，绑定本机的指纹 / 人脸 | 存储机制不同（DPAPI 用户域 vs Keystore 硬绑定） |
| `bio_risk` | 能拿到本机 Windows 登录凭据的人可以绕过 | PIN / 密码不能代替生物识别；**新增或删除指纹、人脸会让快速解锁永久失效** | Windows 是软绑定（T1b 可绕过），Android 是硬绑定，威胁模型完全不同 |
| `bio_avail_hint` | 设置 → 账户 → 登录选项 | 设置 → 安全 → 指纹、人脸与密码 | 系统设置路径 |

「打开设置」按钮同样分平台：Windows「打开 Windows 登录选项」（`ms-settings:signinoptions`）/ Android「打开系统生物识别设置」（`ACTION_BIOMETRIC_ENROLL`，API 30+；24–29 退 `ACTION_SECURITY_SETTINGS`）。命令仍是**无参数**，目标在编译期定死。

**④ 失效原因与锁屏按钮**

- `stale + enrollment_changed`：Windows「Windows Hello 配置已变更」/ Android「设备的指纹 / 人脸记录已变更」。安卓这句是**真会发生**的（`setInvalidatedByBiometricEnrollment(true)`），Windows 侧至今没有等价信号（§21.4 候选 C）。
- 锁屏 ghost 按钮：Windows「使用 Windows Hello 解锁」/ Android「用指纹 / 人脸解锁」；等待态同理（「等待指纹 / 人脸验证…」）。
- 改密回执 `password_changed_bio_off`：Windows 说「…继续用 Windows Hello 解锁」，Android 说「…继续用指纹 / 人脸解锁」。

**⑤ 对话框文案跟随系统语言，不跟随应用语言**

`BiometricPrompt` 的标题/副标题/取消按钮来自 Android 资源（`res/values` / `values-zh-rCN` / `values-zh-rTW` / `values-th`），由**系统**选。理由：这是系统级安全对话框，用户对「系统的指纹框说系统语言」有既定预期；让它跟随应用内切换反而突兀（系统的锁屏也是这个行为）。

**⑥ 守门**

`src/lib/bio-android-guard.test.ts` 21 例：Kotlin 侧无阻塞等待、`doFinal` 只在认证回调内、五个命令全 `async`、`CryptoObject` 绑死、`bind` 双向走 AAD、禁改失效联动、auth-per-use、撤销彻底（删文件 + 删密钥别名）、平台取词、四语言 12 键齐全、对话框资源四语言。
### 6.29 快速解锁状态收敛与平台入口（D-119 / D-120 / D-121，v2.41）

主人真机新增指纹后走查，三条连在一起。

**① 设置页状态行必须如实说「失效」，不能说「已开启」**

指纹变更废掉的是 Keystore 里那把钥匙，`biometric.json` 本身完好，所以 `inspect` 一直返回 `Ready`。修复后状态语义是**墓碑**：

| 状态行 | 何时出现 |
|---|---|
| 已开启（{date}） | `ready` |
| **{noun} 记录已变更，快速解锁已失效** | `stale + enrollment_changed`（原 `bio_state_stale_enrollment_android`，四语言已有） |
| 已开启，但当前不可用（{date}） | `ready` 且平台不可用（D-115） |
| 未开启 | `absent` |

失效时下方按钮变成「开启快速解锁」（原地展开主密码输入框，复用 D-113 P2 的流程），锁屏那个 ghost 按钮同时消失。**两个动作成对出现**：说失效就必须给出重开的入口。

**② 失效 / 取消的提示文案按平台取词**

| 键 | Windows | Android |
|---|---|---|
| `err.bio_invalidated_enrollment` | Windows Hello 配置已变更… | 设备的指纹 / 人脸记录已变更… |
| `err.biometric_canceled` | 已取消 Windows Hello 验证 | 已取消指纹 / 人脸验证 |

只有这两条含平台名词，其余错误（主密码已改 / 保险库密钥已换 / 配置被篡改）两端一字不差，**不造同义键**。

**③ 系统设置入口：Windows 给按钮，Android 只给文字（D-121 → D-122）**

第一轮（D-121，B 案）把判据从「平台不可用」提为 `!bioAvailable || state ∈ {stale, corrupt}`——指纹变更废的是 Keystore 里那把钥匙，`availability` 照样是 `available`，条件嵌在里面就永远走不到。

第二轮（D-122）真机发现：按钮在 Android 上**点了完全没反应，而且一点提示都没有**。这句「没有提示」直接排除了所有失败路径（命令失效或 `startActivity` 抛异常都必然走 `invoke.reject` → 前端弹红字），说明 Intent 已发出、被 ROM 忽略或秒退。客户端无法判定「用户到底看到那个页面没有」，各品牌菜单位置又完全不同——**于是 Android 整个撤掉跳转**。

| `state` / `availability` | 状态行 | 主按钮 | Windows 入口 | Android 入口 |
|---|---|---|---|---|
| `ready` / `available` | 已开启（日期） | 关闭快速解锁 | 不显示 | 不显示 |
| `stale` / `available`（指纹变更后） | 记录已变更，已失效 | 开启快速解锁 | **按钮** | **说明文字** |
| `ready` / `not_configured` | 已开启但当前不可用 | 关闭快速解锁 | **按钮** | **说明文字** |
| `absent` / `not_configured` | 未开启 | 开启（置灰） | **按钮** | **说明文字** |
| `absent` / `available`（从未开启） | 未开启 | 开启快速解锁 | 不显示 | 不显示 |

Android 那句说明文字（`settings.bio_manage_hint_android`，四语言）：

> 需要录入、增删指纹或人脸时，请到手机的「设置」里打开生物识别 / 指纹 / 人脸页面操作。

文案只**说页面类别**，三条都不做（主人定，也写进了守卫测试）：

| 不做 | 理由 |
|---|---|
| 不列品牌 | 全球机型列不完，写三家等于告诉另外几百家「没为你考虑」 |
| 不写菜单层级 | 旧文案的「设置 → 安全 → 指纹、人脸与密码」抄的是 iOS 路由，安卓没有这一层 |
| 不承诺具体位置 | 各 ROM 自己改，写死了就是下一次「点了没反应」 |
| 不承诺「切回来自动重查」 | 那句原来有，真机照做后发现没变化——Android 上根本做不到（见下） |

（指纹 / 人脸出厂即开启，用户要做的是增删而不是从零找入口；会用密码管理器的人自己找得到，把显而易见的系统页面讲成教程是低估用户。）

**关于「自动重新检测」这句为什么删**：设置页确实挂了 `window.addEventListener('focus', …)` → `refreshBiometric()`，但它在 **Windows** 上才成立（窗口真的丢焦点又拿回来）。Android 是 Activity 进后台再回来，WebView 里的 document 从未失去焦点，`focus` 事件不触发 ⇒ 状态停在旧值。承诺一件做不到的事比不承诺更伤人：用户照做、回来没变化，只会觉得这 App 在瞎说。要让这句成立，得在 Rust 侧接 `RunEvent::Resumed` 发事件、前端再重查（可另开一条做）。守卫测试已禁止这类措辞回流。

**④ 守门**

`src/lib/bio-android-guard.test.ts` 33 例。D-121/D-122 新增：入口判据独立、按钮只给 Windows、Android 分支不许出现 `<button>`、Kotlin/Rust 的跳转链路已删干净（Windows 的 `open_hello_settings` 必须留着）、两个废弃键四语言同步消失、文案**不许出现任何品牌名**且必须提到「设置」。两次变异验证都生效：入口判据改回 `!bioAvailable` → 变红；文案里加回「华为在…」→ 变红。

### 6.30 回前台自动重查（D-123 / D-124，v2.44 → v2.45 修）

上一版把「完成后切回本窗口会自动重新检测」这句删了（§6.29③），因为它在 Android 上做不到。现在**把它做成了真的**，用户可见的变化只有一条：

> 在系统设置里录入 / 删除指纹（或开关 Hello）之后切回 App，快速解锁卡片的状态**立刻**更新，不用重进设置页、更不用重启。

| 场景 | 修复前 | 修复后 |
|---|---|---|
| 还没录指纹/人脸 → 去系统设置录完 → 切回 | 卡片仍写「未检测到」，要重进设置页才变 | 立刻变成可用，「开启快速解锁」可点 |
| 把指纹全删了 → 切回 | 卡片仍写「已开启」 | 立刻显示「已开启，但当前不可用」+ 说明 |
| 锁屏页 | 按钮状态可能已经过期 | 同样跟着刷新（监听挂在根组件，不只在设置页） |

**为什么不刷的两个场合**：正在解锁 / 正在开关快速解锁（`busy`）时不插一脚；还在「创建保险库」向导里不刷（没有库，查询必然失败）。

**行为不变的部分**：Windows 仍靠窗口 `focus` 事件（本来就好使）；移动端靠宿主生命周期，且**听两条链路**（本地 `app://resumed` + 上游 `tauri://resumed`，同一秒到达时合并成一次查询）。两条路最终都走同一个 `session.refreshBiometric()`，没有第二套状态。

> **v2.45 修（D-124）**：v2.44 接的是 `RunEvent::Resumed`，那条在安卓上**从不触发**（上游只在桌面事件循环里发它），于是主人第二次实测「切回来还是没变化」。改接窗口事件 `RunEvent::WindowEvent { event: WindowEvent::Resumed }` 后成立。上层观感不变，但这条历史必须留在文档里：**「编译通过 + 单测全绿」证明不了宿主信号真的会来**。

**文案**：`bio_manage_hint_android` 目前仍**不含**那句承诺（上一版删掉的）：现在卡片会自己刷新，
写回去不算假话了，但**先等真机验一次**（走查单 5.10）。理由是这条路的翻车记录：D-123 接
`RunEvent::Resumed`、D-124 改接 `WindowEvent::Resumed`，两次都是"编译通过 + 单测全绿"，
而主人两次真机实测都是"切回来一点变化都没有"。**在真机上看见卡片真的变了之前，不许再把
那句承诺写进文案**——文案是给用户的契约，不是给代码的注解。验过之后要写回去，同时把
`bio-android-guard.test.ts:480` 那条禁词断言反过来钉（承诺在 → 监听也必须在）。

### 6.31 「便捷级人脸」单列（D-125，v2.46）

主人看到卡片红字「本机尚未设置 指纹 / 人脸。」，反问：手机的人脸识别一直是可用的，这跟方案不一致了吧？

**方案没变，是文案在说谎。** 本功能要用 `AUTH_BIOMETRIC_STRONG`（Android Class 3）保护密钥，Class 2 的凭据解不开那把钥匙，所以 WEAK-only 设备**从来不许开启**（§6.28 起如此）。问题出在 Android 的取值：`canAuthenticate(BIOMETRIC_STRONG)` 对「一档都没录」和「只录了便捷级（多为 2D 人脸）」返回**同一个** `ERROR_NONE_ENROLLED`，前端就一句「尚未设置」盖过去了。

| 真实情况 | 旧显示 | 新显示 |
|---|---|---|
| 一档生物识别都没录 | 本机尚未设置 指纹 / 人脸。 | 本机尚未设置 指纹。 |
| 只录了便捷级（2D 人脸） | **本机尚未设置 指纹 / 人脸。**（错） | 本机只录入了「便捷级」生物识别：它能解开手机屏幕锁，但 Android 不允许用它保护加密密钥，所以本功能用不了。请先在系统设置里录入一枚指纹。 |
| 录了指纹 | 可用 | 不变 |

> **v2.47 起**：整句里的「人脸」字样已全部去掉（D-126，见 §6.32）。表格第三列写的是 v2.46 的文本，保留是为了记录当时的判断；当前实际文案见 §6.32。

**能力一点没放宽**：`weak_only` 仍 ≠ `available`，开关照旧置灰，后端 `enable` 照旧拒绝；Android 的引导文案（`bio_manage_hint_android`）照旧显示在下方，告诉用户去哪里录指纹。

**为什么单列而不是并进 `not_configured`**：那句「尚未设置」会让一个**人脸解锁用得好好的**用户以为软件坏了——这正是主人这次的疑问。宁可多一个取值，也不让文案与用户看到的事实打架。

### 6.32 Android 文案不提「人脸」（D-126，v2.47）

主人拍板：**既然绝大多数手机的 2D 人脸属便捷级、本功能根本用不了，那就别再提「人脸」二字**。原话：「免得用户说人脸识别用不了的 bug，我还要去解释（还解释也用不了）」。

这不是讨厌人脸，是**别给用不了的能力做广告**。能力零变化：仍然是 `AUTH_BIOMETRIC_STRONG`（Class 3）才可用，`weak_only` 仍然拒绝开启。

| 位置 | v2.46 | v2.47 |
|---|---|---|
| 卡片标题 | 指纹 / 人脸快速解锁 | **指纹快速解锁** |
| 平台名词 `{noun}` | 指纹 / 人脸 | **指纹** |
| 锁屏按钮 | 用指纹 / 人脸解锁 | **用指纹解锁** |
| 等待提示 | 等待指纹 / 人脸验证… | **等待指纹验证…** |
| 说明 | 用手机自带的指纹或人脸代替… | **用手机自带的指纹代替…** |
| 风险 | 新增或删除指纹 / 人脸记录后… | **新增或删除指纹等生物识别记录后…** |
| 失效原因 | 设备的指纹 / 人脸记录已变更 | **设备的生物识别记录已变更** |
| 便捷级红字 | …（多半是 2D 人脸）：它能解开手机屏幕锁…请改用指纹。 | **本机只录入了「便捷级」生物识别：它能解开手机屏幕锁，但 Android 不允许用它保护加密密钥，所以本功能用不了。请先在系统设置里录入一枚指纹。** |
| 引导 | 需要录入、增删指纹或人脸时…生物识别 / 指纹 / 人脸页面 | **需要录入、增删指纹时…生物识别 / 指纹页面** |
| 改密回执 | 继续用指纹 / 人脸解锁 | **继续用指纹解锁** |

两处**准确性上的取舍**，不是顺手改的：

1. 「记录已变更」类文案改说「**生物识别记录**」而不是「指纹记录」——因为新增/删除任何一类生物特征都会让密钥失效，写成「指纹」在一台只加过脸的机器上就是另一句谎话。
2. `weak_only` 那句必须保住「请先在系统设置里录入一枚指纹」这个**唯一可行的下一步**；去掉人脸字样之后，它是这条红字里唯一有用的信息。

**不再承诺自动检测**：`bio_manage_hint_android` 保持朴素，不写「完成后切回会自动重新检测」。主人 1.4.6 真机复验：切出去再切回来仍不变（D-124 的窗口事件在这台机上没收敛），这句承诺也就不成立——**宁可文案少一句，不写做不到的话**。

**守门**（`d126` 四条，全部做过变异验证）：

| 断言 | 防的是 |
|---|---|
| 四语言字典的每条字符串字面量都不含 `人脸 / 人臉 / 臉部 / ใบหน้า`（英文按词边界判 `face`，`interface`/`surface` 不误报） | 有人「顺手」把某条文案改回去 |
| 名词/标题/按钮取值逐字断言（指纹 / 指紋 / Fingerprint / ลายนิ้วมือ） | 只删字不换词，留下「 / 」这种残句 |
| `bio_avail_weak_only` 四语言都必须给出「指纹」这个下一步 | 改成一句纯解释、无出路 |
| `bio_manage_hint_android` 四语言禁 `自动 / automatic / อัตโนมัติ` | 又把做不到的承诺写回去 |

### 6.33 复制用户名「提示已复制、粘贴是空的」（D-135，v2.53）

**症状（主人 2026-10-30 实测，v1.4.15）**：详情页点用户名右侧复制按钮，toast 报「已复制」，粘贴得到空串；同一页的密码复制正常。

**根因不在按钮**：`toast` 是**乐观回执**——它在 `copy_secret` 返回后无条件弹出，而写入与清空在后端是同一瞬间发生的两件事：

1. `write_text(username)`；
2. 记下明文；
3. 兜底线程 `sleep(0秒)` 醒来 → 比对相等 → 写空串；
4. IPC 返回 → 弹「已复制」。

前端给用户名传的 TTL 是 `0`（原意「不做自动清空」），后端把 `0` 读成「0 秒后清空」。**同一个数字，两端两种理解**，于是提示为真、内容为空。

**UI 侧修正（这一版的可感知变化）**：

| 位置 | 修正前 | 修正后 |
|---|---|---|
| 详情页 · 用户名复制 | toast「已复制」（随后内容被清空） | toast「已复制，{n} 秒后自动清除」+ 密码行下方倒计时，与密码完全一致 |
| 详情页 · 密码复制 | 倒计时 | 不变 |
| 配对码复制 | 提示成功、内容为空 | 按 30 秒 TTL 正常可粘贴 |
| 小窗 · 用户名/密码复制 | 按配置 TTL | 不变 |

**为什么用户名也清空，而不是干脆不清**：PRD F-06 与安全需求 §3.3 都要求「复制凭据后 30 秒清空」。真正的毛病是**提示里没说「30 秒」**——用户不知道有这个期限，粘不出来就归因为「复制功能坏了」。所以修法是把期限说到屏幕上，而不是取消期限。

**不变的部分**：复制成功才埋使用频度（`record_item_usage`），失败不算使用；清空仍只作用于本应用写入的内容（用户已复制别的内容则不动）。

**守门**：`src/lib/d135-clipboard-guard.test.ts` 3 例（代际归属 2 + 调用点 3 入口不得传 0 共 1，含变异验证）；后端策略见 `docs/02` §3.25.4。

### 6.35 删掉「同步」空卡片 + 失败指引改指向对端发起（D-136，v2.54）

**主人实测（2026-10-30）**：截图指出设置页「同步」卡片只剩标题 + 一句「同步只在你点『立即同步』时发生」，
「放着已经没有意义了，去掉」。

**判断依据**：v1.4.16 删掉两个开关时留这句，是为了「别让用户以为功能丢了」——这在**刚删的那个版本**
是对的。但作为长期状态，一张没有任何控件的卡片只是占位：用户看到的是「这里什么也做不了」，
而那句话本来也不构成任何操作指引。**留一句死文案和留一个没人读的勾选框是同一类残留**。

**这一版的可见变化**：

| 位置 | 之前 | 现在 |
|---|---|---|
| 设置页 · 「同步」组 | 标题 + 一句说明 | **整块消失**（其他分组位置不变） |
| 同步失败提示 | 「无法连接到对端设备：确认同 Wi‑Fi、防火墙放行」（全是排查项，没有出路） | 追加**唯一可操作的一条**：「若对端是已锁屏或休眠的手机，它收不到任何请求——请改为在对面那台设备上点『立即同步』」 |

**为什么这句指引是「唯一可操作」而不是安慰话**：真机实测（同日）——手机休眠时扫描 16405 个端口
`open=0 refused=0 silent=16405`，连 `RST` 都不回（`ping` 仍通，因为 ICMP 不受按应用限制）。
电脑 → 手机这条路在手机睡着时**物理上不可能成功**；而手机醒着时一定能发包、电脑通常一直醒着，
所以反向**能成**。文案把用户推向唯一通的那条路，而不是让他反复点同一个注定失败的按钮。

**同步页其余内容保持不变**：「本机网络」（本机 IP + 监听端口）与每台设备的「配对记录地址」
仍然常驻——那两个数是判断「地址过期」还是「对端不在」的唯一依据（D-134）。

**守门**：`src/lib/d133-d134-sync-guard.test.ts` 第一条改造为「组标题键与说明键都不许回来」
（正向锚点换成 `settings.group_health`，证明读到的是真设置页）。后端那个端口判定本版**只做日志标注**、不参与连接决策（第一版接进连接流程被既有测试否掉，理由见 `docs/02` §3.26.2）。

### 6.36 更新提示按版本过滤 + 卸载前必须导出（D-142 / D-143，v2.55 → 1.5.1）

**① 更新提示不再「升级后还挂着」（D-142）**

现场：绿色版从 1.4.19 换到 1.5.0，打开设置页仍显示「有新版本 1.5.0」，点一次「检查更新」才隐去。

两处都改在**判定**而不是**文案**：

| 时机 | 旧行为 | 新行为 |
|---|---|---|
| 进设置页读到缓存 | 有值就摆提示 | 用当前版本比一次，**不再更高就清缓存且不显示** |
| 手动检查后 | 只改界面，缓存留旧值 | 结果一并写回缓存（`hasUpdate=false` → 清） |

用户可见差异只有一条：**升级完打开设置页，不会再看到那句已经不成立的「有新版本」**。
「检查更新」按钮、"已是最新"、失败静默（自动）／失败提示（手动）三态全部不变。

**② 导出卡片顶部新增卸载警示（D-143）**

设置 → 「导出保险库」卡片，`h3` 之下、原有「导出的是加密副本…」说明**之上**，新增一行
`.pms-alert.is-danger`（红底，与下方黄底的「加密副本说明」形成两级：红=会丢数据，黄=格式说明）：

> 卸载应用、换机或重装系统都会删除本机保险库。请在动手前用下方按钮导出一份加密副本，存到自己能找回来的地方。

位置理由：先读到「为什么必须导出」，才会往下读「导出的是什么」；警示与自救按钮在同一张卡内，
中间不隔输入框以外的任何东西（主密码输入仍在警示之后，不影响原有导出流程）。

**行类型**：这是 `.set-card` 内的整行提示块（`p.pms-alert`），不是 `.set-row`，
不参与 §6.10 的窄屏行类型分派，桌面/手机同一版式，无新增媒体查询。

**配套的系统侧改动**（不在 UI 上，但用户能看见）：Android 清单加
`android:hasFragileUserData="true"` → **从系统设置卸载**时系统会问「是否保留应用数据？」，
勾选后重装同签名 APK 即可恢复。从商店/adb 卸载不弹此框，所以这行警示不能省。

**守门**：`src/lib/d142-d143-guard.test.ts` 5 例——调用点带 `appVersion`、旧 API 不复活、
手动分支写缓存、Manifest 含 `hasFragileUserData`、`allowBackup` 保持 `false`、
警示渲染位置先于说明文案。

### 6.37 导出成功后必须让「体积」可见（D-144 / D-145，1.5.2）

**改动位置**：设置 → 「导出保险库」卡片，按钮下方新增一行 `.pms-hint`。

| 状态 | 渲染 | 说明 |
|---|---|---|
| 有记录且未超期 | `上次成功导出：2026-10-31 12:05（8.2 KB）。` 灰字 | 一行事实，不打扰 |
| 有记录但 ≥ 30 天 | 同上 + `已超过 30 天，建议再导出一份。` **红字**（`.is-danger`） | 升级现有行，不新增行 |
| 从未导出 | `从未成功导出过备份。卸载或换机将无法恢复本机数据。` **红字** | 这是最该被看见的状态 |

**为什么加这一行**：2026-10-31 的真机事故里，用户导出后唯一的反馈是一句「确定」，
盘上却是 0 字节文件——**没有任何地方能让他复查**。这行就是那个复查口：
时间和体积都在，`0 B` 与「从未导出」无处可藏。

**成功 toast 文案变更**：`common.ok`（「确定」）→
`settings.export_ok_size`「备份已保存：{size}。请确认这个文件在你选的位置里，并且大小不是 0 B。」
这是**唯一**允许在成功提示里出现「请确认…」这种防呆句的地方，理由是本次事故的代价
（永久丢库）远高于一句提示的啰嗦。

**0 字节不显示为成功**：后端说写成功但一个字节都没落地时，走
`settings.export_empty_failed`（红字 toast、不清空主密码、不留备份记录）。

**行类型**：整行提示块（`p.pms-hint`），不是 `.set-row`，不参与 §6.10 的窄屏行类型分派，
桌面/手机同一版式，无新增媒体查询。`.pms-hint.is-danger` 是既有修饰类，未新增 CSS。

**恢复失败的文案分叉**（D-145，锁屏页「从备份恢复」）：
`err.validation`「输入无效。」按成因细分为
`err.backup_empty`（0 字节）/ `err.backup_not_vault`（不是备份）/ `err.backup_corrupt`（内容损坏）。
错误码仍是 `ERR_VALIDATION`，只换文案键。

**守门**：`src/lib/d144-guard.test.ts` 9 例 + `src/lib/backup-reminder.test.ts` 9 例
（0 字节不记、坏 JSON 不抛、超期判定、时钟回拨）。

### 6.38 复制提示必须跟着剪贴板走（D-146，1.5.3）

**主人实测**：复制用户名 → 提示「剪贴板将在 30 秒后清空」→ 倒计时没走完又复制密码 →
界面上两个剩余秒数**交替刷新**同一行提示。剪贴板里早已是密码，用户名那条提示在语义上
已经作废。

**这不是「提示不够准」，是两条独立的定时器在抢一个变量。**

#### 6.38.1 根因：单槽资源，多路写入

`ItemDetail.copyCountdown` 是**一个** `$state` 变量，而每个复制动作各自持有自己的
`setInterval`。第二次复制后两个定时器并存，每秒轮流写同一个变量：旧代写 24、新代写 9、
旧代写 23、新代写 8…… 视觉上就是数字来回跳。**用户永远等不到一个能读的倒计时。**

更本质的一层：剪贴板只有一格。第二次复制成功那一刻，第一次复制的**一切提示**（toast
文案、倒计时行）描述的都是已经不存在的事实，但代码里没有任何「作废」机制——旧的既不会
消失，也不会被新一轮接管。

#### 6.38.2 修法：界面只认最新一代

`src/lib/clipboard.ts` 引入模块级 `latestUiToken`：每次写入成功领一个号，`onTick` 只在
`token === latestUiToken` 时转发给调用方。

**清理不能跟着静默一起停。** 旧代的定时器照旧跑完，到期仍然发
`clear_secret_if_own(gen)`——归属判定在 Rust 侧按 `gen` 做，那时候剪贴板早已属于新代，
这次调用会安全地什么都不做。**把「不打扰用户」误做成「不清理」是这一步最危险的走反方向**
（守门测试专门钉住这条，见 6.38.4 变异②）。

领号必须放在 `copy_secret` 成功**之后**：写入失败不该抢走上一代的界面所有权。

#### 6.38.3 界面三处配套

| 项 | 之前 | 现在 |
|---|---|---|
| 提示行位置 | 挂在 `{#if item.kind.password}` 块**内部** | 移到用户名/密码两行**之后**；只有「有密码的条目」才看得到的错位消失 |
| 提示行文案 | 「剪贴板将在 {n} 秒后清空」 | 「已复制{field}，剪贴板将在 {n} 秒后清空」（`common.copied_countdown_field`）——**点名现在里面是什么** |
| 渲染条件 | `copyCountdown > 0` | `copyCountdown > 0 && copiedField !== null`；到点归零时 `copiedField` 一并清空（剪贴板已空，不该再写「还剩 0 秒」） |
| toast | 每次复制都 append，两条并排堆着 | 新增 `ui.toast(..., dedupeKey)`，复制类统一传 `'clipboard-copy'`：同键新 toast **顶掉**旧的，只留一条 |

`dedupeKey` 是**可选**第 4 参数，不传 = 原来的堆叠行为，既有调用点一个都没动。
三个复制入口（详情页 / 生成器 / 安全笔记）统一用同一个键——剪贴板只有一个，提示也就
只该有一条。

#### 6.38.4 守门

`src/lib/d146-clipboard-latest-ui.test.ts` 7 例：旧代 tick 静默（断言第二次复制后收到的
秒数全部 ≤ 新代 TTL 且单调递减到 0）/ 旧代仍清理 / 复制失败不抢所有权 / toast 去重 /
不传键仍堆叠 / 三入口同键 / 提示行字段与秒数同为渲染条件。

**四条变异全部真红**：去掉 token 守卫 → ①红；把关清理也塞进 token 判定 → ②红；
删掉 toast 去重滤器 → toast 例红；提示条件去掉 `copiedField` → 源码断言例红。

**改动位置**：`src/lib/clipboard.ts`（界面代）、`src/lib/stores/ui.svelte.ts`（dedupeKey）、
`src/components/ItemDetail.svelte`（字段状态 + 提示行）、`PasswordGenerator.svelte` /
`SecureNoteView.svelte`（toast 同键）、四语言 +1 键（`common.copied_countdown_field`）。
CSS 零改动（复用既有 `.pms-hint.is-warning`）。

### 6.39 配对成功不等于同步完成（D-147，1.5.4）

**改动位置**：同步页「配对」标签 → 扫码/输入码成功后的去向。

| 项 | 之前 | 现在 |
|---|---|---|
| 配对成功后 | 自动跑完一轮双向同步，toast 报「同步 N 条」 | **一条数据都不动**；toast 为 `sync.paired`「配对成功。数据还没有同步——请点「立即同步」。」 |
| 页面去向 | 留在扫码页 | 自动切到「状态」标签（`sync.tabRequest`，自增序号） |
| 数据何时到 | 配对即到 | 用户在设备行点「立即同步」才到 |

**为什么文案要说得这么啰嗦**：配对成功与同步完成在旧版是同一瞬间发生的，用户已经养成
「配对完就有数据」的预期。现在拆开了，一句「配对成功」会被读成「已经同步好了」，
接着对着空库发呆。成功提示里唯一允许出现的动作指引就是这一句。

**电脑端**（显示二维码那侧）：`sync.pair_completed_hint` 在核对会话码之后补一句
「配对只建立关系，数据不会自动同步——到「状态」页点「立即同步」。」

**跳转实现**：`sync.tabRequest = { tab, seq }`，`MainLayout` 的 `$effect` 响应后置
`syncTabTouched = true`（程序化跳转等同于用户选过，D-58b 的初始标签规则不再劫持）。
用 seq 而非布尔量：连配两台设备时，第二次必须也能触发。

**服务端字段对用户的可见影响**：`Status` 页「上次同步」在配对后仍为「未同步」——
这是事实，不是 bug。用户点一次「立即同步」后才有值。

**守门**：`src/lib/d147-pair-only-guard.test.ts` 第 ④ 例（跳转位置、join 体内不得出现
`syncNow`、「立即同步」仍是设备行唯一入口）。

### 6.40 配对页三态：扫码 → 核对 → 完成（D-148，1.5.5）

**主人实测**：「手机扫码配对就跳到状态，本次配对核对码的确认就跳过去了。扫码后等用户确认
信息。点击完成后手机端的配对信息应该自动收起，然后两端一起跳到状态，等待用户点击立即同步。」

**§6.39 的跳转时机写错了**：配对成功即跳页，D-69 的核对块在出现的同一帧被切走。
本节取代 §6.39 的「页面去向」一行，其余不变。

#### 6.40.1 手机端「配对」卡片

卡片只有**一个标题**（`sync.join_title`），内容按状态二选一：

| 态 | 判定 | 内容 |
|---|---|---|
| 待核对 | `sync.pairAwaitingConfirm === true` | 「配对成功」（`sync.pair_completed`）→ 会话码块（标签 `sync.peer_session_code` + 码 + 设备名 + `sync.session_code_hint`，警示样式）→ 主按钮「完成」（`sync.pair_done`） |
| 扫码 | 否则 | 提示 `sync.scan_hint` → 摄像头预览 → 搜索/取消 → 手动粘贴框 + 「加入」 |

**待核对态下扫码界面整块不渲染**（不是隐藏）：留着搜索按钮，用户会以为没成功再扫一次，
而第二次 `join()` 会清掉正在核对的那个码。

#### 6.40.2 点「完成」发生的三件事

1. 待核对态复位 → 卡片回到干净扫码界面（主人说的「配对信息自动收起」）；
2. 清掉本轮的会话码与设备名 —— 下一台电脑的核对界面不许串味；
3. 切到「状态」标签 + 弹 `sync.paired`「配对成功。数据还没有同步——请点「立即同步」。」

#### 6.40.3 电脑端

`PairShow` 的「配对完成」态本就有会话码与「完成」按钮（D-75），本轮只把按钮从
`endPairing()` 换成 `finishPairing()`：清配对态 **+ 切「状态」标签**。两端点完「完成」
落到同一个地方，用户不必再找「立即同步」在哪。

#### 6.40.4 文案

| 键 | 时机 | 中文 |
|---|---|---|
| `sync.paired_check` | 配对成功（还没核对） | 配对成功。请与电脑屏核对会话码，一致后点「完成」。 |
| `sync.paired` | 点「完成」后 | 配对成功。数据还没有同步——请点「立即同步」。 |

**两句不能混用**：第一句出现时数据确实没同步，但用户还没资格走；第二句出现时才是
「可以走了，去同步」。用同一句会让「核对」这一步在语言上消失。

#### 6.40.5 守门

`src/lib/d148-pair-confirm-guard.test.ts` 5 例：`join` 不许 requestTab / `confirmPairing`
清理在跳页之前 / 待核对态优先且扫码入口在 else 内 / 两端完成都走 `finishPairing` 与
`confirmPairing` / `reset()` 清待核对态。四条变异全真红（§6.38.4 的规矩）。

### 6.41 同步状态页与「关于」分组的窄屏排版（D-149，1.5.7）

**主人实测三条**：
1. 手机端同步状态页有一句「无法扫码？可复制下面的配对文本手动输入」——这一句放在这里没用；
2. 手机端状态页把「本机网络」和「监听端口」放在同一行，挤不下，排版不好看；
3. 设置页最下面「关于」里的 4 个按钮一行也放不下。

#### 6.41.1 「无法扫码？」这句话属于配对页，不属于状态页

`sync.manual_hint` 是**行动指引**，成立的前提是屏上有可复制的配对文本。状态页没有配对文本
（配对文本只在 `PairShow` 的「已生成二维码」态里），所以那句话在状态页是**指向不存在的按钮**。

处置：`SyncStatus` 删除该行，`PairShow` 保留。守门 `d149-lan-perm-guard.test.ts` 两头都钉
（状态页不许有、配对页必须有）——只钉一头会被「顺手加回去」重新破坏。

#### 6.41.2 本机网络：窄屏改上下两行

`<768px` 下 `.sync-net-line` 由「标签左 / 值右」改为纵向堆叠、值左对齐：

| 宽度 | 排布 |
|---|---|
| ≥768px | `本机网络    192.168.1.5 / 10.0.0.8 · 监听端口 47615`（两端对齐） |
| <768px | `本机网络` / `192.168.1.5 / 10.0.0.8 · 监听端口 47615`（两行，左对齐） |

理由：标签 4 个字 + 一个 IP 就吃掉半行，多网卡时折成两三行参差不齐，视线要在两端来回跳。
上下两行后读数只走一列。

#### 6.41.3 「关于」四个按钮：窄屏 2×2

| 宽度 | 排布 |
|---|---|
| ≥768px | 一行四个（`检查更新 / 项目主页 / 免责声明 / 用户条款`） |
| <768px | 两列等宽 × 两行 |

实现用**按钮类** `.set-about-btn`（`flex: 1 1 calc(50% - 0.25rem)`），**不给 `.set-row` 加新变体**。
`is-info` / `is-actions` / `is-check` 是行类型三分（D-73），多一个变体会让「控件行必须继续走
窄屏堆叠」的守门失去判据（实测：加 `is-twin` 立刻让 `settings-row-type-guard` 两例红）。

#### 6.41.4 局域网权限警示条（新增）

`SyncStatus` 顶部，条件 `supported && !granted`（判据理由见 §3.35.4）：

```
⚠ 未授予「附近的设备」权限，配对和同步都会超时失败。   [授予权限]
```

- **位置必须在统计数字之上**：下面三格「上次同步 / 待同步 / 设备数」看着一切正常，可权限缺着
  时任何一次同步都必然超时——用户会拿着正常的数据去查 WiFi、路由器，全错方向。
- 按钮回包仍是 `granted=false`（用户取消 / 系统已永久拒绝）时，补一条 toast
  `sync.lan_perm_denied` 指路「系统设置 → 应用 → PasswordMS → 权限」，**警示保留**。
- 从系统设置切回前台自动重查（`RESUME_EVENTS` 两条链路），用户开完权限回来警示即消失。

### 6.42 「待同步」的归因行（D-151，1.5.8）

状态页三格统计（上次同步 / 待同步变更 / 设备数）里的第二个数字，原来只有数字本身。

**问题形态**：主人电脑上有 4 条配对记录（2 台手机 + 重装/重配留下的残影）。残影的
`sync_state` 是空的，`export_changes(空状态)` 恒等于全库条数 → 「待同步」永远停在 58，
同步多少次都不动。屏幕上没有第二处信息能解释它，用户只能反复点「立即同步」。

#### 6.42.1 排版

数字格下方紧跟一行 `pms-meta`（负 margin 抵掉栅格 bottom gap，让它贴住数字，
明确是「这个数字的注解」而不是页面脚注）：

| 情形 | 文案 | 颜色 |
|---|---|---|
| 最落后设备**同步过** | `最落后：手机-3dd4390a` | 次要色（`--pms-muted`） |
| 最落后设备**从未同步过** | `最落后：手机-3dd4390a（这台设备从未同步过，同步其它设备不会让这个数下降）` | **警示色**（`--pms-warning`） |

第二态用警示色的理由：它意味着「你继续同步也不会让这个数字下降」，与「只是落后一点」
是两种完全不同的处境。后者点一下就好，前者需要去设备页处理那条记录。

#### 6.42.2 只在有归因时渲染

条件 `pending_changes > 0 && pending_device_name`。两个都要：

- 只判数字 → 没有配对设备时后端给不出名字，会渲染出半句话（`最落后：`）；
- 只判名字 → 数字为 0 时仍顶着一行「最落后：xxx」，白占地方且自相矛盾。

#### 6.42.3 不做的事

- **不改数字口径**：仍然取最落后对端（D-56）。把数字改小会让用户以为已经同步完了。
- **不自动清理残影**：D-70 已裁定，清理等于静默删配对关系，`sync_key_wrapped` 不可
  恢复。归因行只是把「该处理哪一条」指出来，处置权在用户手上（设备页逐行「解除配对」）。

### 6.43 侧栏条目数（D-152，1.5.9）

主人诉求：同步完之后**无法判断有没有丢数据**。分组名后加组内条目数。

#### 6.43.1 位置与排版

```
┌─────────────────────────────┐
│ 🔑 全部                     12 │   ← total
│ ⭐ 收藏                      3 │   ← favorites
│ 分组                          │
│ 📁 身份账号                  8 │   ← folder.item_count
│ 📁 工作                      1 │
│ 另有 2 条未分组                │   ← 仅 ungrouped > 0
└─────────────────────────────┘
```

- 数字**右对齐**（`.side-name` 吃掉剩余宽度 + `min-width: 0` 保证长分组名走 ellipsis 而不顶飞数字）；
- `font-variant-numeric: tabular-nums`：数字变化时行宽不抖，几组纵向扫一眼就能比大小；
- 字号 `0.76rem`、常态 `--pms-muted`；选中行跟随 `--pms-accent`（否则在 `--pms-accent-soft` 底上看不清）；
- `min-width: 1.5em` 保证个位数与两位数对齐。

#### 6.43.2 `0` 必须显示

需求里最容易做反的一条：**空分组显示 `0` 而不是留白**。一个分组突然变成 0 条，正是
「同步会不会丢数据」这个疑问最需要被看见的形态；藏起来等于帮用户忽略它。

`0` 值只把不透明度降到 `0.72`，**不换更淡的色阶**：`--pms-faint` 在 12px 上对比度不够，
会让最该看见的那个 `0` 变成最难看清的那个。

#### 6.43.3 「另有 N 条未分组」

未分组条目不属于任何分组行。缺这一句时「各组数字加起来 ≠ 全部」——用户很可能把这个
差额直接读成「同步丢了」。所以只在 `ungrouped > 0` 时于分组列表末尾显示一行说明文字
（不可点、不吃行高，`0.74rem` / `--pms-faint`）。

#### 6.43.4 不显示的地方

- **不在 `ItemList` 顶部加「共 N 条」**：那里天然跟随筛选，加上去反而让人以为「筛选 = 总数」。
  侧栏的「全部」才是总数。
- **不动 `.side-head` 的标题**（它现在显示 `folder.all`，是既有问题，与本轮无关，避免混改）。

### 6.44 「未分组」从说明文字升级为视图入口（D-153，1.5.10）

主人原话：「显示另有 4 条未分组，但我怎么从 100 多条里找出这 4 条？未分组的也应该可以点击后筛选出来。」

#### 6.44.1 为什么不能复用 `selectedFolderId === null`

`null` 已经是「全部」的含义。用同一个值兼任「未分组」，点进去会列出全库 100 多条 ——
**比没有入口更受挫**：用户以为筛选没生效。所以：

- wire 契约新增独立参数 `ungrouped_only`（`list_items` 的第四个可选参数）；
- 前端 store 新增独立布尔位 `vault.ungroupedOnly`；
- 后端在命令层分流到 `repo.list_ungrouped_items()`，`folder_id` 被忽略（语义更具体的优先，
  避免「两个矛盾筛选 → 空列表」这种无法解释的结果）。

#### 6.44.2 位置与形态

```
┌─────────────────────────────┐
│ 🔑 全部                     12 │
│ ⭐ 收藏                      3 │
│ 分组                          │
│ 📁 身份账号                  8 │
│ 📁 工作                      1 │
│ 📥 未分组                    4 │  ← 现在可点，选中时同样有 2px 竖条
└─────────────────────────────┘
```

- **位置不变**（原来那句说明文字的位置）：上一版刚教会用户在这里看差额，不必再挪一次；
- **D-156 起按 `ungrouped > 0` 条件渲染**（主人 2026-10-31 要求「当未分组为 0 时，就把未分组的
  标签给隐藏掉」）：0 条的入口点进去必然是空列表，常驻只多一行占位。判据见 §6.47；
  > 上一版（D-153）在这里写的是「不再按 `ungrouped > 0` 条件渲染，恒在、无条目时显示 `0`」——
  > 那条理由是「入口按数据闪现/消失会让『未分组视图在哪』变得不可预期」。实际用起来，
  > 0 条时的这一行更接近噪音，主人选择隐藏。**放开条件时必须带 `|| ungroupedOnly` 这个例外**，
  > 理由见 §6.47.1。
- 图标用新增的 `inbox`（收件箱），**不用 `folder`**：同款图标会被读成「还有一个叫未分组的组」；
- `0` 值的样式沿用 `.side-count.is-zero`（只降不透明度，不换淡色阶）—— 现在只在
  「正停在未分组视图且已变 0」时会用到。

#### 6.44.3 视图互斥：三个同级视图只能亮一个

「全部 / 收藏 / 未分组」是**同级单一视图**（不是可叠加的筛选位）：

| 动作 | `selectedFolderId` | `favoriteOnly` | `ungroupedOnly` |
|------|--------------------|----------------|-----------------|
| 点某分组 | 该组 id | false | false |
| 点「全部」 | null | false | false |
| 点「收藏」 | 保留当前组（既有叠加行为） | 取反 | **false** |
| 点「未分组」 | null | false | **true** |

**「全部」行的 `active` 判据必须显式排除 `ungroupedOnly`** —— 它的判据是
`selectedFolderId === null && !favoriteOnly`，而「未分组」视图下 `selectedFolderId` 也是 `null`。
漏掉这一条，侧栏会同时高亮两行。这是本轮最容易犯、且不报错的错。

#### 6.44.4 后端：三作用域共用一个筛选器

`FolderScope::{All, Ungrouped, Folder(id)}` 枚举，**不用空串哨兵**：哨兵靠约定成立，
某处漏传就变成「列表突然空了」而不是报错。

未分组判据与 `item_counts().ungrouped` **逐字一致**（`item.folder_id.is_none()`）：
侧栏写「4 条未分组」、点进去列出 5 条，比没有入口更糟（D-150/D-151 同型的「不报错但不对」）。

筛选与排序走同一个 `list_scoped()`，`list_items` / `list_ungrouped_items` 都只是薄包装 ——
分成两份实现迟早只改一边，「未分组里的顺序和全部视图不一样」没人会报 bug。

#### 6.44.5 搜索与收藏的叠加语义

- 未分组视图内搜索**只在未分组范围内**匹配；搜不到就是空列表 +「没有匹配的条目」，
  **绝不退回全库**（退回全库 = 用户以为未分组里有那 100 多条）；
- `favorite_only` 在未分组作用域内照常生效（收藏是条目标记，不是视图）。

#### 6.44.6 保存回落（D-81）

`ItemFilter` 新增第四位 `ungroupedOnly`。在未分组视图里新建了一个**带分组**的条目时，
只清 `ungroupedOnly`（不清 query、不清组），保住「保存成功的条目必须立刻可见」这条硬保证。
漏掉这一位，就是 D-81 那个「保存就消失」在未分组视图里复现。

#### 6.44.7 守门

- 行为：`crates/passwordms-core/tests/d153_ungrouped_filter.rs`（5 例，核心断言是
  `list_ungrouped_items().len() == item_counts().ungrouped`）；
- 接线与文案：`src/lib/d153-ungrouped-filter-guard.test.ts`（9 例）、`folder-label.test.ts`；
- 变异验证过 4 条：`selectUngrouped` 不立标记、`FolderScope::Ungrouped` 判据失效、
  列表行不渲染分组、`active` 漏排除 `ungroupedOnly` —— 全部真红。

### 6.45 条目必须说明自己属于哪个分组（D-154，1.5.10）

主人原话：「其实目前用户只能看到每个分组里有哪些条目，但不知道某个条目是属于哪个分组。」
「只有在编辑条目的时候可以选择分组，阅读条目时并不知道该条目所属分组。」

分组与条目的关系在界面上原本是**单向可见**的：能从组看条目，不能从条目看组。

#### 6.45.1 两处显示

| 位置 | 形态 | 理由 |
|------|------|------|
| 列表行副行 | `登录 · 工作` | 扫列表时逐行都能读出归属，不用点开 |
| 详情页脚 | `📥 分组: 工作`（与「更新于 / 修订」同一排，排第一） | 阅读态（不点「编辑」）就能看到 |

> **位置已经改过一次**：D-154（1.5.10）首发时放在**标题旁徽标**，理由写的是「页脚小字要
> 滚到底才看得见」。主人装上后实测反馈「条目里的分组名放在上面，把原来的名字给挤掉了」——
> 长组名把标题挤成省略号，等于用「看得见分组」换掉了「看得见是什么」。D-155（1.5.11）
> 改为页脚第一项，取舍过程见 **6.46**。上表的形态以 D-155 为准。

#### 6.45.2 三态，不是两态

| `folder_id` | 显示 | i18n key |
|-------------|------|----------|
| `null` / `undefined` / 空串 | 未分组 | `folder.ungrouped` |
| 命中 `vault.folders` | 组名原文 | （直接用组名） |
| 指向不存在的组 | 未知分组 | `folder.unknown` |

第三态**不许冒充「未分组」**：侧栏「未分组 N 条」里并不包含它，冒充等于制造一个新的、
没人会报错的矛盾读数。正常路径不会有悬空引用（D-96 已校验草稿的 `folder_id`），
但旧数据与同步残留仍可能造出来。

`vault.folders` 是独立 IPC 拉取的**全量**分组列表（与列表筛选无关），所以「全部」视图里
也能正确映射。传筛选后的子集会把手脚正常的条目误判成 `unknown`。

#### 6.45.3 窄屏：谁先被截断

- 列表行：类型 `flex: 0 0 auto`（**不截断**），组名 `flex: 0 1 auto` + ellipsis。
  类型只有「登录 / 笔记 / 附件」几个固定短词，被挤掉会让组名看起来像类型。
- 详情页脚：`max-width: 12rem`，全名靠 `title` 悬停提示；`flex-wrap: wrap` 让三项放不下时
  整体换行（不换行就会各自被压扁）。
- 徽标/页脚里的文本**必须单独成块**（`.detail-foot-folder-name`）：flex 容器里的裸文本会变成
  匿名 flex item，`text-overflow: ellipsis` 对它不生效，长组名就会把相邻项顶掉。

#### 6.45.4 不显示的地方

- **不在侧栏分组行上再标一次分组名**：那一行本身就是分组，属于冗余；
- **不在拖拽浮动标签上分组名**：拖拽时的认知负担已经够高。

### 6.46 分组标签从标题旁挪到页脚（D-155，1.5.11）

主人原话：「条目里的分组名放在上面，把原来的名字给挤掉了。要把分组名放在页脚的版本一排。」

#### 6.46.1 为什么会挤掉标题

`.detail-titles` 是 `display: flex`，三件事同时成立时才出问题：

1. `h2` 是**唯一允许收缩**的项（`min-width: 0` + `overflow: hidden` + ellipsis，D-103 为
   修「类型徽章被挤成竖排」而加）；
2. 类型徽章与分组徽标都是 `flex-shrink: 0`（D-103 明确要求徽章永不换行/压缩）；
3. 分组名是**用户自由输入**，宽度无上限。

于是 `h2` 的可分配宽度 = 容器宽 − 两个徽标 − gap。类型徽章只有「登录 / 笔记」两三个字，
宽度可控；分组名一长，被挤掉的就是标题本身，显示成 `工作帐…` 这种残句。

**这是一类「新功能吃老功能的空间」的缺陷**：每个部件单独看都符合规范（徽章不压缩、标题可
ellipsis），组合起来就变成了「为了看见 A 而看不见 B」。

#### 6.46.2 改法

| 位置 | 改前 | 改后 |
|------|------|------|
| 头部 `.detail-titles` | `h2` + 类型徽标 + 分组徽标 | `h2` + 类型徽标（回到 D-103 原结构） |
| 页脚 `.detail-foot` | `更新于` / `修订` | `📥 分组: 名称` / `更新于` / `修订` |

页脚是 `margin-top: auto`，内容不足一屏时贴在可视区**底部**，不是「滚到底才出现」——
6.45.1 当初否掉页脚时把这一点想岔了。内容超过一屏时页脚确实在文末，但那时标题就在顶部
可见，「是什么」与「在哪」不再互相抢位置。

#### 6.46.3 三项同排的窄屏处理

- `.detail-foot` 加 `flex-wrap: wrap`，`gap: 0.3rem 1rem`（行距 < 列距，换行后两行贴得紧）；
- 分组项 `max-width: 12rem` + `min-width: 0` + ellipsis，全名走 `title`；
- `is-none`（未分组 / 未知分组）仍用 `--pms-faint`：弱化但可见。

#### 6.46.4 守门

`d153-ungrouped-filter-guard.test.ts` 新增 3 例（共 12 例）：

| 断言 | 防的是 |
|------|--------|
| `<header>` 区间不含 `folderText` / `folderTag` | 分组被放回标题区，标题再被挤 |
| `<footer>` 区间同时含分组、`item.updated`、`item.rev` | 分组被挪到别处或与元信息拆成两排 |
| `.detail-foot { … flex-wrap: wrap; }` | 窄屏三项互相压扁 |

切片辅助 `section()` 找不到标记时返回空串 → 断言前先钉 `length > 0`，否则
`not.toContain` 会把「切片失败」读成通过（本轮变异测试的同一类假绿陷阱）。

变异 2 条全真红：分组搬回头部、删 `flex-wrap`。

### 6.47 未分组为 0 时隐藏入口（D-156，1.5.12）

主人原话：「当未分组为 0 时，就把未分组的标签给隐藏掉。」

#### 6.47.1 判据必须带一个例外

```svelte
{#if vault.counts.ungrouped > 0 || vault.ungroupedOnly}
```

只写 `> 0` 会造出一个真实故障：**用户正停在未分组视图里，删掉最后一条**（或把它移到分组）
→ 读数归 0 → 入口连同 `active` 高亮一起消失 → 用户卡在一个空列表里，侧栏没有任何高亮项，
看不出自己在哪，也不知道怎么回去（只能猜到点「全部」）。

这是筛选型 UI 的通则：**被选中的筛选项不因结果为空而消失**。列表可以空，选中态必须还在。

`vault.counts.ungrouped` 是 D-152 的**全库**读数（与当前筛选无关），所以判断不受视图影响；
`vault.ungroupedOnly` 只在真的停在该视图时为 true。

#### 6.47.2 与「分组行 0 条仍显示」的区别

| | 分组行 | 未分组行 |
|---|---|---|
| 0 条时 | **仍显示**（`0` 降不透明度） | **隐藏** |
| 为什么 | 它是数据容器，「某组突然变 0 条」正是同步丢数据最需要被看见的形态（§6.43.2） | 它是**视图入口**，0 条点进去必然是空列表，常驻只是占位 |

两者看起来矛盾，实则角色不同：一个是**读数**，一个是**入口**。D-152 定「0 也要显示」时
针对的是读数；D-153 把它升级成入口后照搬了这条规则，D-156 才把它分清楚。

#### 6.47.3 守门

`d152-item-counts-guard.test.ts` 原第 3 例「未分组行恒在」改为「未分组为 0 时隐藏入口，
但正停在该视图时例外」，断言正则钉住**两个条件都在**：

```ts
expect(side).toMatch(/\{#if vault\.counts\.ungrouped > 0 \|\| vault\.ungroupedOnly\}/);
```

第 2 例标题从「0 条也要显示」改为「**分组的** 0 条也要显示」，避免与新规则读起来打架。

变异 2 条全真红：① 判据退化成只 `> 0`；② 整个 `{#if}` 去掉（回到恒在）。
### 6.48 移动端顶栏标题 = 当前分组名（D-157，1.5.13）

主人原话：「在手机端，由于左侧标题栏是隐藏的，在显示条目列表时，不知道当前处于哪一个分组。
可以把顶部的『全部条目』改成当前分组名吗？」

#### 6.48.1 位置感的唯一落脚点

| | 桌面端（≥768px） | 移动端（<768px） |
|---|---|---|
| 侧栏 | 常驻可见，当前分组行高亮 | 收进抽屉，**默认不可见** |
| 顶栏标题 | 品牌名 `app.title` | 原为段落名（`nav.items` =「全部条目」） |

桌面端靠侧栏高亮就能回答「我在哪个分组」；手机端侧栏不在眼前，顶栏是**唯一的位置提示**。
而它原来固定显示段落名 —— 进了「工作」组也照旧写「全部条目」，等于一直在回答
「你在条目区」这个用户从没问过的问题。

#### 6.48.2 取值表

| 列表作用域 | 顶栏标题 |
|---|---|
| 全部 | `全部条目`（`nav.items`，与改动前一致） |
| 选中某分组 | **组名本身**（不加「分组：」前缀——顶栏只有一行，前缀会挤掉组名） |
| 仅收藏 | `收藏`（`nav.favorites`，与侧栏行同一文案源） |
| 未分组视图 | `未分组`（`folder.ungrouped`） |
| `folder_id` 悬空 | `未知分组`（`folder.unknown`） |
| 健康 / 回收站 / 同步 / 设置 | 不变，仍为段落名 |

三态判定复用 §6.45 的 `folderLabelOf`，**不另写一份**：列表行说「未分组」而顶栏说
「未知分组」，就是 D-150/D-151 那类自相矛盾的读数。

#### 6.48.3 三个刻意的取舍

1. **详情态不退回段落名**。进了条目后标题若从组名跳回「全部条目」，每点一次条目就丢一次
   位置感。标题在列表→详情之间保持不变，配左侧返回箭头正好是一条面包屑。
2. **搜索时不改标题**。搜索词是筛选条件、不是位置，「工作」组里搜「mail」仍在「工作」组。
3. **分组列表为空时不退回「全部条目」**。解锁瞬间 `folders` 与 `items` 同批拉回，理论上
   同步到达；但若真为空还写「全部条目」，就是对「我在工作组里」这件事撒谎。宁可显示
   「未知分组」（可被用户当异常报上来），也不显示一个确定错误的答案。

#### 6.48.4 长组名不许撑破顶栏

组名由用户自由输入、宽度无上限。原 `.tb-title-mobile { display: inline }` 下
`text-overflow` 不生效，长组名会顶开右侧 ⋯ 按钮、把顶栏撑出横向滚动条（与 D-37 同型）。

```css
.tb-title-mobile {
  display: inline-block;   /* inline 下 ellipsis 不生效 */
  min-width: 0;            /* flex item 默认 min-width:auto，不会被压到内容以下 */
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.topbar-brand { min-width: 0; flex: 0 1 auto; }   /* 让上面的 max-width 有参照物 */
```

**只写在 `@media (max-width: 767px)` 内**：≥768px 布局与改动前逐像素一致。

#### 6.48.5 守门

- `list-scope.test.ts`（8 例）：八种输入 → 八种读法，含「空 folders 不退回全部条目」与
  「优先级固定：收藏 / 未分组先于 folderId」。
- `d157-mobile-scope-title-guard.test.ts`（4 例）：顶栏绑的是 `scopeLabel` 而非
  `ui.t(sectionLabel)`（反向断言钉死旧写法不许回来）；三个作用域位全传；
  只在 `inItems` 替换；`.tb-title-mobile` 可收缩 + ellipsis 且**不得**回到 `display: inline`。
- 变异 4 条全真红：顶栏退回段落名、漏传 `favoriteOnly`、`display` 退回 `inline`、
  `list-scope.ts` 的 `folderId` 分支失效。

### 6.49 搜索筛选不能变成「隐形状态」（D-158，1.5.14）

主人原话（附截图）：「刚刚在搜索框里输入一个字母『j』筛选出一些条目，现在想回到所有项目，
回不去了，不管切换到哪个分组都是处于筛选结果状态。切换标签再回来也不行。」

#### 6.49.1 截图里最刺眼的一点

**搜索框是空的，列表却只有 5 条**。任何「筛选还在生效」的状态，用户在界面上都必须能找到
它的痕迹 —— 找不到就是缺陷，不管底层逻辑多正确。

#### 6.49.2 三条规则

| # | 规则 | 落点 |
|---|------|------|
| 1 | 搜索框显示值 ≡ 实际生效的筛选词（空闲时） | `ItemList` 挂载初值取 `vault.query` + 空闲对齐 |
| 2 | ~~切视图（分组 / 收藏 / 未分组）清空搜索词~~ **已废止（D-159）** | 现行为见 §6.50 |
| 3 | 切标签往返**保留**搜索词 | 由规则 1 的挂载初值负责恢复 |

规则 2 与 3 看似矛盾，区分的是动作性质：**切分组是导航**（换位置 → 重置临时条件），
**切标签是暂时离开**（回同一位置 → 保留现场）。

> **规则 2 在 v1.5.15 被推翻**（D-159）：主人装上 1.5.14 后说「搜 j → 点侧栏『个人』，
> 搜索框不应该自动清空，应该只显示『个人』分组里 j 的搜索结果」。规则 1 才是本 bug 的正解，
> 规则 2 是顺手多做的、用销毁状态冒充可见性。现行语义见 §6.50。

#### 6.49.3 空态必须区分「没有」和「筛掉了」

| 状态 | 图标 | 文案 |
|---|---|---|
| 库里没有条目 | `key` | 还没有条目 |
| 有搜索词但没有匹配 | `search` | **没有匹配的条目** |

共用一句「还没有条目」会让搜不到东西的人以为数据丢了 —— 这与 D-152 那条
「待同步 58 让用户怀疑丢数据」是同一类焦虑。判据用**生效值** `vault.query`，
不是打字中的本地 `query`：空态解释的是「列表为什么是空的」，列表按 store 里的词过滤。

#### 6.49.4 守门

- `d158-search-echo-guard.test.ts`（8 例）：初值、空闲对齐判据、`cancelDebounce` 双清、
  提交顺序、先立 pending、卸载清理、空态分流、四语言键。
- `vault.test.ts` 新增 4 例（行为）：三个视图切换都清词、**新请求真的不带旧词**
  （只看 `query === ''` 不够 —— 界面清了但数据还筛着是最坏形态）、空词不推进 epoch、
  打字不推进 epoch。
- 变异 8 条全真红。

### 6.50 分组是范围，搜索是条件（D-159，1.5.15）

主人原话：「这样改不对！搜 j → 直接点侧栏『个人』，搜索框不应该自动清空，应该只显示
『个人』分组里 j 的搜索结果。」

#### 6.50.1 一句话规则

**换范围不清条件。** 侧栏四个入口（分组 / 未分组 / 仅收藏 / 全部）只改「看哪一片」，
搜索框里的词只由用户自己改（打字或点 ✕）。

把两者当成互斥是 1.5.14 的判断错误。它们本来就是叠加的：`范围 ∩ 关键词`，
数据库那条 `list_scoped` 从 D-153 起就是这么查的 —— **后端一直是叠加的，是前端单方面清零**。
界面行为应当和后端语义同构，否则用户点一下侧栏就得到和筛选条件无关的结果。

#### 6.50.2 视觉上怎么让「词还在」不刺眼

| 位置 | 显示什么 | 为什么 |
|---|---|---|
| 搜索框 | 词 + 右侧 ✕（词非空即渲染） | 条件必须看得见、出口必须摸得到 |
| 手机顶栏标题 | **只显范围**（组名 / 未分组 / 全部条目） | 标题答「我在哪」，搜索框答「我在找什么」，混在一行会都读不清（D-157 取舍不变） |
| 侧栏 | 计数气泡写库内总数，不随搜索变 | 数字是核对「同步有没有丢数据」的判据（D-152） |

#### 6.50.3 空态：两种「空」必须说成两句话

| 状态 | 图标 | 文案 | 额外 |
|---|---|---|---|
| 库里（或该范围）没有条目 | `key` | 还没有条目 | 无 |
| 有搜索词但没命中 | `search` | **没有匹配「{q}」的条目** | 「清除搜索」按钮 |

第三列那个 `{q}` 是 v1.5.15 补的。搜索词跨分组保留之后，「个人组里真的没东西」和
「个人组里没有 j」在界面上**长得一模一样**，只差这一个词；不写出来，用户会拿 3.40 那种
空态去判断「这组是不是空了」。

空态里的「清除搜索」按钮点下去只清词、**不动分组** —— 用户刚才选的组是他选的，
我们只负责把他自己的条件还给他。

#### 6.50.4 守门

- `d159-search-scope-guard.test.ts`（5 例）：三个切换函数体零 `this.query` / `queryEpoch`
  写入、`resetQueryOnNavigate` 不存在、空态带词 + 出口、四语言 `{q}` 占位符、挂载初值。
- `vault.test.ts` D-159 段（5 例，行为）：切分组/收藏/未分组都保留词且**新请求带词**、
  回「全部」仍是同一个词、用户清空后不会被找回来、打字不推进 epoch。
- 变异 4 条全真红（偷偷清词、空态不写词、去掉清空按钮、泰语缺占位符）。

### 6.51 组名只在「列表混了多家」时显示（D-160，1.5.16）

主人原话（附超长组名截图）：「只有为全部（全部条目）这里才显示分组名，如果已经在某分组里
了，这里就没有必要显示分组名了。」

#### 6.51.1 列表副行显示什么

| 视图 | 副行 | 说明 |
|---|---|---|
| 全部 | `登录 · Commander 办公` | 混了各家，组名是唯一归属线索（D-154） |
| **收藏** | `登录 · 个人` / `登录 · Commander 办公` | **仍显示**：收藏跨组，看着像全部却更需要组名 |
| 某分组内 | `登录` | 20 条同一个组，组名重复 20 遍只是噪音 |
| 未分组 | `登录` | 每行都写「未分组」＝ 同一句话念 20 遍 |

**类型永远显示，组名可省略。** 类型只有几个定长词（登录 / 笔记 / 附件），组名是用户
自由输入、没有长度上限——所以被截断的只能是组名（D-155 的同一条判据：别让新信息挤掉老信息）。

#### 6.51.2 为什么收藏是那个例外

判据若写成「没选分组就显示」，收藏会被一起关掉（它的 `selectedFolderId` 也是 `null`）。
但收藏页里同时躺着来自「个人」和「Commander 办公」的条目——那才是真正需要归属提示的地方。
所以判据是「**当前列表里会不会出现不同分组的条目**」，不是「用户点没点分组」。

#### 6.51.3 详情页不跟着变

详情页脚仍然四个视图都显示分组。详情是单条视角（「我这一条是谁家的」），
从搜索结果点进去时尤其需要；页脚是单排 `flex-wrap`，长组名自己省略，不挤别人。
列表是并排 20 行，才有「重复」这件事。

#### 6.51.4 守门

`list-scope.test.ts` D-160 段 6 例（含「收藏显示」这条关键例外）+
`d160-row-folder-visibility-guard.test.ts` 4 例（`{#if}` 包住分隔符与组名、类型在 if 外、
三个状态位都传、`is-none` 与 ellipsis 仍在）。变异 4 条全真红。

### 6.52 「收藏」是一次跨组的读法（D-161，1.5.17）

主人原话：「『个人』和『Commander 办公』各收藏一条……从全部跳到收藏才 2 条都有。」

#### 6.52.1 四个入口各自的含义

| 侧栏入口 | 看的是哪一片 | 顶栏标题 | 副行组名 |
|---|---|---|---|
| 全部条目 | 全库 | 全部条目 | 显示 |
| 某分组 | 那一组 | 组名 | 隐藏（D-160） |
| 未分组 | 全库中无组的 | 未分组 | 隐藏（D-160） |
| **收藏** | **全库中被收藏的（跨组）** | 收藏 | **显示**（D-160） |

「收藏」和「全部」一样是**跨组**的读法：它不隶属任何分组，点它就必须离开当前分组。
之前它带着上一个分组进查询，于是同一份收藏在不同入口看到不同条数 ——
顶栏写「收藏」、气泡写 2、列表 1 条，三处读数互相矛盾（D-152 那一族）。

#### 6.52.2 退出收藏去哪

**去「全部」**。界面上从未出现「上次的分组」这个东西（侧栏高亮始终只有一个），
所以也没有可回的位置；若偷偷记住并跳回去，用户会觉得「点了下收藏，怎么被扔进了某个组」。
想看某组就再点那组，一步。

#### 6.52.3 没有一起改的

收藏为空时的空态仍与「库里为空」共用一句「还没有条目」。这是 D-152 那族问题的
另一个分支（「收藏里没有」≠「库里没有」），本轮**未改**：主人这轮只报了「显示不全」，
空态措辞属于独立的一条，留着单独立项，不在修 bug 时顺手扩围。

### 6.53 两步验证字段：两个入口 + 一块面板（D-162，1.5.18）

#### 6.53.1 布局

`TOTP 密钥` 输入框下方是一行两个小按钮（`pms-btn is-ghost is-sm`），与「添加字段」同族：

```
TOTP 密钥
[ BASE32 或 otpauth://            ]
[ ◫ 扫码 ]  [ ▤ 从图片 ]
（展开时）┌──────────────┐
          │  摄像头预览    │
          └──────────────┘
          对准二维码；也可以把二维码截图后粘贴，或选择图片文件
          [ 取消 ]
```

- **两个入口并列，不设主次**：二维码在自己屏幕上时摄像头基本扫不到，「从图片」才是那条路；
  反过来在另一块屏幕/纸上时摄像头最快。谁是主力取决于场景，界面不该替用户先判。
- 面板打开时同时接受 **Ctrl+V 粘贴截图**（不额外给按钮，提示句里说明即可）。
- 失败原因就地显示在字段下方（`pms-hint is-danger`），不复用 toast：这条信息需要跟着字段
  一起被读到，而 toast 会飘走。

#### 6.53.2 文案的三种语气

| 情形 | 文案取向 | 例子 |
|------|----------|------|
| 没扫到 | 给下一步动作 | 没识别到二维码，换一张更清晰的图再试 |
| 不是两步验证码 | 说清是什么，不吓人 | 这不是两步验证二维码 |
| 参数不支持 | **说清哪一项、当前支持什么** | 这个网站用 8 位验证码，当前只支持 6 位 |

第三行是本功能的重点：不能只说「不支持」，必须让用户知道是**网站要 8 位**而不是我们坏了。
也刻意不回显扫到的内容（可能是任意 URL 或别人的私密串）。

#### 6.53.3 与既有约定的关系

- 按钮外观全部复用 `pms-btn`，新增的 4 条 CSS 只有布局（flex / gap / aspect-ratio / 圆角变量），
  不引入任何颜色与字号（§5.7）。
- 摄像头不可用时（权限被拒 / 无设备）收起预览只留提示与图片入口 —— 不留一块黑框假装在工作。
- 粘贴监听只在面板打开时挂载，且没有图片时不 `preventDefault`：不抢用户在别处的粘贴。
  **（1.5.19 起改为全程监听，见 §6.54：这个条件让粘贴变成了「要点开面板才生效」）**

---

### 6.54 按平台给入口：桌面三个、手机两个（D-163，1.5.19）

#### 6.54.1 布局

**Windows（桌面）** —— 同屏场景是主力，顺序按"离目标最近"排：

```
TOTP 密钥
[ BASE32 或 otpauth://            ]
[ ▤ 从图片 ]  [ ▣ 粘贴截图 ]  [ ⧉ 截图 ]  [ ◫ 扫码 ]
```

**Android** —— 手机截图本来就落在相册，`从图片` 已经是最短路径：

```
TOTP 密钥
[ BASE32 或 otpauth://            ]
[ ◫ 扫码 ]  [ ▤ 从图片 ]
```

- 桌面的「扫码」排在最后：它仍然有效（码在另一台设备或纸上时最快），但拿笔记本摄像头
  拍自己这块屏幕是最难对焦的活，不该占据第一顺位。
- 手机**不摆**「粘贴截图 / 截图」两个按钮：Android 读不到剪贴板位图（插件明确不支持）。
  摆一个按了只会报错的按钮，比不摆更糟。

#### 6.54.2 「截图」按钮的交互节奏

```
[ ⧉ 截图 ] 点击
   ↓ 唤起系统截图覆盖层（Win+Shift+S 同一工具）
"已打开系统截图工具，框选完成后会自动读取"     ← 按钮进入 disabled
   ↓ 用户框选
   自动读剪贴板 → 解码 → 填入密钥 + 补空标题
   ↓ 60 秒没等到
"没等到新截图。可以再点一次「截图」，或直接把截图粘进输入框"
```

点完按钮到框选完成之间**没有任何模态框**：用户要能直接去操作那块覆盖层。
按钮 disabled 只是防连点，不遮挡任何东西。

#### 6.54.3 六种结局各自的文案

| 结局 | 文案 | 为什么这么说 |
|------|------|--------------|
| 剪贴板里没图 | 剪贴板里没有图片。先截图（或复制图片），再点「粘贴截图」 | 告诉用户下一步，不是报告"失败" |
| 平台不支持 | 这个平台读不到剪贴板图片，请改用「从图片」 | 给出可用替代 |
| 读图失败 | 读取剪贴板图片失败，请改用「从图片」 | 同上 |
| 截图超时 | 没等到新截图。可以再点一次「截图」，或直接把截图粘进输入框 | 两条出路都给 |
| 截图工具打不开 | 打不开系统截图工具，请改用「从图片」或「粘贴截图」 | 同上 |
| 解出码但不是 TOTP | 这不是两步验证二维码 | 沿用 §6.53.2 的语气 |

**没有一种结局是"什么都不说"**：按钮点下去没有反应，用户唯一的结论是"这软件坏了"。

#### 6.54.4 粘贴不再需要先开面板

截图后直接 `Ctrl+V`，无论面板开没开、焦点在哪个输入框，只要剪贴板里是图片就会被接住。

安全性靠「剪贴板里有没有 `image/*`」来保证，而不是「某个面板是否展开」：
粘文本时一个字节都不碰，原行为照常。这是 §6.53.3 那条旧约定的修正——
旧写法把「不要抢用户的粘贴」错解成了「必须有个开关」。

#### 6.54.5 图标

新增两个（24×24 stroke，与既有图标同族）：
- `clipboard`：粘贴截图
- `crop`：截图 —— **不用相机图标**。这里的动作是"框选屏幕"，用相机只会让人以为又要点开摄像头，
  而 §6.53 那份面板打开后正是摄像头预览。

---

### 6.55 「截图」会暂时把窗口藏起来（D-164，1.5.20）

#### 6.55.1 为什么这是必须的，不是锦上添花

点「截图」的动机十有八九是**二维码就在我这个窗口后面**：网页开在浏览器里、App 开在手机上。
窗口不藏，覆盖层截到的是 PasswordMS 自己的界面——用户框了半天，框到的是自己的密码列表。

#### 6.55.2 节奏（约 1.4 秒，用户看到的是覆盖层）

```
[ ⧉ 截图 ] 点击
   ↓  主窗口隐藏（180 ms 等动画结束，否则截到的还是没消失的那一帧）
   ↓  唤起系统截图覆盖层（此时屏幕内容已被冻结成快照）
   ↓  1.2 s 后主窗口恢复并取回焦点
"已打开系统截图工具，框选完成后会自动读取"            ← 按钮 disabled
   ↓ 用户框选
   自动读新图（序号 / 指纹二级判据）→ 解码 → 填入密钥 + 补空标题
```

**关键判断：恢复窗口的时机不依赖「用户是按 Esc 还是松开鼠标」。** 覆盖层一出现，
屏幕内容就已经被冻结，之后窗口显示与否都不影响框选结果。所以不必等一个拿不到的信号——
用户中途取消时窗口也已经回来了，不会出现「藏起来就再也不见」。

#### 6.55.3 不许出现的两种形态

| 形态 | 后果 |
|---|---|
| 窗口藏了但 `action` 抛错时没恢复 | 用户失去主窗口，比截图失败严重得多 → `show()` 必须在 `finally` |
| 无条件 `show()` | 把用户自己最小化的窗口也弹出来 → 必须以「真的藏过」为条件 |
| 藏到下个事件才恢复（等框选结束） | 取消截图后窗口一直不见 → 只藏 1.2 s |

#### 6.55.4 文案不变，只多了一条隐含前提

六种结局（§6.54.3）不变。唯一变化：等新图的上限从 60 s 缩到 30 s——窗口此刻已经回来，
用户随时能重试，没有理由让一个后台轮询跑满一分钟。

#### 6.55.5 Ctrl+V 不再需要先点任何按钮（D-163 的承诺在这一版才真正兑现）

1.5.19 已经把粘贴监听从「扫码面板打开时」改成「编辑器挂载期间全程」，但**取图仍依赖
`DataTransfer` 里出现 `image/*`**。桌面 WebView2 经常不把剪贴板位图转过来，于是事件来了、
内容没来、函数静默返回——表现依然是「按了没反应」。

现在粘贴有三条路，任一条通即可：

1. `DataTransfer` 里有图片文件 → 直接解码；
2. 有文本 → **原样放行**（用户可能就在粘手抄的 Base32 密钥，一个字节都不碰）；
3. 两者都没有 → 转原生读图（即「粘贴截图」按钮那条已验证可用的路）。

再加一条兜底：按住 Ctrl+V 后 200 ms 内若连 paste 事件都没来，也转原生读图。
**用户不该知道这些分支的存在，他只需要"截图之后按 Ctrl+V 就能填上"。**


### 6.56 「截图」现在自己抓屏：冻结画面 + 拖框（D-165，1.5.21）

**改的是这一层的行为，不是按钮长相**：按钮仍是 `crop` 图标 +「截图」，仍在桌面分支的
第三位（从图片 / 粘贴截图 / 截图 / 扫码）。变的是点下去之后发生的事。

**时序（用户视角）**：

1. 窗口消失（约 0.2 s）；
2. 窗口回来，整块屏幕变成一张**静止的图**铺满窗口，顶部一条提示：
   「拖动框住二维码，松开即识别；Esc 取消」，右侧「取消」按钮；
3. 鼠标在图上变成十字光标，按下拖动出现高亮框，**框外压暗**；
4. 松开 → 立刻识别。成功则填入密钥、提示层消失；失败则提示留在图上，可**直接再框一次**。

**为什么窗口只消失 0.2 秒**：抓屏发生在窗口消失之后，抓完就把窗口还回来。窗口里显示的
是抓下来的那份像素，所以它什么时候回来都不影响用户框到的内容 —— 这也是与 1.5.20 的
根本差别（那一版窗口回来时画面是活的，窗口自己被框了进去）。

**必须保持的三条视觉约定**：

- 框选层铺满**整个窗口**（不是只铺编辑区）：用户注意力在图上，任何露出编辑器的缝隙都会
  让人以为「这是可以点的普通界面」；
- 图层层级 200，高于通用模态（100）：它是模态里的模态，压在生成器/确认框之上；
- 失败文案用既有 `.pms-hint.is-danger`，位置在顶条下方，**不复用字段下方那条**（字段被
  图盖住了，写在那里等于没提示）。

**取消只有两个入口**：Esc 与顶条「取消」。两者都立即生效、不需要二次确认 —— 这一步没有
任何破坏性后果，快照直接丢弃。

**不给的东西**：不做缩放、不做标注、不做「保留上次框选」。二维码就在屏幕上，
一次拖框足够；加缩放要先解决拖拽与缩放的冲突，收益不成比例。

### 6.57 详情页动态口令一键复制（D-166，1.5.22）

#### 6.57.1 布局

TOTP 行末尾多一个图标按钮，与用户名 / 密码行**同族同尺寸**（`pms-icon-btn` 24px）：

```
动态口令   123 456   27 秒   [ ⧉ ]
```

- 图标 `copy`、`aria-label` = `item.copy_totp`（复制动态口令），四种语言齐备。
- 码未算出（`totpCode` 空串，含刚切进条目、密钥无效两种情形）时按钮 `disabled`：
  复制一个空串还弹「已复制」，比不给按钮更糟。
- 密钥无效进入错误态时，该行只有红字，按钮自然不渲染（错误分支里没有它）。

#### 6.57.2 走的是同一条复制路径，不是另写一份

点它调用的就是用户名 / 密码那个 `copyText(text, field)`：

| 行为 | 来源 |
|---|---|
| 到期自动清空剪贴板（时长见 §6.58，口令不按设置值） | `copySecretWithAutoClear(text, ttl, …)` |
| 倒计时提示行 | 同一个 `copyCountdown` / `copiedField` 状态 |
| 复制 toast 单条化 | 同一个 `dedupeKey='clipboard-copy'` |
| 使用埋点（排序/最近使用） | 同一个 `vault.recordItemUsage` |

**为什么强调「同一条」**：D-135 的教训是同一个参数在两端有两种解释（`0` 秒）。
复制逻辑一旦分叉，必然有一支漏掉清空——而漏掉的那支就是「口令进了剪贴板却永不擦除」。

#### 6.57.3 提示行必须排在所有可复制字段之后

复制用户名/密码时提示行原本紧贴密码行下方。加了口令按钮后，若提示行仍留在原处，
复制口令时提示会出现在**口令行的上方**，读起来像在说另一件事。故整块下移到
TOTP 行之后、备注之前。

#### 6.57.4 文案

| 键 | 用途 | 中文 |
|---|---|---|
| `item.copy_totp` | 按钮 aria-label | 复制动态口令 |
| `editor.totp_now` | 提示行里的字段名（复用，不另造近义词） | 动态口令 |

提示行读作「已复制动态口令，剪贴板将在 N 秒后清空」。字段名走
`src/lib/copied-field.ts::copiedFieldLabelKey()` 查表，`satisfies Record<CopiedField, string>`
保证漏一个字段编译期就报错——模板里的三元表达式只能靠字符串断言，测不出映射本身错位。


### 6.58 动态口令的剪贴板存活时长跟随口令（D-167，1.5.23）

#### 6.58.1 问题

1.5.22 给动态口令加了一键复制，但它沿用**剪贴板设置里的 TTL**（默认 30 秒，可设到 120 秒）。
口令本身每 30 秒换一次，于是出现两种情况：

- 口令只剩 8 秒时复制 → 剪贴板再留 30 秒 → 用户 20 秒后粘出来的是**下一个窗口的码已经生效、
  剪贴板里那个已作废**的值。登录失败，用户完全不知道是「粘到的旧码」。
- 用户把 TTL 设成 120 秒 → 一个口令能在剪贴板里躺四个周期。

「剪贴板还留着」在密码上是保障，在动态口令上是**误导**。

#### 6.58.2 规则

```
普通字段（用户名 / 密码）：ttl = 用户设置值
动态口令：                ttl = min(用户设置值, 当前口令剩余寿命)
```

| 复制时刻 | 设置值 | 实际清空 | 理由 |
|---|---|---|---|
| 剩 12 秒 | 30 | **12 秒** | 口令先死，剪贴板陪它一起死 |
| 剩 25 秒 | 10 | **10 秒** | 用户主动收紧的偏好不能被放松 |
| 剩 30 秒 | 120 | **30 秒** | 口令寿命封顶 |

判定在纯函数 `src/lib/clipboard.ts::planSecretCopy(field, configuredSecs, nowMs)`，
返回 `{ ttlSecs, warnExpiring }`。抽成纯函数是为了能喂数据断言五个边界（1 秒、整周期、
nowMs=0、用户更严、用户更宽）——写在组件里的三元表达式只能靠字符串切片猜。

#### 6.58.3 剩余寿命必须现算，不能读 `totpRemaining`

组件里有个每秒刷新的 `totpRemaining`，看起来很顺手，但它在**刚挂载、或 TOTP 效应还没跑
第一轮时是 0**。照它算就是 `ttl = 0` → `startCountdown(0)` 立刻清空 → 用户粘出空串。
这与 D-135（把 `0` 当「不清空」）是同一类坑：**把「还没算出来」当成「已经到期」**。
故一律用 `secondsRemaining(Date.now())`。

#### 6.58.4 剩余不足 5 秒时改口

只剩 5 秒以内还照实复制（用户可能就是急着用），但 toast 换成 `common.copied_totp_expiring`：

> 已复制动态口令，但它只剩 3 秒就换新码了，剪贴板同期清空

不换的话，用户看到「剪贴板将在 3 秒后清空」会以为是程序抽风——他并不知道口令本身要换码了。
阈值 `TOTP_EXPIRY_WARN_SECS = 5`，四种语言齐备，`{n}` 是**实际** ttl 而不是设置值。

#### 6.58.5 不变的部分

- 提示行文案不改：`common.copied_countdown_field` 的 `n` 直接吃实际 ttl，读起来自然。
- 用户名 / 密码的清空逻辑一字未动（哪怕口令只剩 2 秒，它们照用户的 TTL）。
- `dedupeKey='clipboard-copy'`、代际号 `gen`、使用埋点全部沿用原路径。

### 6.59 详情页的两处「状态归属」修正（D-168，1.5.24）

#### 6.59.1 复制提示只属于复制的那个条目

**现象**（主人实测）：在条目 A 复制用户名 → 切到条目 B、C、D……每个详情页顶部都挂着
「已复制用户名，剪贴板将在 23 秒后清空」。用户会认为程序把 A 的东西串到 B 上了。

**根因**：剪贴板是**全局**资源，提示行却是**详情页的一部分**。1.5.22 的渲染条件只有
`copyCountdown > 0 && copiedField !== null` 两个全局事实，缺「这条提示属于谁」。

**修法**：新增 `copiedItemId`（复制成功时写入当前条目 id），渲染条件收成一个纯函数：

```ts
shouldShowCopyHint({ countdown, field, copiedItemId, currentItemId })
  = countdown > 0 && field !== null && copiedItemId !== null && copiedItemId === currentItemId
```

行为：

| 场景 | 结果 |
|---|---|
| 在 A 复制 → 留在 A | 显示，秒数照常递减 |
| 在 A 复制 → 切到 B | **不显示** |
| 切走再切回 A（仍在有效期内） | **重新显示**，秒数接着走（不重置） |
| 倒计时归零 | 字段与归属一起清空 |

⚠️ `copiedItemId !== null` 这条不能省：详情页没有条目时 `currentItemId` 也是 `null`，
只判相等会在空详情页上渲染提示（`null === null`）。

#### 6.59.2 秘密展示状态按**条目 id** 复位，不按对象引用

**现象**（主人实测）：复制用户名 / 密码 / 动态口令后，动态口令的显示都会消失。

**根因**：复位 effect 原本无条件执行，只靠「读一下 `item`」建立依赖：

```ts
$effect(() => { revealed = false; totpCode = ''; totpInvalid = false; void item?.item_id; });
```

而复制成功会写使用埋点 → `vault.recordItemUsage()` → `await this.load()` → `items` 重建
→ `selectedItem`（getter 里的 `items.find(...)`）返回**新对象引用** → effect 重跑 →
`totpCode` 被清成空串。更要命的是**重新取码要等下一个 30 秒窗口**（TOTP 那条 effect 的
`lastWindow` 没变、不会立即重取），所以界面上是「复制完口令，它就没了，几十秒后才回来」。
`revealed` 同样被反复复位——点开密码后任何列表刷新都会把它藏回去。

**修法**：只认 id。

```ts
let lastResetId: string | null = null;
$effect(() => {
  const id = item?.item_id ?? null;
  if (id === lastResetId) return;   // 同一条目（哪怕对象换了）不复位
  lastResetId = id;
  revealed = false; totpCode = ''; totpInvalid = false;
});
```

改条目时仍然复位——换条目还显示上一条的口令，比「不消失」糟得多。

#### 6.59.3 动态口令本来就该一直显示

回答主人的第二问：**没有任何理由隐藏**。口令是每 30 秒作废的公开读数，不是长期秘密；
藏着它只会让人手抄 6 位数字（两步验证最容易错的一步）。详情页从 1.5.22 起就是常显的，
本轮修的是「复制后误清空」，不是「改成常显」。

常显还有个附带好处：复制口令后你能直接看着它跳到下一个值，从而知道剪贴板里那个已经
过期了——这与 §6.58 的「剪贴板跟随口令寿命」是同一个设计意图的两面。

#### 6.59.4 顺带修掉的一处工程噪音

`Reference/`（参考的第三方密码管理器源码）里的 `vite.config.ts` 会被 `svelte-check`
当作本项目的配置去加载，报 `Cannot find package '@tailwindcss/vite'`。已在
`package.json` 的 `check` 脚本里显式指定 `--config ./vite.config.ts`——
svelte-check 的语义是「指定了这个，下面的配置文件一概忽略」。

### 6.60 设置页：消灭「要不要按保存」这条规则（D-169，1.5.25）

#### 6.60.1 问题

**现象**（主人实测）：「设置里有点乱。哪些设置的改变要点击保存按钮，哪些不要点不知道。
我刚刚设置剪贴板清空时间，以为设置一下数字就好了，结果没有生效。再去看看可能是没有点
保存，而保存按钮离这个设置中间隔了几个卡片。」

根因不是按钮位置，而是**同一页里并存三种生效方式，且没有任何区分**：

| 生效方式 | 控件 |
|---|---|
| 改了立刻生效 | 主题、语言、全局热键、开机自启、自动锁定、快速解锁 |
| **要按底部「保存」** | 剪贴板清空秒数、体检弱口令阈值、体检超期天数 |
| 点了就直接执行 | 导入、导出、压缩、同步配对、改主密码、换库文件 |

而那个「保存」按钮孤零零地悬在「体检」卡与「导入」卡之间——离它服务的剪贴板输入框隔着
整张「快速解锁」卡片。**用户必须记住一种规则，而这个规则在界面上毫无痕迹。**

#### 6.60.2 修法：把第二类删掉

三处输入框改为**失焦即写库**（`onchange`，值变化且失焦/回车时触发，不是每敲一个键都写），
「保存」按钮整体移除，页头加一行：

> 这里的改动都会立即生效，不需要再点保存。

于是全页只剩两种语义，且都不需要记忆：**控件改了就是改了；按钮点了就是做了**。

#### 6.60.3 为什么不是「把按钮做得更明显」

可选方案与取舍：

| 方案 | 问题 |
|---|---|
| 保存按钮吸底常驻 | 仍然要求用户**知道**哪些控件归它管；吸底只解决「找不到」，不解决「不知道」 |
| 给需要保存的卡片打「未保存」角标 | 引入了新的状态机（脏标记），且首次使用前角标不存在，等于什么都没说 |
| **删掉整类**（采用） | 少一个概念，而不是多一个提示 |

#### 6.60.4 实现要点

1. **静默保存 + 失败可见**：逐项提交走 `settings.saveQuiet`（`save` 会连弹三次「已保存」），
   但**失败必须报错**（`settings.save_failed`）——静默失败正是「以为改生效了」的翻版。
2. **写成功后以库里的值为准**（`draft = $state.snapshot(settings.value)`）：后端可能对字段
   有额外规整，界面不该停在「我以为的值」。
3. **数值夹紧抽成纯函数**（`src/lib/settings-clamp.ts`）：最容易错的不是范围，而是三种
   「看着像数字」的输入——空串（`Number('')` 是 **0**，会把剪贴板秒数写成 0 = 复制即清空）、
   小数/文本（要回落而不是写 NaN）、越界（界面显示 200、库里 120 的错位没人发现）。
4. **min/max 与常量同源**：`CLIPBOARD_TTL_MIN/MAX`、`HEALTH_*_MIN/MAX` 直接从
   `constants.ts` 绑到输入框，不再两边各写一个数字。

#### 6.60.5 工程教训：变异脚本会改文件的换行风格

Python 默认 `open(..., 'w')` 在 Windows 上写 `\n` 会转成 `\r\n`。本轮变异脚本因此把
`Settings.svelte`（原本 LF）整体转成了 CRLF，导致两个历史测试
（`vault-compact-ui`、`d115-bio-state-guard`）当场变红——它们用**跨行**字面量
（`'<Modal\n  open='`）做切片，对换行敏感；而单行标记的测试完全看不出来。

脚本已改为 `newline=""` 读写 + 比较前把 CRLF 归一化成 LF、写回时还原原风格。
**变异脚本也是生产代码，它写坏的文件会被当成「代码有问题」去查半天。**

### 6.61 恢复备份：先验后换，失败不留痕（D-170，1.5.26）

#### 6.61.1 问题（Kimi 审计 F-02 / F-03）

「从备份恢复」是这个产品里唯一一个**会覆盖整库**的操作，而它的验收条件比「打开一个
库」宽松得多：

| 检查 | `Container::open`（每次解锁都跑） | 旧 `restore_backup_from` |
|---|---|---|
| magic | ✅ | ✅ |
| `format_version` 受支持 | ✅ | ❌ |
| `header_len != 0` | ✅ | ❌ |
| 头部 JSON 可解析为 `Vault` | ✅ | ❌ |
| 头部具备可打开的最低条件（算法名 / 盐 / 密文非空） | 隐式（解锁时才发现） | ❌ |
| 记录区帧流完整 | 读到哪算到哪 | ✅ |

于是存在一类文件：**能通过恢复校验、恢复后却打不开**。最短的形态是「magic 正确 +
`header_len = 0` + 没有记录区」，旧实现会放行——用户看到「恢复成功」，下次解锁才发现
进不去（`.bak` 是事后补救，不是事务保证）。

第二处（F-03）是覆盖方式：旧实现 `fs::copy(src, dest)` 直接往现库里写。复制中途磁盘满 /
掉电 / 进程被杀，目标库停在「半份旧 + 半份新」，**既不是旧库也不是新库**。

#### 6.61.2 修法

1. **一套判定，两处使用**：抽 `check_prefix()`（magic / 版本 / 头长）给 `open` 与备份
   预检共用，消灭「打开时查、恢复时不查」这种只差一行的漏洞。
2. **恢复前做全检**（`verify_backup_container`）：前缀 → 头部 JSON → 头部可打开性 →
   帧流。任何一项不过，**目标文件一个字节都不碰**。
3. **原子替换**（顺序不可换）：写同目录候选 `*.restore-tmp` → 回读逐块比对 →
   `sync_all` → `rename`。`rename` 是唯一的生效时刻。
4. **错误分成因**，不再一律「输入无效」或「这不是备份文件」：

| 成因 | 文案 |
|---|---|
| 0 字节 | 这个备份文件是空的（0 字节）… |
| magic 不对 / 太短 | 这个文件不是 PasswordMS 备份… |
| 结构损坏（头 / 帧流） | 这个备份文件已损坏（内容不完整）… |
| **版本或算法不认识（新增）** | 这个备份文件来自不兼容的版本…请升级 PasswordMS 后再恢复 |

最后一条最重要：版本不兼容时该做的是**升级应用**，把它说成「文件损坏」会把用户推去翻找
别的备份文件。core 侧产出 `unsupported_vault_backup`，src-tauri 按同一串分叉
（`err.backup_unsupported`）——**两串写错一个字母不会编译失败、不会让任何单测变红**，
故另有接线测试 `d170-backup-restore-guard.test.ts` 钉住。

#### 6.61.3 保留的既有语义

- **mtime 不动**：「备份文件的修改时间 = 库数据最后写入时刻」是导出的既有语义，客户明确
  要求恢复后保持。候选文件仍用 `fs::copy` 生成（Windows 上会连时间一起复制），
  `rename` 不改 mtime。
- **`.bak-<时间戳>` 覆盖保护**仍在 src-tauri 层，与原子性无关：它是用户反悔的后路，
  不是「写一半」的补救。
- **恢复后仍不自动解锁**：主密码可能不同于当前库，解锁与失败提示沿用现有 `unlock` 流程。


### 6.62 分组冲突：分组与条目同级（D-171，1.5.26→1.5.27）

#### 6.62.1 问题（Kimi 审计 F-01，唯一「能真丢数据」那条）

条目自 D-56 起有冲突箱：双端都改过就**不静默覆盖**，交用户三选一。分组一直缺席——
`merge.rs` 的 `RECORD_TYPE_FOLDER` 分支只有「复活抑制」，live 变更一律
`put_folder_direct` 落库。于是：

> 手机把「工作」改名「公司」，电脑同时把它改成蓝色。谁后同步，谁的结果留下，
> **另一边什么提示都没有**。改过名字的人只看到名字变回去了。

这不是理论风险：分组名承载的是「这条凭据属于什么主题」，改回旧名往往意味着用户下次
找错地方。审计报告把它列为 F-01，是那份报告里唯一「能真丢数据」的条目。

#### 6.62.2 修法（A 案：分组与条目同级，共用一个冲突箱）

界面**不新增入口**，仍是「同步 → 冲突仲裁」那一张卡，混排两类冲突，按发现时间倒序：

| 项 | 条目冲突 | 分组冲突 |
|---|---|---|
| 选项 | 保留本机 / 采用远端 / 两者都留 | **保留本机 / 采用远端**（无两者都留） |
| 卡片标签 | `条目` | `分组` |
| 标题 | 条目标题 | 分组名 |
| 远端是删除 | 已有语义 | 新增「（远端已删除）」标注 |

**为什么分组没有「两者都留」**：复制一个分组壳（名字加后缀）既不可辨识，也不带上其下
条目（条目按 `folder_id` 各自是独立记录），凭空多一个空分组只是噪音。core 侧对分组冲突
的 `keep_both` 返回校验错误 `folder_conflict_no_keep_both`，且**冲突保持未解决**——不能让
用户以为处理过了。前端也不画那个按钮（画出来点下去必报错，是最难解释的一种交互）。

#### 6.62.3 三处必须对齐的地方

1. **判定共用一份**：`detect_change_conflict(rev, hash, base)` 是本体，条目版
   `detect_conflict` 与分组版 `detect_folder_conflict` 只是换哈希口径（`item_hash` /
   `folder_hash`）的薄壳。D-170 的 F-02 就是「同一个判断写了两遍」写出来的，这里不再重演。
2. **记录类型必须独立**：分组冲突写 `RECORD_TYPE_FOLDER_CONFLICT = 0x08`，**不能**
   塞进 0x04。0x04 的载荷是 `ConflictEntry`，`item_id` / `local_snapshot: Item` 必填；
   分组冲突缺这两个字段，旧版本 `rebuild_index` 反序列化 `?` 失败 = **整库打不开**。
   新类型走旧版本 `_ => {}` 兜底：静默跳过、照常解锁，代价只是旧版本看不到分组冲突。
3. **命令层要列合一表**：`list_conflicts` 命令调 `list_all_conflicts()`。若仍调
   `list_conflicts()`（仅条目），core 收得再对，界面也永远显示「没有待处理冲突」。

#### 6.62.4 仲裁语义（与条目同构，D-109 / D-111 的结论直接沿用）

- **保留本机**：本机快照抬 rev（`max(local, remote) + 1`）落地并上交修正清单，下一轮
  同步自然重发 → 全网收敛到本机版本。**不是「本机原地不动」**：原 rev 早在发送水位线上
  （`rev <= 水位` 免重发），对端永远收不到，两端永久不一致。
- **采用远端**：原样落地对方快照，不高抬 rev。旧版条目实现（`rev=max+1`）导致双端互采
  时产物永为「对方上一版」，每轮重新报冲突（D-109 实测的死循环），分组不再踩一次。
- **远端是删除墓碑**（`remote_deleted`）：「采用远端」= 接受删除，移除分组壳；其下条目
  是各自独立记录，不在这里级联（与既有「对端删分组」语义一致）。
- **删除-修改拉锯**：本端 rev 更高（改过）时不再直接删，而是把死亡快照入箱——
  旧实现下本端刚改的名字连痕迹都不留，条目全掉进「未分组」。


### 6.63 导入：要么全进，要么一条都没进（D-172，1.5.28）

#### 6.63.1 问题（Kimi 审计 F-07 / F-08）

导入是唯一一个「一次操作会写很多条记录」的入口，而它的两处语义都没定义清楚：

| 问题 | 旧行为 | 用户看到什么 |
|---|---|---|
| 写入中途失败（F-07） | 逐条落库、每条都 `fsync`；第 700 条失败时前 699 条**已经在库里** | 「导入失败」——但他不知道库里已经多了半批，重导又被查重挡掉一部分 |
| 预览被提前消费（F-08） | 先 `pending_imports.remove(token)` 再拿会话锁 | 「导入失败」后**连重试的凭据也没了**，只能重新选文件、重新解析 |

两条叠在一起最难受：「失败了、却没失败干净、而且没法重试」。

#### 6.63.2 修法

**core 侧：全成或全无。** 导入拆成两段：

1. **规划（纯内存）**：同名分组合并、同名同型条目查重、`folder_id` 重定向——只得到
   「要新建哪些分组、哪些条目」，一个字节都不写。
2. **一次写入**：`Repository::put_records_atomic` —— 全部编码 → 一次追加（单次
   `sync_all`）→ 立刻重扫索引（等于把刚写的每帧解密一遍做回读校验）→ 落计数。任一步
   失败就把文件截回写前长度、索引重建回写前状态。

于是「导入失败」等价于「库里什么都没发生」。顺带把万余条导入的 `fsync` 次数从
「每条一次」降到「一次」。

**命令层：成功才消费预览。** 先拿会话锁 → 再取预览 → `apply` 成功才删缓存；失败把
预览放回缓存。所以失败后**同一个 `preview_token` 仍然有效**，再点一次「开始导入」
就是真正的重试。

#### 6.63.3 界面

弹窗内的结果行现在有两种语义，颜色必须分开：

- 成功：`导入完成: 5 条 · 重复跳过 2 条`（`--pms-success`）
- 失败：**「导入失败，没有写入任何数据。可以直接再点『导入』重试，不用重新选择文件。」**
  （`--pms-danger`）

失败这句必须写出来。旧的失败提示只有一句 toast，用户按经验会重新选文件——而这次
重选是白费，真正的修法只是「再点一次」。

#### 6.63.4 保留的既有语义

- 同名同型条目仍然**跳过不覆盖**（D-90），同名分组仍然复用（不新建）；
- 预览内条目数、文件大小上限（D-96）不变：超限在**规划阶段**就失败，零写入；
- 批量写入的 `rev` / `updated_at` 用预览生成时的值，与新条目创建语义一致。

### 6.64 本机自动备份（B-03，1.5.29；措辞 1.5.30 全面改写）

#### 6.64.1 名词：两种「备份」，界面上必须能分开

本文件里「备份」已经被占了两次：`settings.export_vault`（用户主动导出、能带走、换机可用的
`.vault` 加密副本）与 `settings.backup_never`（同一件事的提醒）。B-03 的 `backups/` 是**第三样**：
应用自动维护、与库同目录、用户看不见内部结构、**卸载或换机一样会跟着没**。

1.5.29 上线时界面叫它**「自动回滚点」**，企图避开撞名。**这个选择失败了**：2026-11-03
主人验收时第一句话是「不知要干什么？有什么用？」——「回滚点」对着没有任何备份概念的用户，
是一个只说明"能退回去"、却不说"退回什么"的词。

**1.5.30 起界面改为「本机自动备份」**（zh-TW「本機自動備份」，en-US `Automatic backups on
this device`，th「ข้อมูลสำรองอัตโนมัติในเครื่องนี้」），导出那一份仍叫「备份」。两者靠
**「本机」与「导出」两个限定词**分开，而不是靠造一个新词：

| 代码里 | 界面上 | 能不能带走 |
|---|---|---|
| `export_vault` | 「导出备份」 | 能，换机可用 |
| `backups/` | 「本机自动备份」 | 不能，卸载/换机一起没 |

**代码里继续用精确的词**（`restore_point` / `old-key` / `batch` / `isolate`）——它们描述的是
磁盘结构，改了没人看得懂。界面与代码的分工是：**代码要精确，界面要说人话**。
「回滚点」「旧代」「批次」「归档」「数不清」这些词，界面上一律不出现。

`settings.backup_never` 因此**不许弱化**，且必须在本机备份非空时**照常显示**：它说的是导出，
本机备份回答不了它。

#### 6.64.1a 措辞禁令（1.5.30，主人 2026-11-03 明确要求）

| 禁用（界面） | 改用 | 为什么 |
|---|---|---|
| 回滚点 | 本机自动备份 / 备份 | 说了"能退"却不说"退什么" |
| 旧代 / 旧代目录 | 改密码之前的备份 / 备份文件夹 | 「代」是内部代数概念 |
| 批次 / 这一批 | 这一批 → 保留（配合日期） | 只在有日期的句子里用，不单独作名词 |
| 归档 | 备份 | 它**就是**备份，只是换了存放位置 |
| 认不出或读不出 | 打不开 | 「读不出」像在描述磁盘，不像在描述你没看见的东西 |
| 数不清 / 无法统计 | 数不清有几个（保留） | 这一句必须留，它是"不许编数字"的承载 |

同一批改动也把「当前主密码下：N 份」改成「**用现在的密码能打开：N 份**」——
原句的"当前主密码"是个前提，"能打开"才是用户要的信息。

#### 6.64.2 卡片结构（导出卡片与设备卡片之间）

```
本机自动备份
  做危险操作前，先把整个库复制一份存在本机；改坏了可以用它退回去。
  ⚠ 这些备份只在本机。卸载、换机、清空数据目录都会一起没——请定期导出备份。
  上次备份：<日期>                        ← pms-hint（last_ms > 0 才有）
  最近一次备份没存成（原因），时间 <日期>   ← pms-hint is-danger（last_error_ms > 0 才有）
  共 5 份（21.4 MB）· 其中 2 份要用保存时的密码     [ 查看全部备份 ]   ← 收起态只到这里（D-184）
  ┈┈┈┈ 以下全部在「查看全部备份」之后（再点一次「收起」回到上面）┈┈┈┈
  每一行是一份备份。点「退回去」把库换成那一份的样子；点「删除」只删那一份。
  用现在的密码能打开（3 份，共 12.0 MB）           [ 全删 ]
    | 时间            | 这是哪一步        | 操作                    |
    | 2026-11-03 14:22 | 上一次改动之前的备份 | 退回去  📌  删除        |
  要用保存时的密码打开（2 份，共 9.4 MB）          [ 全删 ]
    这些备份不是用你现在的主密码存的，要用它们保存时的那把密码才能打开。
    | 时间            | 这是哪一步        | 操作                    |
    | 2026-10-28 09:10 | 改密码之前的备份   | 退回去  📌  删除        |
  [√] 自动清理旧备份
  只留最近 30 天，多的自动删掉。同一时段的备份也只留几份。钉住的不动。
  ┈┈┈┈ 折叠与否都常驻 ┈┈┈┈
  有 N 份备份的名字认不出 / 目录读不出……     ← 异常态，绝不收进折叠块
```

六条硬规则：

1. **「只在本机」与状态同屏**，不做 tooltip、不做跳转链接。理由见 6.64.1。
2. **当前代与旧代分两栏，永不合并成一个「占用」。** 合并会让用户删完当前代后看到归零，
   而磁盘上还躺着一整份能用**旧主密码**打开的库——对因怀疑泄露才来删备份的人，
   这是安全层面的假信念。
3. **常驻行两行制**：第二行只在 `last_error_ms != 0` 时出现。只有一行「上次成功」时，
   日备份被配额挡了一周而 `last.bak` 每天成功，界面会天天显示「今天」，
   用户以为备份链一直是好的。**这两行是 `.pms-hint` 段落，不是 `set-row is-info`**
   （D-179：它们不再是"标签 + 右侧值"，窄屏堆叠对段落没有意义）。
4. **表格只有一份模板**：两组除标题与说明外完全相同，靠 `pointTables` 数据驱动渲染，
   不抄两遍（抄两遍的话下一次加一列只会加到一半）。
5. **行内三个控件，顺序固定**：退回去 → 钉住（图标） → 删除。
   钉住做成图标按钮而不是文字按钮：它是"别自动删"的附加开关，不是主操作，
   给文字会和两个主动作抢注意力（主人原话：「有删除按钮/恢复按钮就好了」）。
6. **默认收起，摘要必须带"其中几份要用保存时的密码"**（D-184）。展开态约 1000px，
   收起后约 180px。摘要里那一截是用户唯一无法从"共 N 份"里推出来、却决定
   "退回去要输哪把密码"的信息；数量为 0 时不写那一截（永远为 0 的读数是噪音）。
   **异常提示（有文件删不掉）留在折叠之外**——收起来的动机只是省地方，
   省地方不能顺手吃掉告警（详见 6.64.16）。
7. **窄屏（<768px）不是三列表格，是每条两行**（2026-11-04 主人手机实测）。
   时间列与操作列都带 `white-space: nowrap`，390px 屏上两列就吃掉约 265px，
   中间「这是哪一步」只剩几十像素，中文被压成**一字一行**，整张表被撑到半屏高。
   窄屏下把 `table / tbody / tr / td` 一起改成块级 + `tr` 用 grid 铺两行：
   上排「时间 ……… 退回去 📌 删除」，下排整行宽放那一步的描述（弱化色）。
   **只改 display、不动 DOM**：桌面仍是真表格，读屏的单元格顺序不变；
   `table` 与 `tbody` 必须一起 block，否则表格匿名框规则会把 `tr` 修回表格行，
   改一堆等于没改。表头（`thead`）在堆叠布局里对不上任何一行，窄屏隐藏。

#### 6.64.3 批次标签只能写事实

旧代按**批次**列出（`backups/old-key/<epoch-ms>/`，每次换密一批）。批次标签写
「{日期} 改密前的回滚点」——日期来自目录名，是应用自己写下的，不是推断。

**不许逐条写「用某把密码开」**：应用只在换密那一刻见过旧密码，**不存它**。写「用旧主密码」
在第二次换密之后指哪一把就不确定了，而用户按错标签去试，那一次往往就是最后一次。
「每批要用它被归档时那把主密码」放在**整栏说明**里——规则可以成立，逐条断言不行。

#### 6.64.4 两个单向门必须互指

| 动作 | 确认文案必须说清 |
|------|------------------|
| 删除当前回滚点 | 「将删除当前主密码下的 N 份（共 X）。**改密前的旧代不会被删除。**」 |
| 删除这一批 | 「{日期} 改密前这批（N 份，共 X）将被永久删除。**它们是那把密码在本机的唯一副本。**」 |

两个按钮各自只清一半。不互指的话，用户点完一个就以为清干净了。

#### 6.64.5 换密成功页：三层文案，缺一不可

改主密码**只换外壳（KEK），不换根（VK）**——这是密码学事实，不是措辞选择。因此：

1. `change_password_note_lock_only`：换掉**锁**，不换保险库里的**钥匙**；旧密码或旧副本
   可能泄露时，改密不足以阻止对方读取今后的数据。——**承认能力边界**。
2. `change_password_note_old`：已归档的旧代仍能用改密前那把主密码打开；删除只对之后拿到
   这台设备的人有效，已被复制走的副本不受影响。——**说清动作的效力范围**。
3. `change_password_note_escape`：新建空库 + 全量导入 = **真正换掉钥匙**，然后删旧库与旧
   回滚点。——**给出口**。没有它，前两句只是让人绝望，而路其实存在。

三层合成一句，就等于用能执行的动作担保一件它担保不了的事。

回执还要读三个数（`isolated_backups` / `isolate_failed` / `pre_rekey_saved`）：
`isolate_failed > 0` 必须报警（那几份留在原处、会被标成「当前主密码可开」，实际要用旧密码）；
`count == 0 && !saved` 才是「真的什么都没有」。

#### 6.64.6 行类型

回滚点的三行都是 `set-row is-info`：窄屏若按控件行堆叠，「当前主密码下：3 份，共 12.0 MB」
会被拆成两行，上半句没有数字、下半句没有主语（D-73 症状⑤ 同型）。
判定行数由 `settings-row-type-guard.test.ts` 锁死（6 → 9）。

#### 6.64.7 占用期间删除按钮会被拒，且要说清为什么

「这段时间一个字节都不许写进备份目录」这条不变量，对**删除**同样成立——删除是写入的
极端形式，而且后果更直接：

| 时刻 | 用户点「删除」删掉的可能是 | 结果 |
| --- | --- | --- |
| 恢复进行中 | 恢复正在读的那份 `.bak` | 恢复中途失败，最坏情况部分应用 |
| 换密进行中 | 刚拍下的 `pre-rekey` | 「忘了新主密码」这条唯一退路当场消失 |

而这两个窗口恰恰是「备份很占地方」最显眼、用户最想清一清的时候。所以三个删除入口
（`clear_all` / `clear_old_key` / `clear_old_key_batch`）在 core 层统一过
`ensure_not_busy`，占用中一律返回 `ERR_BACKUP_BUSY`。

**不借用 `ERR_SYNC_BUSY`**：同步根本没在跑，让用户看到「已有同步在进行中」是纯粹的谎话，
而且他会去等一件不会结束的事。

界面对这个码要给出确切原因（`err.backup_busy`：「正在恢复或更换主密码，这段时间不能删除
回滚点，请等它结束。」），其余失败仍用通用句 `settings.restore_point_failed`——
前者是用户唯一能自己解决的失败（等一会儿），后者不是。

失败时**列表一项都不许划掉**：回滚点还在盘上，界面先把它划掉就是在骗人。
**成败都要重新拉一次 `backup_status`**——`Err` 也可能已经删掉了一部分（逐份删除 + 中途
失败），不刷新的话界面留着旧清单，用户照着它再点一次只会拿到 `{0,0}`。
测试 `占用期间三个删除入口都被拒且释放后恢复` 同时锁住三件事：三条路都被拒、
拒绝时真的没删动任何一个文件、守卫释放后立刻恢复可用（守卫漏释放会把删除永久锁死）。
#### 6.64.8 删除的回执是四格，不是一句话

删除是**逐份尝试**的，任何一份删不掉（被占用、杀软锁、只读）都会留下。只回一个总数，
界面就会照着它把整行划掉，而文件还在盘上。所以 `backup_clear_current` /
`backup_clear_old_batch` 回 `{ deleted, remaining }`，四种组合各有各的话：

| `deleted` | `remaining` | 必须说的话 |
| --- | --- | --- |
| > 0 | 0 | `已删除 {count} 份。`（成功） |
| > 0 | > 0 | `已删除 {count} 份，但还有 {remaining} 份没能删除，仍在原处。` |
| 0 | > 0 | `一份都没能删除，还有 {remaining} 份在原处，请稍后重试。` |
| 0 | 0 | `这份回滚点已经不在磁盘上了，没有可删除的内容。` |

第四格**用成功语气**，但文案本身是陈述句（"已经不在磁盘上了"），语气由调用点决定。

它曾经被报成红条，理由是"可能是你传来的那个批次不存在"——那个理由在批次身份改成
目录名之后**已经不成立**：非法名在 core 层就被 `Err` 挡下（`valid_batch_name`），
走不到这里。剩下的唯一来源是"别人已经删掉了、你这是重试"，也就是**目标已达成**。
给红条会让用户以为出了问题，去反复点第二次。**注释停在旧语义上，会把红色语气合法化**
——所以判据变了的注释必须同一次改掉。

#### 6.64.9 批次身份是目录名，不是解析出来的时间

每一批的身份 = `old-key/<dir>/` 的目录名**字符串**，删除入参原样传它。用解析出的毫秒数
当身份会出两种错：解析不出的批次被压成 `0`（和真的 `0` 混作一批），以及
"显示得出、删不掉"——按 `0` 拼出的路径不存在，删除回 `{0,0}`，界面说"已删除 0 份"。

两条配套约束：

1. **认不出、读不出的批次合成一格计数**：目录名不是合法 UTF-8 时**不用**
   `to_string_lossy()` 凑名字（非法字节变成 `U+FFFD`，用户拿这个假名字回来删永远
   匹配不上）；目录读不出时列表函数只能跳过，整批从界面上消失。两种原因**合并成一个
   数**，界面说"N 个旧代目录认不出或读不出，不能在这里删除"。
   合并不是偷懒：用户能做的完全一样（去文件夹手动处理），拆成两格只会让下一个人
   以为其中一类不用管。

   **"数不清"必须由类型表达，不能靠文案兜。** 返回值是 `Option<usize>`：`Some(n)`
   能当量词用，`None` = `old-key/` 本身读不出（且不是 `NotFound`）。
   演进过程值得记，因为它走了两步才对：
   - 第一步返回 `usize`，用 `1` 表示"数不清"→ 那是**一个值回答两个问题**；
   - 第二步改成文案写「**至少** N 个」来兜住 → 仍然是把不变量**存在四份翻译字符串里**，
     少改一份、或多一门语言，用户读到的就是一句看起来精确的假话。
   - 第三步 `Option<usize>`：`None` 在类型上就不能被当数字用，调用方想错都错不了，
     界面分成"N 个……"与"个数无法统计……"两句。
   **能在类型上表达的，不要交给文案。** 文案要翻译四份，类型只写一次。

   两格文案都**不许断言里面有什么**，但**必须说出后果**——只说"读不出"用户没有动机去翻
   那个文件夹。它们曾经都写着「它们仍然占用磁盘空间」——那是对**我们没看见的东西**下
   结论：`None` 的定义就是"连 `old-key/` 都没能看进去"，既然没看进去，凭什么说里面有东西
   占着空间？这和删掉「原库会自动备份为 `.bak`」是同一个动作：**不要在"我不确定"的句子里
   夹一句确定的断言。**

   正确形状是**把断言降到"可能有"，同时把后果保住**：两格都说"里面**可能**有旧主密码还能
   打开的备份"（`Some(n)` 只保证数出了 n 个目录，不保证里面还有备份；`None` 连 n 都不知道），
   `None` 那格**不出现数字**。**省掉后果不是保守，是让报警失去动机**——用户读完不知道
   为什么要去翻那个文件夹。

   这两个判据在 `i18n.test.ts` 里是**绊线**（黑名单词 + `{count}` 必有/必无），不是
   "意思正确"的证明：黑名单只在我们想得到词的时候生效。**两格的真实可见性也没有被测试
   覆盖**——它们内联在 `Settings.svelte` 的 `{#if}` 里，没有纯函数层，"整块没渲染"在文档
   测试里观测不到。1.5.30 先抽 `backupHints(status): HintId[]` 再加正向断言。

   「读不出」那一支**有测试覆盖**：`读不出的旧代批次既从清点里消失也被计数说出来`，
   构造手段是 Windows 的 `share_mode(0)` + `FILE_FLAG_BACKUP_SEMANTICS` 持有批次目录句柄
   （后续 `read_dir` 得 `ERROR_SHARING_VIOLATION`），**不用改 ACL**。曾经这里写的是
   "本机造不出来"——那是错的，而且是最贵的一行：它上一句自己还在说"永不在本机跑的测试
   是赝品"，下一句就把"我们没找"写成了"造不出"，而留着它会阻止下一个人补测。
   断言三个数（整批从清点里消失 / 计数器说出来 / 释放后回 0），不是只断言计数器——
   只测那个数测的是计数器，三个一起测的才是这个函数存在的理由。
   覆盖不到的一格：**空的批次目录不进这个计数**（`all()` 对空迭代器为 `true`），危害为零。
   `NotFound` 与 `clear_old_key_batch` 同解（视为"已不存在"而非"读不出"）：同一个观测，
   相邻两个函数必须给同一种解释。
2. **路径不从字符串拼**：`old_key_dir(vault).join(用户输入)` 把路径交给调用方去写，
   而删除循环对目标目录里每个普通文件 `remove_file`。所以身份匹配改成
   "枚举真实条目 → 只拿名字去比对"，穿越在结构上不可能，而不是"我们记得检查了"。
   字符白名单与 `canonicalize` 比对作为第二、三道闸保留（软链接名字合法但会跳出目录）。

#### 6.64.10 恢复前的密码预检与「没有回滚点」的二次确认

**密码预检**（`verify_backup_password`）在覆盖之前跑，顺序是**先结构、后凭据**：
不是本产品的备份 / 版本不认识 / 帧流不完整，都排在密码之前判。原因不是实现方便，
而是一旦反过来，手里拿着 `.txt` 的用户会被告知"密码不对"，去试一个根本不存在的密码。
失败文案必须说清「原库没有任何改动」——这句话是能兑现的，因为校验通过之前一个字节都没动。

**没有自动回滚点时**（`restore_safety` 判 `Blocked`）弹一次确认，措辞三条硬约束：

1. 只说「这次恢复没有自动回滚点」+「当前保险库会被覆盖」，**不说**「数据会丢失」；
2. **不写原因**。曾经写的是「（磁盘空间或权限问题）」——最常见的触发是应用**自己的
   备份配额**（`QUOTA_MULTIPLIER = 12`；40 KB 的库配额只有 480 KB，而日常十份快照
   就顶到），那时磁盘往往还剩几十 GB。用户照着这句话去删磁盘文件，发现空间充足，
   然后合理地认为应用在胡说。删掉原因不是因为原因不重要，是因为**无论哪种原因，
   用户能做的完全一样**（先取消、把备份复制到别处、再回来）；
3. **既不许承诺 `.bak`，也不许断言它不存在**。`.bak` 写在库目录
   （`passwordms.vault.bak-<ms>`），**不经过 `backups/` 的配额**——快照因配额失败时
   它多半写得成，因磁盘满/只读失败时它也写不成。曾经写的「而且拿不回来」在前一种
   情形下是假的；用户事后翻到那份 `.bak`，结论是"应用在骗我"，而这个结论会传染到
   所有别的提示上。**承诺一件可能不存在的事、和断言一件可能存在的事不存在，是同一个
   错的两种方向。**
4. 「刚才那一步没有改动你的库文件」是**已发生的事实**，不是将来时不发生。

**这条兜底文案只在"本该弹确认框却没弹"时出现**（`errors.ts` 把
`ERR_RESTORE_NO_RETREAT` 映射到陈述句 `restore_no_retreat_short`，防止问句漏进
toast 变成没有按钮的问句）。它唯一的职责是**把那个 bug 说出来**，所以必须"说破"：
讲清恢复没执行、给一个动作。曾经写的是「刚才那一步没有改动你的库文件。这次恢复没有
自动回滚点。」——句子全是真的，但读起来像一次正常的结果汇报，用户不知道要干什么，
于是再点一次、再收到同一句。**一个真句子把一个真 bug 擦掉了，比假警报更难查，
因为没人在抱怨。**

**注释同样是施工图。** 若一句注释在解释"为什么文案这么写"，它必须与已发布的文案
同进同退；文案改了注释没改，等于把旧承诺存成模板——下一个改文案的人会照着注释把
刚删掉的那张空头支票写回去。`LockScreen.svelte` 里"随后还会写一份 .bak，原库不会丢"
就是这种注释，本轮一并改掉。


#### 6.64.11 「用这份退回去」：一个必须存在的按钮（1.5.30）

> **本节是历史记录。** 它写的三条判定（"只认 `pre-restore`"、`latest_point_ms === 0`
> 时整块不渲染、"再输一次密码只是确认是你本人"）**已被 §6.64.12 推翻**（D-178，
> 同一天发布前发现）。保留下来是为了让下一个人看得见错在哪一步，而不是重新踩一遍。
> **要照抄请看 §6.64.12。**

**1.5.29 的缺陷**：卡片上写着「改坏了能退回来」，而**回退动作根本不存在**。
后端只有 `backup_status` / 两条 clear，没有任何"用备份恢复"的命令；更硬的一层是
快照文件名 `pre-restore.<epoch-ms>` **没有 `.vault` 后缀**，而「从备份恢复」的
文件对话框 `filters: [{ extensions: ['vault'] }]`——用户即使自己翻到那个文件夹，
在对话框里也**看不见它**。承诺配一个不存在的入口，比不承诺更糟。

**修法**（`restore_latest_point`）：

1. 源文件由后端自己挑（`backup::latest_point`，只认 `pre-restore`，**不拿别的整库副本顶上**）；
2. 先复制到暂存文件，再 `verify_backup_password` 校验——**验不过一个字节都不动、也不锁屏**，
   用户只是输错了密码，不该被踢回锁屏页；
3. 成功后才 `session.lock()`，然后走与「从备份恢复」**完全相同**的
   `overwrite_vault_with`（守卫 + `.bak` 三重校验 + 原子落位）。两条路共用一个函数，
   是因为它们覆盖的是同一个文件：任何一条单独演化，另一条就会悄悄少一次 `sync_all`。

**按钮可见性**：`latest_point_ms === 0` 时**整块不渲染**。留一个点了只会报错的按钮，
等于用控件本身又承诺了一次"能退回去"。

**确认框三句话缺一不可**：回到哪一刻（具体时间）、那次之后的改动会没有、为什么还要
再输一次密码（只是确认是你本人）。**不写"N 份"**——"份"对用户没有意义，他要的是时间点。

**成功后不调 `api.vault.lock()`**：后端在覆盖前已经锁了会话，再锁一次只是掩盖事实；
前端只把 `session.status` 同步成已锁，让用户回到锁屏页重新解锁。

---

#### 6.64.12 按钮"存在但从不出现"（D-178，1.5.30）

主人验收 1.5.30 时说的第一句话：

> 设置页「用这份退回去」按钮没有出现

### 根因：不是渲染坏了，是**可见条件几乎不可能成立**

`latest_point()` 写死只认 `EventTag::PreRestore`（"恢复备份之前"），理由是"别让退回去
指向一次导入之前"。理由没错，但它导出了一个没人算到的后果：

**`pre-restore` 这个文件，只有用户已经做过一次「从备份恢复」之后才会被写出来。**

于是那个按钮对所有人都是不亮的：全新装的库不亮、只用过同步的库不亮、改过一次密码的库
也不亮。真机取证（绿色版 `D:\Tools\PasswordMS-Portable\backups\`）：

```
.state                        → 0 1793679747572 0 -
post-rekey.1793679747572      → 12:22:27（新密码可开）
old-key/1793679747570/pre-compact.1793679688047  → 12:21:28
old-key/1793679747570/pre-rekey.1793679747561    → 12:22:27（要旧主密码）
```

**3 份完整可用、`PMSVAULT` magic 校验通过、能直接盖回去的库副本，按钮一次都没亮过。**

这是同一个错的**第三种形态**，一条线：

| 版本 | 形态 |
|---|---|
| 1.5.29 | 承诺了「改坏了能退回来」，**没有动作**（空话） |
| 1.5.30 | 有动作，但**给了个几乎触发不了的条件**（永远不亮的按钮） |
| 1.5.30 修正 | 盘上有几份可退的，就列几份，每份一行 |

### 修法：清单式，不是"最近的那一刻"

1. **候选范围放开到全部整库副本**：五种事件快照 + `bak.<日期>` + `last.bak` +
   `old-key/<批次>/` 里每一份（`backup::restore_points`）。认不出名字的文件**不列**——
   拿一个来历不明的文件去覆盖库，比什么都不做糟得多。
2. **每行说清"这是哪一步的备份"**（`BackupPointKind` → 四语言文案）。用户选的是
   "回到哪一刻"，不是"这是一类什么产物"。**日备份与 `last.bak` 必须进来**：
   "今天开始时"和"上一次改动之前"往往正是他最想退回的那一刻。
3. **每行说清"要不要旧密码"**（`needs_old_password`）。标错方向比不标更糟——
   用户会拿现在的密码去试一份旧密码的备份，而试错的那一次往往就是最后一次。
   判据两条：在 `old-key/` 里，或者它是 `pre-rekey`（挪失败时它会留在当前代，
   贴着"当前代"的外衣）。
4. **后端只认 token，不认路径**。token = `<文件名>` 或 `<批次目录>/<文件名>`，
   `find_restore_point` 只去**重新枚举出来的**清单里找同名项：`../../某处.vault`
   根本匹配不上。给前端一个能拼路径的字符串，等于给 WebView 一个"用任意文件覆盖库"
   的入口——没有哪个界面需要它。
5. **标识失效时不许换一份顶上**。清单被刷掉（配额裁剪、另一台设备、用户刚删）时
   `find_restore_point` 返回 `None`，命令报 `settings.restore_point_gone`
   （「这份备份已经不在了……请关掉这个窗口重新打开一次设置」）。用户点的是那一行，
   悄悄换成另一份等于在没告知的情况下改了他选的恢复点。

### 确认框按"要不要旧密码"分成两套说法

| | 普通那一份 | 改密码之前那一份 |
|---|---|---|
| 正文 | 换成 {time} 那一份、之后的改动会没有 | 同上 **+ 主密码会变回那一个** |
| 密码说明 | 「输入这一份备份的主密码」 | 「输入改密码之前用的那个密码」 |
| 成功回执 | 「已经回到 {time} 的样子。请重新解锁。」 | **+「接下来请用你改密码之前用的那个密码解锁」** |

最后一行是必须的：退回去之后库就是旧密码加密的，用户下一秒站在锁屏页上拿现在的密码
解不开，而**锁屏页说不出这句话**。

**「输入这一份备份的主密码」为什么不是"输入主密码确认（只是确认是你本人）"**：
后者是一句断言——"这个密码只是用来确认身份"。对旧密码那一份它直接是假的（它就是
另一把钥匙），对某些边界情形（见下）也可能假。改成一个不断言的说法，任何一份都成立。

**日备份那一行的时刻是"当天 0 点（UTC）"**：`bak.<yyyyMMdd>` 的文件名只有日期，
`created_ms` 由它解析出来，东八区用户会看到 `08:00`。日期是对的，钟点是日界换算的
产物（见 `store/backup.rs` 头部"日期为什么是 UTC"）。日备份与 `last.bak` 的钟点
对"退回那一刻"没有影响——它们标的是粒度，不是精确时刻。

### 已知未修 → **已修（D-181，1.5.33）**

**"要不要旧密码"曾按目录位置算，不是按密钥世代算。** 从 `old-key/` 里某一份退回去
之后，事实会与位置**反着来**：当前代那几份要的是"退回去之前那个密码"，而 `old-key/`
里那几份反倒成了现在的密码。1.5.32 发布当晚主人验收恢复了一次，**三张标签同时全反**
（见 §6.64.14），当场推翻了当初"敢留着"的判断——不是"麻烦不是陷阱"，是真的会把人
绕进去。修法见 §6.64.14。

顺带：`isolate` 局部失败时留在当前代的那几份也会被标成"当前密码可开"（它们实际
要旧密码）。这一条 1.5.29 就在界面上单独报警过（`password_changed_isolate_failed`）；
**1.5.33 起其中"有世代号的"已随世代判据自动摆正**，只有"没有世代号的旧文件"仍靠
这条报警兜底。

---

#### 6.64.13 表格化 + 行级删除 + 钉住 + 自动清理（D-179 / D-180，1.5.32）

主人验收 1.5.31 后的三句话，一句一个决定：

> 「搞得这么麻烦，看上去也累，你就做成表格形式的，一行一条，有删除按钮/恢复按钮就好了，
> 然后再把改密前的归在一起，改密码后的归在一起。附加个简短说明。」
>
> 「再增加定期清空的功能，不然备份将越来越多，没必要保留那么多。旧备份可以人为增加钉住，
> 钉住的定期清空不影响，钉住的不清理，由用户手动删除。」
>
> 「对于用户一直没有编辑保存的，就只保留一份备份。用户都没有编辑保险库，你搞那么多备份干什么，是不是？」
>
> 「记住：所有的功能越简单越好，不要搞复杂化。简单、有效！！！」

##### 1.5.31 的界面为什么"累"

不是字多，是**同一件事要在两张表里各看一遍**：上面一张"候选清单"（每份三行文字 + 一个
长按钮），下面又一张"旧代批次表"，同一个文件在两处各出现一次；而"我只想删掉这个 3.2 MB 的"
没有任何按钮可按——删除粒度只有"删当前代全部"和"删某一批旧代"两个。

**粒度比需求粗，界面就只能用布局去补，而布局补不回来。** 所以这一轮先补粒度：
`remove_point(vault_path, token)` 行级删除，界面才可能真的"一行一条"。

##### 表格化的三条约束

| 约束 | 为什么 |
|---|---|
| 两组的**渲染只写一遍**（`pointTables` 数据驱动） | 抄两遍的话下一次加一列只会加到一半，而模板没法用测试逼着"两处一致" |
| 分组判据只用后端的 `needs_old_password` | 前端再从 kind 或文件名推一遍 = 第二份判据；一有分歧，标题说"现在的密码"而行里说"要旧密码" |
| 组头才给「全删」，行内只给「退回去 / 钉住 / 删除」 | 主人原话：「有删除按钮/恢复按钮就好了」；三个文字按钮已经到顶 |

##### 钉住：为什么是侧车文件而不是改后缀名

钉住状态存 `backups/.pinned`（一行一个 token）。**不改文件名后缀**——改名要把
"文件名是身份"这条前提再推一步：`created_ms_from_name` 的解析、`prune` 的槽位计数、
旧代目录的枚举全得跟着改，每加一处解析就多一处分歧，而这里分歧的后果是"钉住的被删掉"。

四条铁律：

1. **钉住只挡自动清理与轮转，不挡手动删除**。钉住是"别自动扔"，不是"扔不掉"。
   反过来的话，用户钉错一份就再也没法删它。
2. **`last.bak` 不许钉**：它每次写入被原地替换（连内容都换），钉住它等于钉住"永远最新
   那一份"，用户看到的"已钉住"和他实际保住的东西不是一回事。后端直接拒。
3. **钉住不占保留名额**：否则钉 3 份会让剩下更早被裁，用户看到"钉了反而更容易丢"。
4. **删掉之后立刻摘名字**（`remove_point` 末尾调 `gc_pins`）。只靠"下一次清理顺手收走"
   是不行的——只剩一份时 `enforce_retention` 会直接返回（它要留至少一份），根本没机会收。

##### 自动清理：一个开关，固定 30 天

`backups/.retention` 只存 `0` / `1`。**不做 0/7/30/90/180 档位**——一个下拉框 + 五个档位
= 五条文案 × 四语言 + 一条校验 + 一堆"选哪个"的犹豫，换来的只是"我想留 90 天"。

七条判据（`enforce_retention`）：

1. 开关关掉 → 一份都不删。
2. 钉住的不删。
3. `last.bak` 不删（只留 1 份、每次原地替换，本来就不累积）。
4. **最新一份永不删**，哪怕它比保留期还旧——备份目录被清空是本产品最坏的状态，
   而"所有备份都超期了"恰恰是它发生的方式（一个放了几个月没用的库）。
5. **旧代（`old-key/`）不参与**：那是忘掉的那把钥匙唯一的退路，自动删等于替用户扔掉它。
6. 判据看 `created_ms`（文件名解析），**不看 mtime**——`fs::copy` 会复制源库的 mtime。
7. **不另设"总份数上限"**：`prune` 已把日备份压到 5 份、事件快照压到"每类各 1 份"，
   总量本来就有天花板（约 11 份）。再加一条"总共留 10 份"不会更省，只会跟分类轮转打架
   ——它不认识"导入之前"和"压缩之前"的区别，一刀切就会切掉某一类唯一的退路。
   （2026-11-03 试过一版，撤销了，`backup-hints.test.ts` 里有反向断言防回流。）

**什么时候跑**：每次拍快照之后，不做后台定时器。备份只在**写入**时产生，不写就不增长，
"写入时清一次"与"每天清一次"在磁盘占用上等价，而前者不需要一个可能在关机/休眠时
错过的调度器。

##### 关于「没编辑为什么会有那么多备份」——实测口径

备份**只在保存动作之前**生成：`create/update/delete`、移动分组、排序、回收站、
换主密码、恢复、压缩、导入。纯浏览、解锁、复制密码（计频走 `record_item_usage`，
`updated_at` 不动）**一份都不产生**。同一天最多一份日备份，且日备份轮转只留 5 份。

所以"没编辑却堆一堆"在实现上不成立；真正会堆的是"天天改一点"→ 每天一份、
内容几乎一样的那一类——30 天窗口正是冲它去的。


---

#### 6.64.14 密钥世代号：标签跟事实走，不跟目录走（D-181，1.5.33）

主人验收 1.5.32 当晚（2026-11-03 19:52）发的截图与提问：

> 「我刚刚把改密码之前的备份给恢复了，那我现在的主密码是改密码之前的密码，
> 用现在的密码能打开的 2 份是用哪个密码能打开呢？改密码之前的 1 份是用哪个密码能打开呢？」

答案：**三张标签全反了。** 时间线：12:22 改密码 A→B（`old-key/` 里留了 A 世代的
`pre-rekey`，当前代拍了 B 世代的 `post-rekey`）→ 19:46 用 A 世代那份恢复 → 库回到
A 世代。此刻：19:46 的 `pre-restore`（B 世代）与 12:22 的 `post-rekey`（B 世代）
都要用 **B**，却贴着"现在的密码能打开"；`old-key/` 里那份（A 世代）反倒用**现在的
密码 A**，却贴着"要用旧密码"。

##### 根因：判据用的是"这份文件在哪"，而事实是"它被哪把密码加密过"

目录位置（`old-key/` 与否）在**换密那一刻**是世代的好代理，但**恢复**会整体翻转
"哪把是现在的密码"而一个文件都不挪。代理与事实脱钩的那一刻，标签全反，且界面
对反毫无察觉。1.5.32 之前判它是"麻烦不是陷阱"——验收当场证明判断错了。

##### 修法：给库头部记世代号

1. `Vault.key_generation: Option<u32>`（明文头部，`#[serde(default)]`）。
   语义：`Some(0)` = 第一把主密码，每成功改一次 +1；`None` = 1.5.32 之前的旧库
   （字段不存在）。
2. **只有真正的换主密码 +1**（`Session::change_master_password`）；
   `adopt_vault_key`（配对加入、本地密码不变）**不许动它**——世代号的语义是
   "主密码的第几世"。
3. 备份是整库复制，头部天然带着拍它那一刻的世代号。列清单时读每个备份的头部
   （前 16 字节前缀 + 头部 JSON，≤64KB，不碰记录区）：
   **`备份世代 ≠ 当前库世代` → 要用"那一世的密码"**。
4. 世代读不出（旧文件 / 头损坏 / 不是容器）→ 回落目录位置判据（与 1.5.32 之前
   行为一致）。**回落是必须的**：旧备份没有这个字段，而裸 `u32` + `serde(default)`
   会把"没有"读成 0——恰是"第一把密码"，标签照样错。所以字段是 `Option`。
5. 恢复把库整个换掉，世代号跟着备份走 → 判据**自动摆正**，恢复多少次都不会再乱。

##### 文案同步改：不再断言"哪一次改密码"

世代可以有很多世，"改密码之前用的那个密码"这种说法第二次换密后就指不清了。
四语言的确认框/成功回执/组说明全部改成**不断言**的说法：

| 键 | 1.5.32 | 1.5.33 |
|---|---|---|
| 组标题 | 改密码之前的（N 份，共 X） | 要用保存时的密码打开（N 份，共 X） |
| 组说明 | 要用当时的旧密码……最早那批，要用你最早的密码 | 不是用你现在的主密码存的，要用它们保存时的那把密码 |
| 密码框说明 | 输入改密码之前用的那个密码 | 输入这一份备份保存时用的主密码 |
| 成功回执 | 接下来请用你改密码之前用的那个密码解锁 | 接下来请用这一份备份保存时的那把主密码解锁 |
| 确认正文 | ……这一份是用你改密码之前那个密码保存的…… | ……这一份不是用你现在的主密码保存的…… |

（"改密码之前的备份 / 改完密码之后的备份"这两个**事件**名保留——它们说的是
"拍它的那一刻发生了什么"，永远为真；错的是拿它当**密码归属**的判据。）

#### 6.64.15 旧备份也得判对：校验值兜底（D-182，1.5.34）

1.5.33 上线当晚（2026-11-03 21:53）主人装完验收，截图里的分组**仍然全反**：

> 「是这样吗？还是感觉乱」

这次的反不是修坏了，是**判据的材料不够**：那三份备份分别是 1.5.31（12:22 的
`pre-rekey` / `post-rekey`）和 1.5.32（19:46 的 `pre-restore`）拍的，头部里
**根本没有 `key_generation`**——世代号是 1.5.33 才写进去的。读不到世代就回落
目录位置判据，而这个场景恰好是目录判据必反的那个，于是三张又全反一遍。
**只有 1.5.33 之后新拍的备份才会判对**，这对刚升级的用户等于"修了个寂寞"。

##### 补第二级判据：比 `verify_mac`

备份头部还有 `verify_mac = HMAC-SHA256(KDF(主密码, 盐), "passwordms/v1/verify")`。
它是派生密钥的**确定性函数**：同一把密码配同一个盐，算出来必然同一个值；换过密码
盐就换，值也随之换。于是：

> **备份的 `verify_mac` == 当前库的 `verify_mac` ⇔ 现在这把密码解得开它。**

恢复是整库复制，所以「用 A 世代那份恢复回来的库」与那份备份的头部逐字节相同、
`verify_mac` 一定相等——主人截图里那份「改密码之前的备份」因此被判回
「用现在的密码能打开」，另外两份（B 世代）判进「要用保存时的密码打开」，三张摆正。

判据因此是**三级**的，按可信度降序，前一级拿不到材料才用后一级：

| 级 | 材料 | 结论 | 何时失效 |
|---|---|---|---|
| ① 世代号 | 两边都有 `key_generation` | 不等 → 要用保存时那把 | 1.5.32 之前的备份 |
| ② 校验值 | 两边 `verify_mac` 都非空 | 不等 → 要用保存时那把 | 极老的格式（无 `verify_mac`） |
| ③ 目录位置 | 文件在不在 `old-key/` | 旧行为 | 恢复之后必反（初版缺陷） |

**为什么不比密码本身**：谁也没有多存一份密码（零知识）。比的是校验值——它本来就
明文躺在备份头部里，比较它不新增任何暴露面；实现上用 `constant_time_eq` 比，
与库内其它校验路径保持同一口径。

##### 已知局限（写在这里，免得下次又当新 bug 查）

- 第②级在「密码没换、但因为配对加入重封了一次密钥」时会判成「要用保存时那把」。
  这是**保守方向**的误判：用户输现在这把密码照样打得开（备份自带自己的盐），
  不会锁死；而 1.5.33 之后拍的备份走第①级，配对加入不推进世代号，不受影响。
- 第③级仍然会反。它只在两份文件的头部都读不出时生效——那时候没有任何事实可依，
  与其编一个判据，不如承认在猜。

##### 用例

`crates/passwordms-core/src/store/backup.rs` 测试模块（57 条里新增 / 改写 3 条）：

| 用例 | 断言 |
|---|---|
| `旧备份没有世代号时按校验值判_恢复之后同样摆正` | 复刻主人那一刻：无世代号 + 同 mac → 现在的密码能开（**盖过** old-key 目录判据）；不同 mac → 要用保存时那把 |
| `校验值也读不出才回落目录位置判据` | 两边 `verify_mac` 都空 → 回到旧判据（当前代不要旧密码、old-key 要） |
| `当前库头部读不出时不装能判_回落目录位置判据` | 当前库读不出 → 整列回落，而不是全判成同一个值 |

世代用例额外钉了一条：三份 `verify_mac` **写成同一个值**，仍必须按世代判 ——
证明第①级优先于第②级。

##### 变异自证（实测）

把 `needs_old_password` 里第②级整段删掉（只留 `f.needs_old_password()`）重跑：
`旧备份没有世代号时按校验值判_恢复之后同样摆正` **红**，世代那条也红（因为整段
回落目录判据），57 → 55 通过 / 2 失败。还原后 57 全绿。

#### 6.64.16 默认收起：省地方，但不许把告警一起省掉（D-184，1.5.35）

主人 2026-11-04 早上发来设置页截图：

> 「备份这个卡片在设置里占了很大地盘，能不能平常不用时是缩在上面，只要有几行提示，
> 或每类都显示最近 1 条，用户需要时可点击按钮向下展开。」

实测高度：**展开态约 1000px**（两张表 6 行 + 两个组头 + 自动清理块），在设置页里
吃掉一屏多；收起态约 **180px**。

##### 选了哪种：整卡折叠（主人当场从 A/B/C 里选的 A）

- 收起：标题 + 说明 + 「只在本机」告警 + 上次备份时间/失败原因 + **摘要行**
  + `[ 查看全部备份 ]`；
- 展开：现在的完整内容（表格提示 + 两组 + 自动清理开关），按钮变 `[ 收起 ]`。

没选 B（每组各留最近 1 条）和 C（A+B 叠加）：B 要让行内三个控件点两次才够得着，
C 变成"卡→组→行"三层折叠，与主人「越简单越好」冲突。A 只有一个开关、一层折叠。

##### 三条不可退让的细节

1. **摘要必须写"其中几份要用保存时的密码"。** 这是用户唯一无法从"共 N 份"里推出来、
   却直接决定"退回去要输哪把密码"的信息。数量为 0 时不写这一截——永远为 0 的读数是噪音。
2. **摘要的判据只能来自后端的 `needs_old_password`**（`backupSummary` 里
   `p.needs_old_password`）。在这层用文件名或目录再推一遍，就会出现"摘要说 2 份、
   表里却是 3 份"的自相矛盾——D-182 修的就是判据分叉，不能从后门再开一个。
3. **异常提示留在折叠之外。** `backupHints()`（"盘上有 N 份删不掉：名字认不出 /
   目录读不出"）不在 `{#if backupExpanded}` 里。收起的动机是省地方，而省地方
   不能顺手吃掉告警——那正是 D-175 同一类事故（"改完测试全绿、这一格静默消失"）。

##### 状态不持久化

每次进设置都是收起的。理由：记住"上次展开"会让这张卡隔三差五又占满一屏，
而"平常不用就缩着"才是主人要的状态；要看的人点一下是一秒的事。

##### 用例

`src/lib/d184-backup-collapsed.test.ts`（6 条，读源码守门）：
默认值是 `false`、有 `aria-expanded` 切换按钮、摘要含 `restore_point_summary_old`、
判据取自 `p.needs_old_password`、表格与自动清理在折叠块**内**、
`backupHints(` 在折叠块**外**、摘要用独立类 `.set-backup-summary`（不寄生在
`.set-row` 的变体上，否则 `settings-row-type-guard` 的读数会错位）。


---

### 6.65 「未知分组」不是第四个分类，是数据脏了（D-174，1.5.30）

主人验收 1.5.29 时提出的第一个问题：

> 奇怪地发现有一个「未知分组」，不是「未分组」，这里有一个未分组的。

#### 6.65.1 这个标签为什么会存在

`folderLabelOf`（`src/lib/folder-label.ts`）是三态而不是两态：

| `item.folder_id` | 界面 |
|---|---|
| 空 | 「未分组」 |
| 指向一个存在的分组 | 那个分组的名字 |
| **指向一个不存在的分组** | 「未知分组」 |

第三态是 D-154 故意留的：侧栏「未分组 N 条」并不包含这类条目，把它**冒充**成未分组
就是制造一个自相矛盾、且永远不会报错的读数。

但**一个正常使用流程就能造出来的第三态，说明数据脏了**，不是设计有问题。设计只负责
「脏的时候别撒谎」，不负责「脏是正常的」。

#### 6.65.2 脏从哪来：删分组壳时没有通知条目

| 删分组的路 | 条目怎么办 | 结果 |
|---|---|---|
| 本地删（`delete_folder`） | 按策略逐条迁出（移入未分组 / 移入回收站） | 干净 |
| **同步收到「对端删分组」（`remove_folder_direct`）** | **什么都不做**，只 `tombstone` + 删壳 | **悬空引用** |

而这条路恰恰最容易留下**永久**脏数据：对端「条目移出分组」的 live 变更 `rev` 不一定
压过本端（本端可能刚编辑过那条），LWW 判负之后本端条目就永久悬空；对端已经认为它在
未分组里，**不会再发第二次**。

#### 6.65.3 修法：一个判据，三处收口

判据与既有的四处守卫（`validate_draft_folder` / `move_item_to_folder` /
`restore_item` 的 D-106 / `delete_folder` 的存在性检查）**同口径**：分组不存在 = 未分组。
那四处只拦得住「从界面来的」引用，拦不住「从对端来的」——所以补一次整库收口扫描
`Repository::repair_dangling_folder_refs()`，让不变量对整库成立，而不是对某几条入口成立。

| 收口点 | 治什么 |
|---|---|
| `merge::apply_changes` 尾部扫一遍 | 新增的全部来源：批次内顺序不保证（条目可能先于分组壳到达）、分组壳重建被复活抑制挡下、对端的「条目移出分组」被 LWW 判负 |
| `open_with_container` 打开库时扫一遍 | 存量：旧版本留下的脏库**一打开就干净**，不用等用户手改 |
| 分组冲突「采用远端」删完壳之后 | 那条路不在同步批次里（用户在冲突箱里点的），没有批末可等 |

**为什么不在删壳的同一次操作里就地迁出**（这一版最初就是这么写的，被
`sync_deletion.rs` 的 case4 当场打回）：

批次内的变更共享**同一批 `rev` 基准**。`tombstone()` 只翻标志位、**沿用删除时的 rev**，
所以在同一批里先把条目 `rev` 抬到 N+1，紧跟其后的「对端删除该条目」墓碑（rev 仍是 N）
就会被读成「本端改过、对端删了」→ 进冲突箱、条目留在活跃表。实测表现是：分组按
ToTrash 删除时，级联的条目**应该进回收站，结果停在活跃表**。

判据不是"顺手多做一点"，而是**"有没有在批次中途改变记录的版本"**。删除操作只做删除
该做的事，修引用留给批末——`remove_folder_direct` 因此保持"只删壳"。

三条各自独立生效（变异检验：任一处的修复去掉，对应用例必红）。

**两条不能省的细节**：

- **`rev` 必须推进**。只改内存的话，对端那份「同 `rev` 异内容」每轮同步都会再报一次
  冲突，而且这份修正永远发不出去（`rev` ≤ 发送水位即免重发）。
- **`updated_at` 不动**，与 `move_item_to_folder` 同一裁定：挪位置不是「修改过」，
  不该让条目跳到「最近修改」最前面。

**回收站快照不在范围内**：它是「删除时是什么样」的凭据，还原时由 `restore_item` 的
守卫逐条修正。改快照等于篡改历史。

**残余风险（已知，未修）**：若一次分组删除的变更被**分页**切到两批（单批约 496 KiB），
第一批可能先删壳并收口（条目 rev 抬 1），第二批才带来条目墓碑（rev 仍旧）→ 那些条目
会进冲突箱。后果是**多一次冲突仲裁**，不是丢数据（「采用远端」即进回收站）。今天
没修是因为正确的修法是「差别只在一个已不存在的分组引用上就不算修改」，那要动
`merge` 的冲突判定口径，风险高于收益；留作已知边界写在这里，而不是假装不存在。

#### 6.65.4 编辑器的次生坑：一条改不动的条目

`ItemEditor` 的分组下拉只有两类选项（未分组 / 现有分组）。把悬空 id 直接塞进
`bind:value` 会得到一个**显示未分组、绑定悬空 id** 的下拉框：用户什么都没动，保存却被
`validate_draft_folder` 拒掉，错误信息是一句 `folder xxx does not exist` —— 跟眼前所见
完全对不上，而且**改任何字段都存不进去**。

修法：进编辑器前先过 `resolvableFolderId()`（判据复用 `folderLabelOf`，三态只有一处
定义）。解不出来的 id 一律落成 `null`，下拉框显示什么、保存就存什么。

#### 6.65.5 为什么没加侧栏入口

1.5.29 之后的计划里本来有一条「给未知分组加侧栏入口」。**这一版没做，理由是它会被
修法本身消灭**：开库即自愈之后，「未知分组」在数据上不存在了，入口永远不出现 ——
那就等于摆一个永远不亮的按钮，正是 1.5.29 被批评过的那个毛病（承诺一个不存在的东西）。

真要加，得先加第四个筛选位（`dangling_only`）。而现有的三个筛选位是**互斥单一视图**，
贯穿 `setScope` / `ItemFilter` / `revealFilterAfterSave` / `listScopeLabel` /
`shouldShowRowFolder` 五处判据与其全部用例；为一个不该存在的状态再开一条，风险大于收益。

**若将来 `dangling_folder_refs_unrepaired` 这条开库警告真的出现了**（写盘失败等），
那时再加不迟——它会带证据回来。

#### 6.65.6 验收

自动化 5 条（`crates/passwordms-core/tests/d174_dangling_folder_refs.rs`），无手工步骤：

| 用例 | 断言 |
|---|---|
| 删壳本身不许动条目，收口交给批末扫描 | 删壳后条目 `rev` **不变**（动了就会误判同批的删除墓碑），批末收口后落未分组且 `rev` 加一 |
| 整批同步应用完之后不许留下悬空引用 | 对端发来一条指向不存在分组的条目 → 落库后归零、`rev` 推进 |
| 打开库时自动修复存量悬空引用 | 旧版本脏库重开即干净，且不误伤正常归属 |
| 没有悬空引用时修复是零写的 | 干净的库调用两次修复：`rev` 不动、文件不多一字节 |
| 本地删分组两种策略都不会留悬空引用 | ToUngrouped / ToTrash 都不留悬空 |

统一尾断言（D-153 恒等式）：`list_ungrouped_items().len() == item_counts().ungrouped`
—— 侧栏读数与点进去的条数必须相等。

---

### 6.66 首启语言：别信 WebView 自报（D-183，1.5.34）

主人验收 1.5.33 时（2026-11-03 21:53）附带报的第二件事：

> 「刚打开这个版本时，这里显示的是英文」

截图指的是设置页「快速解锁」那一段：标题、说明都是中文，只有状态「未开启」
和按钮「开启」是英文。**全 UI 只有一处能显示英文**——`ui.locale` 本身变成了
`en-US`（`translate()` 的回落顺序是：当前字典 → zh-CN → 键名，不可能出现英文片段）。

#### 6.66.1 取证：那天到底发生过什么

不猜，直接解析应用 WebView2 的本地存储库
（`%LOCALAPPDATA%\com.passwordms.app\EBWebView\Default\Local Storage\leveldb`）：

- 整个 `com.passwordms.app` 数据目录创建于 **10-29 19:44**（换标识符后第一次运行）；
- 库里关于 `passwordms.locale` 的写入**只有 5 条**，时间戳全部落在
  **11-02 13:00:18–13:01:45**：`zh-TW → zh-CN → zh-TW → en-US → zh-CN`
  ——90 秒内把四个语言按钮点了一遍（D-102 上线后的多语言验证），终止于 zh-CN；
- **11-03 全天没有任何新的语言写入**。

结论：那次英文不是用户点出来的，也不是手动改回来的——它走的是
「全新安装 / 没有记录」那条现场检测路径，且**检测结果不写回**，所以重启后
读到存储的 zh-CN 就自愈了。这也解释了为什么"重启一下就好了"。

#### 6.66.2 根因两条，缺一不可

| # | 根因 | 后果 |
|---|---|---|
| 1 | 首启只信 `navigator.language` | WebView2 在档案瞬时不可用（升级时旧实例未退干净、档案被锁）的瞬间可能报 `en-US`，而我们无从察觉 |
| 2 | 检测结果**不持久化** | 每次启动都重新赌一次；赌错那天整页英文，重启又好了，于是永远查不出规律 |

#### 6.66.3 修法：问系统 + 立刻写回

1. 后端新增 `system_locale`（`GetUserDefaultUILanguage` + `LCIDToLocaleName`
   → 形如 `zh-CN`）。它直接问 Win32，不经过 WebView 的任何状态；取不到返回
   `null`，前端保持现状（不为兜底再造一个失败分支）。
2. `main.ts` 在 **mount 之前**校正：仅当 `localStorage` 里**没有**语言记录时才
   调用它，并把 `mapSystemLanguage(结果)` 交给 `ui.setLocale()` ——
   `setLocale` 负责持久化，**检测一次就钉死**。
3. 用户手动选过的语言永远优先：有记录就整条路径直接返回，绝不覆盖。
4. 快速搜索小窗不跑这条校正（热键延迟最敏感），相关模块走动态 `import`，
   小窗不必为主界面的状态模块付解析成本。

平台差异只有一个诚实的分支：非 Windows 返回 `None`（Android 的 WebView
本来就由系统语言驱动，不需要第二来源）。

#### 6.66.4 用例与变异自证

`src/lib/d183-first-run-locale.test.ts`（6 条，读源码守门）：

| 用例 | 断言 |
|---|---|
| 守门本身没空跑 | 两份源码都读得到且长度够（防 glob 静默空集） |
| 只在**没有**记录时校正 | `localStorage.getItem(LOCALE_STORAGE_KEY) !== null` → 提前 return |
| 结果必须写回 | 出现 `ui.setLocale(mapSystemLanguage(tag))`，且**不许**只赋值 `ui.locale =` |
| 来源是后端命令 | 出现 `api.system.systemLocale()`；代码里不许 `mapSystemLanguage(navigator…)` |
| 小窗不付代价 | `if (!quick)` 守卫 + 状态模块走动态 import |
| 键单一来源 | `LOCALE_STORAGE_KEY` 由 store 导出，两处不再各写一份字符串 |

变异（把 `ui.setLocale(...)` 改成直接赋值、或去掉「没有记录才跑」的守卫）时
对应用例必红；本次实测的是"移除写回"方向，第 3 条红。

#### 6.66.5 这条不是"界面文案"问题，别当文案改

任何"把英文换成中文"的改法都不解决问题：字典里根本没有缺键（四语言 825 例
i18n 比对全绿），错的是**当前语言是谁**。以后再见"某段英文"，先查
`ui.locale` 的来源，别去字典里找。

---

### 6.67 界面冒出裸键名：`settings.bio_state_stale_master_password_changed`（D-185，1.5.35）

主人 2026-11-04 早上第二张截图，箭头指着设置页「快速解锁」那一行：

> 「快速解锁这里又出现了这些不知是什么，应该显示的是中文"未开启"吧」

显示的是一整串英文键名。**这不是"字典漏了一个词"** —— 四语言字典一条不缺
（i18n 全对比对全绿），漏的是**名字对不上**。

#### 6.67.1 键是怎么拼出来的

`translate()` 的回落是三级：当前字典 → zh-CN → **原样返回键名**。所以只有
"这个键在所有字典里都不存在"时，界面才会显示 `settings.xxx` 这种字符串。

失效原因那一行原来是这么拼的：

```
`settings.bio_state_stale_${reason}`     ← 现拼
```

而两边名字天生不一致：

| 后端 wire 值（`reason_name`） | 现拼出来的键 | 字典里真实存在的键 |
|---|---|---|
| `master_password_changed` | `…_master_password_changed` | `bio_state_stale_password` |
| `vault_key_changed` | `…_vault_key_changed` | `bio_state_stale_vault_key` |
| `enrollment_changed` | `…_enrollment`（有特判，侥幸对上） | `bio_state_stale_enrollment` |
| `tampered` | `…_tampered` | `bio_state_stale_tampered` |
| `platform_key_reset` | `…_platform_key_reset` | `bio_state_stale_platform_key_reset` |

**五个原因里两个永远拼空**。也就是说：改过主密码 / 换过保险库密钥的人，
快速解锁一失效就会看到这串英文；而"从没改过密码"的人永远看不到——
这就是为什么它躲过了 1.5.33/1.5.34 两轮真机验收（主人这次恰好改过密码）。

#### 6.67.2 修法：显式映射 + 一句人话兜底

1. 映射表搬到 `src/lib/bio-platform.ts`（`BIO_STALE_KEY_BY_REASON`），
   `bioStaleStateKey(reason, suffix)` 是唯一入口；Settings.svelte 只转发，判据只留一份。
2. **未收录的原因不许回显键名**：落到新键 `bio_state_stale_other`
   （「快速解锁已失效，请重新开启。」）。以后后端再加原因，最坏情况是一句人话，
   而不是一串英文。
3. `enrollment_changed` 仍按平台分叉（`_android` 后缀），但后缀只可能是 `''`
   或 `_android` 两个真实存在的键。

#### 6.67.3 用例：不抄第二份原因清单

`src/lib/d185-bio-stale-keys.test.ts`（4 条）：

| 用例 | 断言 |
|---|---|
| 守门本身没空跑 | 直接**解析后端 `biometric_cmd.rs` 的 `reason_name`**，必须正好 5 个原因 |
| 每个 wire 值在四种语言里都有键 | 逐个 `bioStaleStateKey(reason, '')` / `(reason, '_android')` → `hasKey` 四种语言全 true |
| 没收录的原因落到人话 | `bioStaleStateKey('something_new','')` == 兜底键，且四语言都有 |
| 界面不许再靠模板现拼 | 组件里不许出现那个模板串，必须是 `bioStaleStateKey(reason, bioSuffix)` |

第二条的关键是**从 Rust 源取真相**：后端新增一个 `InvalidatedReason` 时，这条守门
立刻红，而不是等主人在真机上再看到一次裸键名。

变异实测：把映射改回现拼（`settings.bio_state_stale_${reason}`），
「每个 wire 值在四种语言里都有键」与「兜底」两条**红**，报错正文正是
`master_password_changed → settings.bio_state_stale_master_password_changed 缺 zh-CN`；
还原后 4 条全绿。

#### 6.67.4 顺带的自省

`bio_noun${suffix}` / `bio_title${suffix}` 那几处也是模板拼键，但后缀只有 `''` /
`_android` 两个值，**属于受控拼装**；这一条守门把"原因值来自后端、不受前端控制"
的那一处单独拎出来治，没有顺手把受控拼装也改成映射表。

### 6.68 「好像备份不了了」：一句过时的话 + 一处错单位 + 一个没有出口的状态（D-186，1.5.36）

#### 6.68.1 主人看到的三处异常（原话与截图）

> 「@image#1 好像备份不了了」

截图里同时有三行：

1. 绿字「上次备份：2026-11-04 10:30。」——说明 30 分钟前刚成功过；
2. 红字「最近一次备份没存成（磁盘空间或配额不足），时间 2026-11-04 10:28。」；
3. 摘要行「共 4 份（**519484**）」——同一张卡片的表头却写着「共 507.3 KB」。

第 1、2 行给出的是**互相矛盾**的结论：一句说现在好，一句说最近坏了，而"最近"还比"上次"更早。
第 3 行是纯格式错误——`{size}` 要的是人看的体积，塞进去的是字节数。

#### 6.68.2 现场取证：备份**没有**坏

读应用数据目录（`%APPDATA%\com.passwordms.app\backups\.state`，四字段
`<daily_ms> <last_ms> <last_error_ms> <kind>`）：

```
1793759090769 1793759437893 1793759326765 quota_exceeded
     10:24:50      10:30:37      10:28:46
```

也就是：10:24 日备份成功 → 10:28 **有一次**被配额挡住 → 10:30 又成功。
`last_error_ms` 是**粘性**记录：核心层的约定是"下一次成功不清除，只能由用户显式确认清掉"
（刻意的，见 §6.68.4）。而那个"显式确认"的入口——核心层 `backup::clear_error` 一直存在，
**却从来没有对应的 IPC 命令，也没有按钮**。于是这条红字一旦出现就永久挂着。

#### 6.68.3 三处修法

| # | 现象 | 修法 |
|---|---|---|
| 1 | `共 4 份（519484）` | 摘要体积过一次 `formatBytes`（同一卡片其它地方都过了，只有这里漏） |
| 2 | 红字暗示"现在坏了" | `last_ms > last_error_ms`（之后确实成功过）→ 改用「有一次备份没存成…之后的备份已恢复正常（{ok_time}）」，不再用"最近一次" |
| 3 | 红字没有出口 | 新增命令 `backup_clear_error` + 行内「知道了」按钮。清的是**记录**，不是事实，所以文案不叫"忽略"也不叫"已解决" |

另加一处（不是为了好看，是为了让用户能动作）：**磁盘满与「本机备份额度满」分成两种原因**。

原来两者共用一句「磁盘空间或配额不足」。用户看到这句会去清磁盘，发现还剩几十 GB，
于是合理地认为应用在胡说，然后什么也不做——备份就一直停着。
现在额度满说的是「本机备份的额度满了（不是磁盘满了）」，并跟一句
「删掉几份旧备份就会恢复；也可以先导出一份带走」。

#### 6.68.4 为什么不让"下一次成功"自动清掉红字

核心层的注释写得很清楚，我照抄理由是怕以后有人顺手"优化"掉：

> 日备份被配额挡了一周、而 `last.bak` 每天成功时，只有一行"上次成功"会让界面天天显示
> "今天"，用户以为备份链一直是好的。

也就是说，**成功的时间戳更晚 ≠ 那条退路补回来了**。`last.bak` 成功不妨碍"回到今天开始时"
的日备份已经一周没写成。所以粘性必须保留，只能给它一个用户可见的出口。

#### 6.68.5 库变小会把配额压到盘上内容之下（**已修：D-190，1.5.37 走 A 案**）

这一节原写「本轮没有改配额口径，但把机制查清楚了」——那份机制说明仍然有效，保留在下，
结论已经过期：**A 案已经落地**，`quota_for()` 的基数取的是「当前库体积」与「盘上最大那一份
备份」的**较大者**（`crates/passwordms-core/src/store/backup.rs:2045-2052`）。

机制（当初查清的那部分）：

- 配额 = `min(基数 × 12, 1 GB)`（`QUOTA_MULTIPLIER = 12`，`backup.rs:83`）；
- 槽位轮转的上限恰好也是 12 份左右（5 份日备份 + `last.bak` + 每类事件各 1 份 + `pre-restore` 2 份）；
- 于是「用一份很小的旧库恢复回来」会让配额**瞬间塌到盘上已有内容之下**：
  实测复现（库 133,611 B → 恢复成 12,322 B）：`usage = 534,444`，`quota = 147,864`，
  `make_room` 裁到只剩保底三样仍然超，于是**每一份新备份都被拒**（`quota_exceeded`），
  直到用户把旧备份删掉大半、或把库恢复回大体积为止。这不是"磁盘满"，是应用自己的账算不过来。

三个候选里选了 **A**（基数取大者），另外两个没做：

| 案 | 内容 | 结论 |
|---|---|---|
| **A** | 基数 = max(当前库体积, 盘上最大一份备份) | **已落地（D-190）**：缩库不再锁死备份 |
| B | 保留现口径，裁到保底仍装不下时放行本次写入 | 没做：与"配额的意义是别吃满磁盘"相冲突 |
| C | 不改逻辑，只把话说清楚 | 已做（上一版给了"删几份旧备份"的动作），A 落地后它变成兜底 |

A 案并没有把约束取消，只是换了基数——`quota_for()` 的注释里写清了两条**仍然会真挡住**的路：

1. 用户钉住的份数多到超出名额（钉住不受槽位限制）；
2. 库大到撞上 `QUOTA_MAX_BYTES` 的 1 GB 封顶。

改口径时连带改写了旧用例的前提（原来那些按"基数 = 当前库体积"写的断言），
这是 D-190 那轮特意记下的一条：**改配额口径要连带改写旧用例前提，不许留旧断言**。

#### 6.68.6 用例（`src/lib/d186-backup-error-stale.test.ts`，5 条）

| 守什么 | 判据 |
|---|---|
| 摘要体积格式化 | 摘要 `size:` 那行必须含 `formatBytes(`，且不许 `size: sumBytes(` |
| 过时的话改口径 | 必须有 `last_ms > last_error_ms` 比较，且 `recovered` 分支在使用 `restore_point_error` 之前 |
| 有出口 | 组件里有 `dismissBackupError` → `api.backups.clearError()`，IPC 侧必须是 `backup_clear_error` |
| 两种原因分开 | `no_space` / `quota_exceeded` 各走各的键，旧合并键 `restore_point_reason_space` 不得残留 |
| 四语言齐 | 五个新键在 zh-CN / zh-TW / en-US / th 都存在，且旧键已删 |

#### 6.68.7 自省

第 3 行那个 `519484` 是我上一版（D-184）自己写进去的：加摘要行时，同一张卡片里
另外三处体积都老老实实过了 `formatBytes`，只有新加的这一处直接塞了 `sumBytes()`。
**新增一处"人看的数字"，就要跟着问一句"这串数字是谁在格式化"**——它不会自己变好看。

---

### 6.69 两条退路各漏了一刀：钉住的能被配额删、导出先毁旧副本（D-188 / D-189，1.5.37）

> 本节无界面变化（不动文案、不动布局），记录的是**行为合同**的变化；
> 写在这里是因为 §6.64 起的备份系列都归在这一节，缺陷编号按同一处连续。

#### 6.69.1 来源

主人转来一份外部评审：

> 「这是 kimi 对我们备份方案的分析和补充，你看看有可借鉴的地方就实施」

文档：`deliverables/passwordms-simple-backup-design-v1.5.36-2026-11-04.md`（221 行）。
它的总纲是「保留现有整库密文滚动备份，不新增去重/增量链/对象库/自动云同步」——
与本项目「简单、有效」的口径一致，所以逐条核对了一遍，**只挑改得动的真缺陷**。

#### 6.69.2 逐条核对（采纳 / 本来就有 / 不采纳）

| 文档条目 | 它的说法 | 我们的现状 | 结论 |
|---|---|---|---|
| A09 | 恢复前快照失败，默认不许覆盖 | 1.5.32 起 `RestoreSafety::Blocked` → `ERR_RESTORE_NO_RETREAT`，用户须显式接受"没有回滚点" | 本来就有 |
| §5.1 末条 | 钉住项、旧密码备份不能为了凑份数被自动删 | 旧代目录确实不参与当前代轮转；**但配额腾挪那条路没读 `.pinned`** | **采纳 → D-188** |
| §5.2 / A10 / A11 | 新副本确认可用之前，不许破坏已有副本 | 导出是裸 `std::fs::copy`，**先截断目标再灌数据** | **采纳 → D-189** |
| §5.2 第 3~4 步 | 稳态只留"最新 + 上一份"，删掉更早的第三份 | 我们不删用户目录里的任何文件 | 不采纳（理由见 6.69.5） |
| §4.2 | 导出只在少数节点做 + 30 天提醒 | `backup-reminder.ts` 已有（`BACKUP_STALE_DAYS = 30`） | 本来就有 |
| §10 | 本机备份核心无需重做 | 同意：槽位、节流、事件快照、配额、钉住、旧代隔离都在 | 同意 |

#### 6.69.3 D-188：钉住 = "别自动扔"，配额腾挪也算自动扔

`prune()` 的注释里写着：

> 钉住的不参与轮转……让轮转去删用户点过"留下"的东西，等于那个按钮在骗人。

而 `make_room()`（配额不足时腾地方）的候选集只滤了三样——`Daily > 1`、
`Event != PreRestore`、`PreRestore > 1`——**一次都没读 `.pinned`**。
后果：配额一紧，钉住的照删，界面上"已钉住"还亮着。两种删除对用户是同一件事：
他点过"留下"，文件没了。

改法：候选集三处都加 `!is_pinned(&pins, f)`，`pins` 从 `pinned_tokens()` 取——
与 `prune()` **同一份清单、同一个判据**。代价是要接受"宁可不备份"：
腾挪不到地方就返回 `QuotaExceeded`（界面上仍是 §6.68 那条可见的失败 + 「知道了」）。
用户明确表态过的东西，优先级高于"今天多一份快照"。

两条用例（`backup.rs`）：

| 守什么 | 造法 |
|---|---|
| 钉住的不被赔给配额 | 铺满 8 份 → 钉住最旧那份日备份 → 库缩到一半逼出配额 → 新事件快照必须**建成**，钉住那份**还在**，且总量回到配额内 |
| 裁不动就报失败，不许动它 | 钉住最旧 4 份日备份 → 库缩到一半 → 候选只剩 1 份 pre-restore，凑不够 → `QuotaExceeded`，份数与占用**原样不动** |

> 第二条第一版写错了：把 7 份全钉住，候选集整个空掉——那条路认不认钉住都是
> `QuotaExceeded`，**变异探针照样绿**。改成"去掉钉住检查就会成功腾挪"的场景后才红。

#### 6.69.4 D-189：导出不许先把上一份外部副本毁掉

导出对话框的默认文件名**恒为** `passwordms-export.vault`（`Settings.svelte`），
绝大多数人就是点"保存"覆盖上一次那份。而 `Repository::export_vault` 用的是裸
`std::fs::copy`——它**先把目标截断再灌数据**。中途拔盘 / 空间不足 / 进程被杀 =
旧副本没了、新副本也不完整。

而"导出"恰恰是换机、卸载、重装前的**那一步**。毁在这里，等于把唯一的退路一起毁掉。
（备份目录里的同类操作早就走 `copy_atomic` 了，只有导出这一处是裸拷贝。）

改法：`Repository::export_vault` 改调 `store::backup::copy_atomic`
（同目录 `.tmp` → 长度校验 → `fsync` → `rename` 覆盖）。要么是新的一份，
要么还是旧的那一份，没有第三种状态。

三条用例（`crates/passwordms-core/tests/export_vault_atomic.rs`）：

| 用例 | 判据 |
|---|---|
| 覆盖已有外部副本后逐字节一致且不留 `.tmp` | 先写 `STALE OLD EXPORT` 占位，导出后内容必须等于源；目录里不许有 `*.tmp` |
| **临时路径被占时导出必须失败且旧副本原封不动** | 把 `<目标>.tmp` 预造成目录 → 写临时文件必失败。**这条是分清"原子写"与"直接覆盖"的判据**：原子写 = 失败且旧副本还是 `STALE`；裸 `fs::copy` = 成功且旧副本被换掉 |
| 导出失败不留临时文件 | 目标被目录占住 → 报错、原目标还在、父目录无 `*.tmp` |

变异探针：把 `copy_atomic` 换回 `std::fs::copy` → 第 2 条**红**（`export_vault` 反而成功了）；
换成 `crate::store::backup::copy_atomic` → 3/3 绿。前两条是回归守卫，
真正的"写一半断电"无法在单测里注入——**这一点写在测试文件头部，不装作验证过**。

#### 6.69.5 不采纳：不自动删"更早的第三份"

文档的 §5.2 要求"外部副本稳态只留两份，删除更早的第三份"。我们不做自动删除：

1. **默认路径根本不累积**：默认文件名固定，重复导出是覆盖同一份文件。
   "第三份"只在用户自己改名（例如按月留档）时才出现——那正是他自己在留档。
2. **那是用户选的目录，不是我们的目录**。同名规则挡不住"另一个库的导出文件"
   或"用户的其它 `.vault`"。删错的代价是不可逆的，而收益只是省几 MB。
3. **真正要保的性质已经由 D-189 兑付**：文档 A11 要的是"失败时旧副本不受损"，
   原子写给的是比"留两份"更强的保证——旧副本要么被完整替换，要么一个字节没动。

所以"最新一份 + 上一份"记成**操作约定**（文档里写清楚），不写成删除代码。

#### 6.69.6 D-190：配额基数取「库体积」与「盘上最大一份备份」的大者（主人选 A）

上一节修的是"钉住能不能被删"，这一节修的是**那个门本身算错了**。

`quota = min(库体积 × 12, 1 GB)` 只看当前库。可库是会变小的：删掉大量条目、
或从一份很旧的备份恢复回来。库一缩，配额跟着塌到既有占用之下——`make_room`
把能裁的都裁了、只剩保底三样，仍然超 → **此后每一份新备份都被拒**。
真机现场就是 §6.68 那张截图：库约 12 KB、4 份备份共 519 KB、配额只算出 147 KB，
红字一直挂着，主人的话是「好像备份不了了」。

§6.68 只让它"说出来"（可见失败 + 「知道了」），**没让它好起来**。本版按主人选的
**A** 改基数：

```rust
// 基数取大者：库缩水不再连带砍配额
quota_bytes(vault_size.max(biggest_backup))
```

约束并没有消失，只是不再拿"库变小了"当理由关门：

* 槽位轮转本身把份数压在 11 份上下；
* 基数取大者后 `usage ≤ 份数 × 最大一份 < 12 × 基数 = 配额`，**除非**
  ① 用户钉住的份数多到超出名额（钉住不受槽位限制），或 ② 库大到撞上 1 GB 封顶——
  这两条路上配额仍然真的会挡住并报 `QuotaExceeded`。

**旧口径下的四条用例一起改了前提，不能留着当"仍然正确"**：

| 旧用例 | 新用例 / 新铺场 |
|---|---|
| `配额不足时由旧到新裁剪且保住上次改动前与恢复前` | 改为 `库变小后旧的大备份不再把配额压死`：断言**反过来**——不裁、能建、配额基数 = 4096×12 |
| `裁到保底仍装不下时一份都不删` | 铺场改成「1 轮正常快照 + 12 份钉住的日备份」把配额顶穿 |
| `两张同时被配额挡住时报更近的那条退路` | 同上（保住 `error_stage == "last"` 这条断言） |
| `配额被挡时记失败但不推进上次备份时间` | 同上（保住"失败不许写成刚刚成功"） |
| `恢复安全判定只看有没有可保住的东西` 第 3 段 | 同上（保住 `Blocked(QuotaExceeded)`） |

变异探针：把 `quota_for` 改回只按库体积 → `库变小后旧的大备份不再把配额压死` 立刻红。

#### 6.69.7 自省

- 同一个承诺写在两个地方，只改一处就是没改。`prune` 的注释把"钉住"讲得很清楚，
  `make_room` 却连 `.pinned` 都没打开过——**加一条规则时，要把"还会从哪条路删文件"一起数一遍**。
- 用例写完先问一句"把修复改回去，它会红吗"。第一版第二条用例不会红，
  它只是把 `QuotaExceeded` 又断言了一遍——**红不了的用例是装饰，不是验证**。
- 备份与导出是**成对**的能力（`docs` 里的 D-144 教训）。一边改了原子写、
  另一边还是裸拷贝，这种不对称不报错、也不在测试里显形，只能靠"成对检查"这条习惯抓。
- **自己算出来的一道门，把用户唯一的退路关在门外，就是这道门反了**。配额存在的理由
  是"别吃满磁盘"，不是"库变小了就停止备份"——两个目标冲突时，先问"哪一边是灾难"。

### 6.70 「确定」不是结果：四处成功提示借用了按钮标签（D-192 / D-193）

> 本节改的都是**界面上那几个字**，不动布局、不动流程。归在这里是因为它属于
> 「用户看到的到底是哪句话」这条线（§6.64 起的备份系列同一支），缺陷编号连续。

#### 6.70.1 来源：走查单 4.1 的「操作成功」查不到

质量门神重做 `docs/07-e2e-checklist.md` 的引文核验时，4.1 的判据里有一句
「操作成功」，四本字典里**都查不到**。第一反应是"引文漂移"（走查单写的时候有、
后来改了），但核下去是反的——**走查单当年写的是它真实看到的东西，是代码变了**。

`src/lib/attachment-import.ts` 里：

```ts
export const ATTACHMENT_OK_KEY = 'common.ok';   // →
deps.toast('success', ATTACHMENT_OK_KEY);
```

而 `common.ok` 是**确认框的按钮标签**：

```ts
// src/lib/i18n/zh-CN.ts
ok: '确定',
```

于是「附件添加成功」在屏幕右下角留下的，是一条只有「确定」两个字的绿色提示。

#### 6.70.2 这不是孤例：同一族一共四处

顺着 `grep 'common.ok'` 全仓盘了一遍（字典除外）：

| # | 位置 | 触发时机 | 用户看到 |
|---|---|---|---|
| 1 | `src/lib/attachment-import.ts:27` | 添加附件成功 | 「确定」 |
| 2 | `src/components/AttachmentView.svelte:98` | 导出单个附件成功 | 「确定」 |
| 3 | `src/components/AttachmentView.svelte:117` | 移除附件成功 | 「确定」 |
| 4 | `src/lib/vault-export.ts:20` | 导出保险库成功（兜底分支） | 「确定」 |

第 4 条在配套后端下**不可达**（`exportVault` 恒回报字节数，走 `settings.export_ok_size`），
但它一旦可达，「确定」正好把 D-144 想要的「体积可核对」语义抹掉，所以一起换掉。

根因不是"漏改了一行"，而是 **`common.ok` 这个键的名字在骗人**：它叫 `ok`，
读代码的人会以为它是"没问题"的意思，而它实际是"确认"按钮上的字。D-114 修过改密那一处
（`settings.password_changed`），当时只修了那一处——**同一族剩下的三处被留在原地，
且附件模块当初就是照着导出模块抄的 `common.ok`**。

#### 6.70.3 改法：每句话都说清发生了什么

| 位置 | 旧 | 新 key | zh-CN |
|---|---|---|---|
| 添加附件 | `common.ok` | `attach.added` | 附件已加入。 |
| 导出附件 | `common.ok` | `attach.exported` | 附件已导出到你选的位置。 |
| 移除附件 | `common.ok` | `attach.removed` | 附件已移除，内容会在同步后删除。 |
| 导出保险库兜底 | `common.ok` | `settings.export_done` | 备份已保存。请确认目标文件确实存在，且大小不是 0 B。 |

四语言同加（zh-TW / en-US / th），键以 zh-CN 为唯一事实来源（D-102 口径不变）。
第 2、3 条在 `.svelte` 里直接写键名（组件没有依赖注入层），第 1、4 条改常量，
调用点不用动——`ATTACHMENT_OK_KEY` / `EXPORT_OK_KEY` 本来就是给测试与调用点共用的。

#### 6.70.4 D-193：`create.weak_hint` 是个孤儿键

同一次核验里被顺出来的：`create.weak_hint`（「主密码较短，建议使用更长的口令；
继续请勾选确认。」）四本字典里都有，**没有任何组件渲染它**。它不是"暂时没用"——
创建页的弱口令提示从来只有强度条 + `create.hint`（不拦人），从来没有"弱口令二次确认"。
更糟的是它在 D-105 那轮审校里被反复润色过（英式拼写、`passphrase` 用词都改过），
**改的是一句永远不出现的字**。

它确凿造成过一次伤害：走查单 1.2 的判据把它写成了验收项，而走查的人永远看不到它。

处置：四本字典各删一条（真正要加"弱口令二次确认"时，连界面一起加）。
判据里改成引用 `create.hint`（「8 位以上，建议混合大小写、数字与符号」）+ 强度条。

#### 6.70.4b D-194：`err.unknown` 是同类孤儿，但**留着不删**

`err.unknown`（「发生未知错误。」）同样没人渲染——`toAppError` 的兜底是
`'err.internal'`（`errors.ts:144`），全仓 `grep err\.unknown` 零命中。

但它和 `create.weak_hint` 处置**相反**：留着。理由是它现在有第二种用途——
将来写"字典 → 代码"反向扫描时，它是唯一一个**已知阳性样本**：反扫报出"0 条孤儿"
时，得先能报出这一条，那个 0 才算数；删了它，反扫永远无法证明自己不是瞎的。

`d192-feedback-guard.test.ts` 因此钉了两头：**键还在**（删了要红）、
**仍然没有生产点**（接上了也要红）。两条都红得出来，才算真的"登记在册"。

#### 6.70.5 守门：扫全局，不只钉四个点

`src/lib/d192-feedback-guard.test.ts`（例数 = 下表行数：每条判据一条用例，
改判据必须连表带用例一起改）：

| 守什么 | 判据 |
|---|---|
| 扫描面不空转 | glob 到的文件 > 50，且确实含 `attachment-import.ts` / `AttachmentView.svelte` / `vault-export.ts`（否则 `every` 恒真） |
| 根因成立 | 四本字典的 `ok` 值确实是「确定/確定/OK/ตกลง」——**这条不成立，下面那条就没有意义** |
| 不变量 | 除字典与测试外，源码里不得出现**带引号**的 `'common.ok'` 字面量 |
| 成功 toast 全集 | 取 `toast('success',` 的**实参切片**再从中掏键（字面量 / 全大写常量 / 三元分支都收），共 **27 个调用点**；**下界就是 27**，少一条即红；且"掏不出键的调用点"必须为 0 |
| 键级判据 | 这 27 个调用点的键不得落在按钮键集合里；且必须真的存在于 zh-CN 字典（否则界面原样印键名，D-185 同族） |
| 值级判据 | 同上的 zh-CN **值**不得等于按钮上的字——拦住"换个命名空间写同一个词"（`attach.remove` 的值就是「移除」） |
| 派生集合自身 | 按钮词集合 > 10 个、含「确定」、**不含**「已复制」（那是结果句，正在被合法用作成功提示） |
| 新文案质量 | 四个新键四语言都在、都 > 4 字符、都不等于按钮词 |
| D-193 | 四本字典都不再有 `weak_hint:` |

**按钮词集合是派生的，不是手写的**：取 `common` 命名空间下值的字符数 ≤ 2 的键
（确定/取消/保存/移除/清空…）。手写名单必然漏——第一版就漏了 `common.edit`、
`common.retry`；派生则跟着字典走。阈值卡 2 不卡 3，因为 `common.copied`「已复制」
是**结果句**且正在被两类提示合法使用，卡 3 会把它误判成按钮。

**"预知形态"这条踩了两次**：第一版只收字面量，于是 `toast('success', 某常量)` 整个漏掉；
补了常量又漏掉三元 `toast('success', c ? 'a' : 'b')`——两次都是**少扫一条仍然全绿**。
最终改成"取实参切片、从切片里掏所有字符串字面量与全大写标识符、掏不出就报错"，
形态未知也能收，且不会无声少扫。代价是这条判据不"漂亮"，但它红得出来。

为什么做成**全仓扫描**而不是"钉住这四行"：这个错误是被**复制**出来的。只钉四个点，
下一个新模块照抄 `common.ok` 时照样绿——而"抄上一个模块"正是本仓最常见的写法来源。


扫描用带引号的字面量（`'common.ok'`）而不是裸子串：注释里提到这个键名不算违规，
否则守门会把人逼去删注释（本文件自己的注释里就写了十几次）。

变异验证（每条都真红；此列表应当**穷尽**测试文件里全部变异用例，加一条就得加一行）：

* 把 `ATTACHMENT_OK_KEY` 改回 `'common.ok'` → 报 `这些文件仍把 common.ok 当文案：./attachment-import.ts`；
* 把 `attach.added` 的 zh-CN 值改成「确定」→ 报 `太短，说不清发生了什么`；
* 把 `attach.removed` 改成 `common.cancel`（键名不在按钮集合里，只有值级判据能抓）→ 报「借用了按钮词」。

#### 6.70.6 自省

- **键名也是文档**。`common.ok` 让四代人都以为它是"成功"，实际它是按钮。给键起名时
  问一句"这个名字会让下一个读代码的人怎么理解它"。
- 修完一处要问"还有谁在用同一个东西"。D-114 当时只修了改密，是因为**只看了被报的那一处**；
  这次全仓 `grep` 一次就翻出四处，其中三处是照抄来的。
- **走查单里的每一句引文都得能落到字典里**。查不到时的第一反应常常是"文档过时了"，
  但这次恰好相反——文档是对的，代码漂了。`scripts/check-e2e-quotes.mjs` 因此存在。
- 孤儿键不是"暂时没用的东西"，是**在等一个人去引它**。它已经在走查单里被引错过一次。

### 6.71 自动输入：热键唤起浮层，SendInput 代填（1.5.41 起发布）

一句话：在任意程序里按全局热键（默认 `Ctrl+Alt+Space`），PasswordMS 弹一个无边框浮层
列出登录条目，回车选定后，浮层收起、焦点切回你原来的窗口，程序用 `SendInput`
把 `{USERNAME}{TAB}{PASSWORD}{ENTER}` 逐键打进去。参考实现是 KeePassXC 的 Auto-Type
（`Reference/KeePassXC-2.8.0-x64`，主人 2026-11-04 试通且无杀软拦截后才立项）。
docs/00-scope 里"冻结待拍板"的记录随之改已立项，**原冻结前提全部保留为设计约束**：
只对显式选中的条目、注入前校验目标焦点、无批量操作。Android 不做（无 Accessibility/
Autofill 宿主挂载点，投入大收益小）。

#### 6.71.1 交互流与骨架

浮层是**第三个 WebviewWindow**（label `autotype`，URL `?w=autotype`），整骨架照抄
QuickSearch（`quick_search.rs` 的 ensure/show/toggle：440×520 无边框置顶、跳过任务栏、
启动时预建隐藏窗——热键最怕"按了没反应"；按鼠标所在屏居中）。排序入口
`rankCandidates`/`moveIndex`/`RESULT_LIMIT` 复用 quick-search.ts 的**同一套打分**
（私有 `rankHits`）：`rankItems` 吃完整 `ItemDto`、`rankCandidates` 吃五字段扁平行，
**两个入口各自收窄**，`isFullItem` 那种判别守卫根本不存在——守卫依赖"另一侧恰好没有
某个字段"，将来谁给候选行加个 `kind`，整列会被误滤空且 TypeScript 一声不响
（1.5.39 曾合并成一个联合类型入口，因此造出没测的分支，已按此裁定撤回）。
浮层的登录项过滤在 Rust 侧完成（`autotype_candidates` → core
`autotype_candidates::login_candidates`，有单测）。数据通路：每个窗口独立 JS 上下文，
唤出时现取 IPC（status → `autotype_candidates` 五字段候选，**不是** `list_items`
全量——那个接口每条都带密码），locale 自己 readLocale。

锁屏态热键**不弹浮层**，走 `tray::show_main` 进解锁页（照 hotkey.rs:97-101 的现有分叉）。

**打什么，由按键决定**（主人 2026-11-04 追加：日常是用户名+密码，但也常只要其中一样、
网址或动态口令）。浮层里五种动作，修饰键直选，不需要第二层菜单：

| 按键 | 打什么 | 序列 | 结尾 |
|---|---|---|---|
| `Enter` | 用户名 + 密码 | `{USERNAME}{TAB}{PASSWORD}{ENTER}` | 带回车 |
| `Ctrl+1` | 仅用户名 | `{USERNAME}` | 不带 |
| `Ctrl+2` | 仅密码 | `{PASSWORD}` | 不带 |
| `Ctrl+3` | 动态口令 | `{TOTP}` | 不带 |
| `Ctrl+4` | 网址 | `{URL}` | 不带 |

**键位照抄 KeePassXC 2.8.0 的 Auto-Type 选择窗**（`src/autotype/AutoTypeSelectDialog.cpp`
`:326-350` 的 `setShortcut`），主人 2026-11-04 指定对齐。**顺序不许按"顺手程度"重排**：
这套键位是肌肉记忆，差一位就会让人按 `Ctrl+1` 以为只打用户名、实际把密码一起打进只有
用户名的那一栏（1.5.40 开发时第一版就写成 `Ctrl+1 = 用户名+密码`，靠读参考实现拦住）。

KeePassXC 还有两个键**刻意不做**：`Ctrl+5` = 虚拟键盘（需要它自己的安全桌面键盘，
本应用没有）；`Ctrl+Shift+1..4` = 复制用户名/密码/TOTP/网址到剪贴板（本应用"复制"是
快速搜索小窗的职责，同一浮层混两套语义会让"选中之后到底打进去了还是进剪贴板了"
变成新的困惑）。

1.5.39 原方案是修饰键组合（`Shift`/`Ctrl`/`Alt`/`Ctrl+Shift` + `Enter`），**真机验收
证明 `Alt+Enter` 按不出来**：Alt 会被 Windows / 输入法先吃掉一层（单独按下就进菜单
模式或响铃），事件到不了 WebView。把「网址」押在唯一不可用的键上，是这套方案最贵的
一笔学费——所以键位映射现在抽成 `autotype.ts::actionForKey` 纯函数并单测，组件里
**一个修饰键判断都没有**（守门断言组件源码不许出现 `event.ctrlKey/altKey/shiftKey`）。

单字段一律不带回车（目标输入框可能已有内容，回车会把半填的表单提前提交）。
字段为空时明说「这一条没有填用户名。」/「这一条没有填网址。」/「这一条没有动态口令。」，
不静默、不退化——只有 `default` 保留"无用户名退化为仅密码"的既有行为
（那是给只有密码的条目留的路）。foot 提示是**整句单键值**（D-185：不许拿字典片段拼接），
五种动作与 Esc 都在同一句里说清。


#### 6.71.2 安全设计（五道闸）

1. **明文不过前端二传**：`auto_type_fill` 只收 `item_id`，Rust 走 get_item 同一条
   解密路径自取明文，取完立刻 `wipe_plaintext()`；守门测试断言浮层源码的 `invoke(`
   实参不含 'password' 字样。
2. **明文即清**：username/password 一到手 Zeroizing；UTF-16 注入缓冲用完
   `securemem::wipe`（照 copy_secret/ClipboardMemory 先例）；不进日志。
3. **入口闸门**：`session_unlocked()` + `touch_activity()`——后者防注入中途 auto-lock。
4. **焦点校验**：热键触发时记 `GetForegroundWindow` 句柄；注入前 `IsWindow` 校验 +
   `SetForegroundWindow` + 200ms 后前台复查；注入中每个 Token 边界复查前台，变了立即
   中止报 `ERR_AUTOTYPE_FOCUS_LOST`（浮层报「目标窗口已切换，已停止输入。」）。
5. **平台对称（D-144 铁律）**：命令非 Windows 端对称返回 `ERR_NOT_SUPPORTED`
   （cfg 块无 return，照 platform_ui_locale 模式）；Android 能编译、运行时拒绝。

序列解析器（`crates/passwordms-core/src/autotype_seq.rs`）是纯逻辑零依赖：五占位符
`{USERNAME}{PASSWORD}{TAB}{ENTER}{DELAY n}`，`{DELAY n}` 上限 10000ms，未知/未闭合报
Err。**设计裁定：{USERNAME}/{PASSWORD} 解析成保留标记的 Text，由命令层按字面值换
字段**——明文完全不经过解析器，含 `{` 的密码不会被误解析。

#### 6.71.3 热键：两颗键一条命

hotkey.rs 的 `register()` 原本每次 `unregister_all()` 再注册（为改键回滚服务）。
第二颗热键若另写注册逻辑，改键回滚就会把它抹掉——所以两颗键**成对注册、成对回滚**，
Autotype 热键走 prefs 字段 `autotype_hotkey`（默认 `Ctrl+Alt+Space`，复用
canonical_hotkey 校验）。设置页改键 UI 带 D-121/D-122 平台门控：入口判据独立成派生态
（平台取后端 DTO 的 platform 字段，禁 navigator.userAgent），Android 分支纯文案无按钮。

#### 6.71.4 守门

- core：解析器与动作映射的单测（七占位符 × 边界 × 报错路径 × 五动作模板自洽）。
  **例数不写在这里**——它在 §6.70 之后又漂过一次，数会变，就绑到测试文件本身。
- core `autotype_candidates`：候选行纯函数的三条（只收登录条目 / 五字段原样透传且
  wire 键集合恰好五个 / 空串按未填写处理）。这是"浮层不会拿到笔记与附件 id"的唯一
  保证——它同时让 `auto_type_fill` 的"非登录条目"早退路径变成不可达。
- 前端 `autotype.test.ts`（1.5.40 新增）：`actionForKey` 键位映射九条——**逐位对齐
  KeePassXC 的顺序**（`Ctrl+1` 仅用户名…`Ctrl+4` 网址）、`Enter` 只给完整序列、
  `Ctrl+5` 与旧修饰键位返回 `null`、无 Ctrl 的数字**绝不**触发注入（在搜索框里打
  数字不能把密码打进别人窗口）、`Shift` 不参与判定、`Alt` 一律拒绝。
  这条测试是 1.5.39 的欠账：当时映射是组件里一段嵌套三元，没有单测，于是
  "`Alt+Enter` 真机按不出来"在验收前谁都不知道——代码看着完全正确。
- 前端 `autotype-guard.test.ts`：四语言键集合一致且值非按钮词（按钮词从字典派生，
  照 D-192）；明文不过前端（**否定性断言**：浮层源码里不得出现 `api.items.list(`
  与 `api.items.get(`——期望值为零，只能这样写；早先那条"循环检查 invoke 实参"的
  写法样本数恒为零，绿而无信息，已整段删除）；失败映射必须显式映射表（D-185：后端
  code → 字典键，五个动作的"没填"三码 + 焦点丢失 + 被系统拦下共八条都在表内，映射
  不到落 `autotype.failed` 兜底，禁后端枚举现拼）；Ctrl+Shift 判定必须先于单修饰键
  分支（顺序断言）；Android 分支无 `<button>`；守门扫描面非空（防空跑）。
- **命令层三条源码形状绊线也在 `autotype-guard.test.ts`（⑥ 节），刻意不放进 Rust
  单测**：`src-tauri` 的 `#[cfg(test)]` **不进任何门禁**（总门的 Rust 全量只跑
  `-p passwordms-core`），写在那里等于白写；`commands/` 也没有测试台。这三条本质是
  **源码形状**问题，前端门顺手就能看住：① `autotype_candidates` 函数体内必须有
  `session_unlocked()`（否则锁着库也能列条目）；② `get_item(` / `list_items(` 到
  `wipe_plaintext()` 之间不得出现 `?`——`?` 是最隐蔽的早退形态，`return` 一眼能看出，
  `?` 藏在赋值语句末尾，跳过擦除就把整条明文（密码/备注/TOTP 密钥/附件文件名）留在
  堆上。**起点从"取明文那句的分号之后"算**：`get_item(...)?` 那个 `?` 是取明文动作
  本身，失败时手上还没有明文，判据把它算进去会误报（实测误报过一次）。
  ③ `auto_type_fill` 的失败分支必须 `reveal(&app)`，且必须在注入（`spawn_blocking`）
  **之后**——见 §6.71.7。
- `ipc-contract.test.ts`：`auto_type_fill` / `autotype_candidates` /
  `prefs_set_autotype_hotkey` 双侧锚点，死数字 **88 / 88 / 88 / 去重名 84**（注释登记）。
  **注意它只校验命令名不校验参数键**——wire `{item_id, action}` 的正确性由 Rust 形参名
  + `rename_all="snake_case"` 保证，改签名时必须两边同看（impl-fe 在 1.5.39 增强时
  点出过这个盲区）。

#### 6.71.5 已知限制（真机再调）

- 注入节奏**已按真机调过一轮**（1.5.41，常量在 `autotype_cmd.rs:46-61`）：每个字符
  12ms、Token 之间 50ms、切回目标窗口后等 300ms、每段文本前静默 150ms。原起点是
  6/50/200——两处加倍都是被 Chromium 逼的：地址栏（omnibox）收到输入后会 inline
  autocomplete 并选中补全的那截，打太快会把选中内容替换掉，表现为"网址打一半就断"；
  `SetForegroundWindow` 是异步的，200ms 常常不够让 renderer 侧的编辑框恢复输入状态，
  表现为"第一个字符丢在空白里"。日志里出现「文本段注入完成」再看手感，别凭感觉调。
- 目标窗口被系统前台锁策略拒绝时（SetForegroundWindow 被拒）会误报焦点丢失；
  真机出现再加 AttachThreadInput/AllowSetForegroundWindow 前戏。
- 五种动作是**固定模板**，尚无 per-entry 自定义序列（KeePassXC 那种每条目绑定序列
  的能力留到有真实需求再谈——现在没人要写 `{DELAY 500}{TAB 3}`）。
- 非法 action（正常路径到不了）与密钥本身非法的 TOTP 落通用 ERR_VALIDATION →
  浮层兜底文案；不为防御路径另设专用码。
- 热键撞车与"被占用"**是两件事，提示也分开**：设成与另一颗热键相同的组合时在注册前
  就拒（`err.hotkey_same_as_other`，四语言），不让它走到 `on_shortcut` 失败再被译成
  「该热键已被其它程序占用」——占用它的其实是本程序，用户按那句提示只会反复换这颗键。
  真被别的程序占了时仍然是保存失败 toast 一条提示路。
- 错误码 `err.autotype_focus_lost` 的 i18n 键**已经补上了**（`zh-CN.ts` 里
  `err.autotype_focus_lost`，四语言同键）。它和浮层按 code 映射的
  `autotype.failed_focus` 是**刻意两层**，不许压平：浮层那一层写在浮层窗口里（用户刚
  按完回车、眼睛就在那儿），`err.*` 这一层写给任何走到通用错误通路的地方看。措辞可以
  不同，但都得说清"目标窗口变了、这次没打进去"。

#### 6.71.6 顺手修的 D-195：导入条目的动态口令本来是坏的

做"仅动态口令"这个动作时发现：Bitwarden 导入把 `login_totp` **原样入库**（通常是
`otpauth://totp/...?secret=...` 整串），而归一化成裸 base32 只发生在前端编辑器保存时。
于是 Rust 侧（`totp_now` 命令）对这类条目解码必失败——**详情页看动态口令本来就是坏的**，
只是没人导入过带 TOTP 的库所以没报。

修法落在根因处：core `totp::code_at` 内部容忍 `otpauth://` URI（抽 secret 参数，语义
对齐前端 normalizeTotpInput；抽不到原样返回、不静默吞空串），详情页与自动输入同时受益。
一处修复胜过在命令层再抄一份解析。**登记为 D-195**，走查补一条：导入带 otpauth URI 的
条目后，「仅动态口令」与详情页 TOTP 两处都要真的出码。

#### 6.71.7 失败必须让人看见（1.5.40，真机验收 7.9 揪出）

1.5.39 的失败路径是**静默**的：注入命令在注入前已经把浮层 `hide()` 掉（不藏的话
前台就是浮层自己，`SetForegroundWindow` 切不回目标窗口），而前端的失败文案是写进
**浮层底部那行 `note`** 的——用户看到的只是一个消失了的窗口，什么提示都没有。
真机症状（主人 2026-11-04）：在管理员权限的 PowerShell / 任务管理器里按热键选条目，
「按了没反应，也没提示」。错误其实产生了（`ERR_AUTOTYPE_BLOCKED`：UIPI 静默丢弃
低完整性进程的模拟按键），只是**没人看得见**。

修法：命令失败时调 `autotype::reveal(app)` 把浮层重新显示出来，前端那行文案这才有
观众。两个细节不许省：

- **`reveal` 不是 `show`**：`show` 会 emit `AUTOTYPE_PICK_EVENT`，前端收到就清空
  搜索词、把选中项归零——而失败之后用户多半想**换个动作重试同一条**，把选择清掉
  等于逼他重搜一遍。`reveal` 只 `show + set_focus`，界面状态原样保留。
- **必须由 Rust 调，不能让前端自己 `show()`**：前端调要额外开窗口 show 权限，
  而且它此时不知道命令已经结束了；Rust 在 `result` 上分叉是唯一知道"失败了"的一方。

成功路径不改：字已经打进目标窗口了，那就是最好的回执，不需要浮层再露一次脸。
失败同时记一行日志（只记错误码，不记任何字段值）——否则下次再"没提示"，连是不是
报错都无从判断。

#### 6.71.8 提权目标：注入前预检（1.5.41，7.9 第二次验收）

1.5.40 的 `reveal` 并**没有**解决"没有提示"。查日志（便携版是 exe 旁的
`passwordms.log`，安装版是 `%APPDATA%\com.passwordms.app\passwordms.log`）——
**一条 autotype 记录都没有**，连失败都没有。这说明失败分支根本没走到。

真相：跨完整性注入时 `SendInput` **返回成功**（事件进了系统队列，被 UIPI 在更低的
层面丢弃）。所以"检查 `SendInput` 返回值"（M2 那次修的）在这个场景下永远看不出来，
`reveal` 也就从没被调用。1.5.40 加的"失败记一行日志"恰好成了最有力的证据：
**日志安静本身就是证据**——失败从未发生。

1.5.41 换方向：**注入前判**。用 `TokenElevation.TokenIsElevated` 比较目标进程与自身；
目标 elevated 而自身不是 → 返回 `ERR_AUTOTYPE_TARGET_ELEVATED`，文案明说怎么办
（以管理员身份运行本软件，或手动复制粘贴）。

三个不许动的细节：

1. **预检必须在 `hide()` 之前**。hide 之后报错，浮层已经不在屏幕上；而目标权限更高时
   普通进程抢不回前台（前台锁），`reveal` 那条路对它必然失效。守门钉住这个顺序
   （`precheck_target(` 的下标必须小于 `crate::autotype::hide(`）。
2. **不解析完整性级别 SID**：`TokenElevation` 在"会不会被 UIPI 拦"这件事上与完整性级别
   等价，且不需要把 SID 拆出来比。
3. **查不到不当作"是"**：`OpenProcess`/`OpenProcessToken` 失败（受保护进程、无查询权限）
   时返回 `None`，按"未知"放行照常注入——拿不到信息就拦掉正常场景，比漏判更糟。

`reveal` 保留，但它现在只服务"注入途中焦点跑了"这类罕见情况，不再承担提权场景。

同批调的注入节奏（都是为了 Chromium 编辑框，见 §6.71.9）：焦点等待 200→300ms、
字符间隔 6→12ms、每段文本开口前静默 150ms。

#### 6.71.9 浏览器地址栏打不出网址（1.5.41 调参 → 1.6.0 真机确认有效）

现象（主人 2026-11-04）：`Ctrl+4` 在记事本能打出网址，在浏览器地址栏打不出来。

**已排除**的三条，都有依据：键位（同一个动作、同一条代码路径，记事本成功）；权限
（浏览器不是提权进程，§6.71.8 的预检放过它）；注入通道本身（同一串 `SendInput`
UNICODE 事件，记事本收得到）。

最可能的原因：**Chromium 的地址栏（omnibox）有 inline autocomplete**——收到输入后它
会异步补全并把补全的那一截**选中**，太快的后续字符会替换掉那截选中内容；另外它拿回
前台后，renderer 侧的编辑框还要一点时间才恢复输入状态。这两件事在记事本里都不存在。

于是做了三处最保守的节奏调整：

| 参数 | 旧 | 新 | 理由 |
|---|---|---|---|
| `FOCUS_SETTLE_MS` | 200 | 300 | 编辑框恢复输入状态的时间 |
| `PER_CHAR_DELAY_MS` | 6 | 12 | 让 autocomplete 那一步走完 |
| `TEXT_SETTLE_MS`（新增） | — | 150 | 每段文本开口前的静默期 |

**结论：有效**（主人 2026-11-05 真机：`Ctrl+4` 在浏览器地址栏能打出网址了）。
需要如实记一句：三条参数是**按最可能原因试出来的**，没有逐项做过对照实验，
因此"哪一条起了决定作用"仍未单独验证。这不影响用户，但决定了以后回归时该
先怀疑哪里——**先看焦点等待，它解决的是"编辑框还没准备好"，另两条只是缓解**。

回归时的判据仍然有效（注入层那行 `[autotype] 文本段注入完成` 日志**不含内容、
不含长度**——字符数本身是敏感元数据）：

- 有这行、浏览器里还是没字 → 事件确实发出去了，是目标吞了 → 先加长
  `FOCUS_SETTLE_MS`，其次 `TEXT_SETTLE_MS`；
- 没有这行 → `SendInput` 中途就返回不足 → 那是注入通道的问题，与目标无关，
  别再去调这三个时间常数。

日后若 Chromium 改了地址栏的补全时机，症状会原样复现——**别当成"偶发"**，
先按上面两条分诊。


#### 6.71.10 钉住与手动顺序在浮层里失效（D-196，1.5.41）

现象（主人 2026-11-04）：**钉住和手动排序在全局快捷键呼出的弹窗里不管用，钉住的
没有排在前面**。

**根因在前端排序，且只有这一处。** 后端链路从头到尾都是对的：

```
repo.list_items()          钉住块(pin_order ASC) → 未钉住(last_used_at DESC → use_count
                           DESC → updated_at DESC → item_id ASC)   ← 顺序在这里定好（D-213 后；D-196 时未钉段为 use_count 在前）
  → login_candidates()     filter_map 保序
  → AutotypeCandidateDto   map 保序
  → 前端 rankCandidates()
```

`rankHits` 的旧比较函数是「得分 → `use_count` → 标题字母序」，**没有钉住这一维，
`pin_order` 更是一次都没被读过**。于是空查询（刚呼出、还没打字）时得分全是 0，
排序整体退化成"按使用次数降序"，把后端刚排好的钉住块**整块覆盖**。钉住的条目通常
用得少 —— 一重排就沉到未钉住的常用条目下面，用户看到的正是"钉住完全没生效"。

手动顺序（`pin_order`）是同一次覆盖的受害者：它只存在于钉住块内部，钉住块一散，
块内顺序也随之失去意义。

**修法：前端不再自己排空查询，同分也不设次键。**

```ts
if (!q) return hits.slice(0, limit);      // 空查询 = 后端顺序就是答案
scored.sort((a, b) => b.score - a.score); // 有查询只按得分；同分靠稳定排序保原序
```

`Array.prototype.sort` 自 ES2019 起保证稳定，于是同分条目保持原序 = **免费继承
「钉住 → `pin_order` → 最近使用 → 频度 → 最近更新」（D-213 后；当时为频度 → 最近使用）全部五层语义**，且后端哪天改了
排序口径，前端自动跟随，不长出第二套事实。得分是前端独有的信息（后端不知道用户在
搜什么），保留它是对的；其余维度前端一律不表态。

为什么不是"给候选行加 `pinned` / `pin_order` 两个字段，前端复刻后端排序"：那要多传
两个字段（wire 面变大）、要在前端抄一份排序口径（**两套口径必然漂移**），而且抄错
一次就又回到今天这个症状。

**守门**（`quick-search.test.ts`，4 条与本节相关）：

| 断言 | 变异后是否变红 |
|---|---|
| 空查询原样保留传入顺序（让钉住条目的 `use_count` 最低，仍须在第一位） | ✅ 加回 `use_count` 次键即红 |
| 同分保持传入顺序（不按 `use_count` 二次重排） | ✅ 同上 |
| 浮层空查询原样保留候选顺序 | ✅ 同上 |
| 有查询仍按得分排序（保序不等于不排） | ✅ 删掉 `scored.sort` 即红 |

**改这条要连带改的三处注释**（否则下一个人照着旧注释又把 `use_count` 塞回去）：
`crates/passwordms-core/src/autotype_candidates.rs` 的模块文档（新增"第三条不变量：
保序"）与 `use_count` 字段注释、`src-tauri/src/dto.rs` 的同名字段注释。

**调用方的前置条件**：`rankItems` / `rankCandidates` 的入参必须是后端原序。谁先自己
`sort()` 一遍再传，钉住就重新丢失，且前端不会有任何提示 —— 这是本方案唯一的脆弱点，
已写进两个函数的文档注释。


### 6.72 配对「成功」是假的：两端密钥已经不同，却照样放行（D-198，1.6.1）

现象（主人真机 1.6.0，2026-11-06 早）：笔记本与公司台式机配对**成功**，随后点「立即
同步」——笔记本提示「文件读写错误」，台式机提示「加密操作失败」。两个提示都不指向
真正的原因，且看起来像两个故障。

**它们是一个故障的两端显示。** 完整链路见
`crates/passwordms-core/tests/d198_stale_pairing_vk.rs`（真跑 socket 的复现，未修前
实测：合并方 `Crypto`、发起方 `ERR_IO`）：

```
配对放行判据： 有过这台 Host 的配对记录 || 本机 VK == 对端 VK
                              ↑ 这一条就够了 ⇒ adopt_vault_key 被跳过
  ⇒ 两端各用自己的 VK 包裹同一把 sync_key（信封层、握手 MAC 全部照常通过）
  ⇒ 搬数据时 Repository::decrypt_change 用本机 VK 解对端的 wrapped_key → 打不开
  ⇒ 合并方 CoreError::Crypto →「加密操作失败」
  ⇒ 合并方直接关连接，发起方还停在 recv_frame → UnexpectedEof →「文件读写出错」
```

关键在于**握手层查不出这件事**：两端共享的 `sync_key` 确实是同一把（配对时建的），
所有 MAC、所有信封都能过，直到拿条目密钥去解对端数据时才第一次暴露。

**为什么「有过记录」不能当判据**：记录比密钥活得久。其中一台重装、或恢复过别的备份，
`PairedDevice` 记录还在，VK 却已经换掉——于是「以前配过」这句话仍然成立，而它想表达的
「我们已经是一伙的」已经为假。D-47（同组重配对）/ D-62（解绑后重扫）本来写的就是
「密钥相等」，实现退化成「有记录 || 密钥相等」，才漏出这个口子。

**修法一：准入判定改成显式三态，只有密钥相等才豁免。**

```rust
// crates/passwordms-core/src/sync/client.rs
if repo.matches_vault_key(host_vault_key) { return SameVault; }        // D-47/D-62 豁免
if repo.list_paired_devices().iter().any(|d| d.device_id == host_id) {
    return RefuseMismatch;                                             // D-198 拒绝
}
AdoptHostKey
```

`sync_cmd.rs` 在**落盘之前**拒绝（不覆盖既有记录、不动任何数据），文案点名病灶并给出
两个真实按钮：

> 这两台设备里的数据不是同一个保险库：对方的保险库密钥已经变了（重装过，或恢复过别的
> 库），配对不能继续。请留一台为准——在那台上「导出保险库」，到另一台「从备份恢复」，
> 然后再重新配对。

**修法二：已经坏掉的配对也要能说话。** 既有配对无法追溯，靠配对判定救不回来，所以
`Repository::decrypt_change` 的**密钥包裹层**失败改报 `VaultKeyMismatch`（新错误码
`ERR_VAULT_KEY_MISMATCH` → `err.vault_key_mismatch`）。范围严格限定在包裹层：同一函数
里 `aead::open` 失败仍是 `Crypto`——那说明密钥对了、条目密文本身坏了，是另一类问题，
不能混成同一句「不是同一个保险库」。

效果：主人**不必先解绑再重配**，直接点「立即同步」就能看到真正原因和下一步。

**守门**：

| 断言 | 文件 | 变异后是否变红 |
|---|---|---|
| 合并方报 `VaultKeyMismatch`、发起方报 `ERR_IO`（故障链两端同源） | `d198_stale_pairing_vk.rs` | ✅ 还原 `decrypt_change` 的 `map_err` 即红 |
| 有记录 + 密钥不同 → `RefuseMismatch` | 同上 | ✅ 判据改回「有记录即 `SameVault`」即红 |
| 有记录 + 密钥相同 → `SameVault`（D-47/D-62 不许被一起删掉） | 同上 | ✅ 见上一条同一处变异 |
| 无记录 → `AdoptHostKey`（上一台的记录不许影响新主机） | 同上 | ✅ 同上 |
| `err.vault_key_mismatch` 四语言都有、不是空话、点名两个真实按钮 | `d198-pairing-mismatch-guard.test.ts` | ✅ 删字典键或抽掉按钮名即红 |
| 错误码兜底落到本键，且与 `ERR_VK_ADOPT_REQUIRES_EMPTY` 分开 | 同上 | ✅ 漏写 `FALLBACK_MESSAGE_KEY` 即红（本轮实际踩到） |

**两条错误码的分工**（不许合并）：

| 码 | 说的是 | 用户要做 |
|---|---|---|
| `ERR_VK_ADOPT_REQUIRES_EMPTY` | 还没有这一组的历史，但本机库非空 | 清空 / 新建空库后重扫 |
| `ERR_VAULT_KEY_MISMATCH` | **有历史，可历史已经过期** | 选一台为准，导出 → 恢复 → 重配 |

#### 6.72.1 D-199：中止的一方必须把原因说出来（1.6.2）

1.6.1 只解决了**配对**那一半。同步阶段还有一半没解决：真正出事的那一端现在会点名
「不是同一个保险库」，可另一端仍然只有「文件读写出错」——因为它是被掐断的，手上没有
任何依据。主人真机（1.6.2 前）实测就是这个组合：台式机说对了，笔记本还是老话。

**根因是协议只朝一个方向定义了中止。** `Reject` 帧本来就有，但只在握手阶段用，而且只有
Host→Joiner 方向有人读。数据阶段（Push / Done）两端都只认加密信封，收到别的东西就直接
`Internal("json")` 或者干脆等超时。

**改法（三处，都在失败路径上）：**

1. `resync.rs` 新增 `announce_abort()`：两端在「合并失败」时**先发一帧中止报文再断开**，
   内容是本端那个错误的 code；发送失败（对端已走）忽略，**绝不改变本端要返回的错误**。
   注意必须拦在 `access.with_repo(...)` 那一层——闭包里的 `?` 会当场穿透，
   拦在后面 `section` 上等于没拦（第一版就是这么写错的，用例当场逮住）。
2. `paging.rs` 的 `recv_push_pages` / `recv_done`：信封解析失败时先试中止帧
   （`protocol::parse_reject`），认出来就返回**具体原因**，而不是「解析失败」。
3. 三份重复的 `code → CoreError` 映射表合并成 `protocol::reject_code_to_error` 一份
   ——三份表迟早漂移，漂移的后果正是「同一件事三种说法」。

**兼容性**：中止帧是明文 JSON（与握手同形状 `{"t":"reject","code":"…"}`），老版本收到会
解析失败并报 `Internal`——但它本来就只会看到「连接断了」，所以没有回归。新版本收到老版本
的「直接断开」时行为与 1.6.1 一致（退回 `err.io`）。

**守门**：`d198_stale_pairing_vk.rs::vk_mismatch_is_reported_on_both_ends` 断言两端
**同一个 code**。把 `announce_abort` 改成空函数，该用例立刻变红（发起方退回
`ERR_IO`），本轮实测：
`left: "ERR_IO", right: "ERR_VAULT_KEY_MISMATCH"`。
`abort_frame_is_recognised_but_envelopes_are_not` 钉住两件事：中止帧认得出来、
**正常信封不会被误判成中止帧**（否则会把正常报文当失败）。

**文案同步修正**：1.6.1 的提示只写了「重装过，或恢复过别的库」，漏掉最常见的一种——
对方是**新建**的库（主人这次正是如此）。四语言各改一句，前端守门加了 `toContain('新建')`。

**拒绝时两端看到什么**：这句话只出现在**扫码的那一台**（它才是做判定的一方）。被扫的
另一台（Host）只会看到这一次配对中断——它没有拿到任何理由，也没有协议帧可以承载这个
理由（`Reject` 帧只有 Host→Joiner 一个方向，反向没有定义）。所以文案写成「请留一台为
准」而不是「请在两边都操作」，用户读完在扫码那台上就能把事办完。

**附件那条路也收口了（1.6.4，D-198 第二条）**：若对端这一轮**一条 live 变更都没有**、
只有附件要传，原先 `blob_transfer.rs` 的 `verify_blob_frame → open_frame` 仍是裸 `?`，
于是同一个根因（两条库的 VK 不同）在附件这里被报成 `Crypto`「加密操作失败」——和 6.72
正文里那段「两台都提示同一句话」自相矛盾。

修法只动一处映射，**不动 `aead::open`**：`open_frame` 里把 `unwrap_item_key` 失败映射成
`VaultKeyMismatch`，`aead::open` 保持裸返回。这样「库不一样」说得准，而缺片/错序/密文
损坏仍然报 `Crypto`——不会把「本地库损坏」误标成「两库不同」。`open_frame` 与本地读帧
共用这一点不变，语义也不冲突：本地读帧拿自己的 VK 解不开，本来就是 VK 不匹配。

**守门**（`crates/passwordms-core/tests/d198_blob_vk_mismatch.rs`，2 条，正反成对）：
`wrong_vk_reports_vault_key_mismatch_not_crypto` 拿库 A 造的合法附件帧交给库 B，断言
`ERR_VAULT_KEY_MISMATCH` 且 `!= ERR_CRYPTO`；`corrupted_ct_stays_crypto_not_vault_key_mismatch`
把 `ct[0] ^= 0x01` 后仍必须是 `ERR_CRYPTO`——只留前一条的话，"把所有失败都标成 VK 不匹配"
这种过度修正照样绿。

**未确认的一点**（不许当结论写）：两台机器里**是哪一台**换过库（重装 / 恢复过别的备份），
本轮没有现场日志可以证明，需要在两台机器的 `passwordms.log` 里看
`[sync_now] failed: … err=…` 与 `[resync] aborted: …` 才能落定。修法不依赖这个答案。

### 6.73 「热键已被其它程序占用」，占它的其实是自己（D-200，1.6.3）

真机（2026-11-06，公司台式机）三连击：① 想把「自动输入快捷键」改成 `Ctrl+Alt+L`，反复提示
「该热键已被其它程序占用，请换一个组合」，改成别的键也一样；② 把上面的「全局热键」改走之后，
自动输入键又能改了；③ 可这时想把全局热键改回原值，**什么提示都没有**。

两句不同的话，同一条根因链：

1. 插件的 `unregister_all` 是「先把内部表 `mem::take` 清空，再逐条对系统
   `UnregisterHotKey`」，底层的 Windows 实现**遇到第一条错误就 `return`**。
2. 只要这一步错一次，那颗键就留在系统里，而插件已经忘了自己持有它——表与系统脱钩，
   而且此后 `unregister_all` 再也撤不到它（它不在表里了）。
3. 之后任何一次注册**只要包含这颗键**，系统就回「已被注册」。改自动输入键时，主热键每次
   都要一起重建，所以失败的永远是那颗没被释放的**旧主键**——用户换多少个别的组合都没用。
   而我们把这条错误统一译成「该热键已被其它程序占用」，于是用户在找一个并不存在的凶手。
4. 把主热键改成别的值 → 这一对里不再包含那颗键 → 注册成功，自动输入键也就能改了。
5. 想把主热键改回原值 → 得先"按下"那颗键来录制，而它还在系统里注册着，Windows 会把按键
   拦走交给注册方，窗口收不到 `keydown` → 录制器什么都没收到 → 既没成功也没失败，一个字
   都没有。

**改法（两处，都尽量小）**

- 后端 `hotkey.rs::register()`：`unregister_all` 的错误不再 `let _ =` 吞掉（写进日志，下次一出
  事就有据可查）；随后对**本次要注册的两个键位**各定向 `gs.unregister(shortcut)` 一次，再注册。
  定向注销只对**本进程注册过的**键生效——别的程序占着的键，`UnregisterHotKey` 撤不掉，所以
  这一步不会去抢别人的热键。
- 前端：录制态静置 8 秒就弹一句 `settings.hotkey_no_response`，把「系统把键拦走了、窗口收不到」
  这件事说出来；录到东西立刻撤掉计时器（否则会一边报错一边说"按了没反应"）。两个录制入口
  （主热键 / 自动输入键）共用同一个计时器函数。

**守门**：`src/lib/d200-hotkey-reclaim-guard.test.ts`（5 条，结构守门）。变异实测：
把 `gs.unregister(shortcut)` 改成 `gs.release_shortcut(shortcut)`，「定向注销排在 `on_shortcut`
之前」立刻红；把 `const stall = startStallHint();` 换成 `const stall = 0;`，「两个录制入口都
挂上了计时器」红（`expected 1 to be 2`）。另有一条 `not.toContain('let _ = gs.unregister_all()')`
钉住"不许再把注销错误吞掉"。

**未确证的一点（不许当结论写）**：到底是哪一次注销失败导致了第一颗键残留，本轮没有台式机的
`passwordms.log`，无法落定。修法不依赖这个答案——不管残留是怎么来的，定向注销都能把它收回来；
而且下次再发生，日志里会留下 `[hotkey] 注销旧键位失败：…`。

**给用户的话也改了口径**：以前这种情况只会看到"被其它程序占用"，现在按那颗键录制时会明确说
「这个组合已经被注册成全局热键了（可能就是本程序自己的）」。

### 6.74 删分组的文案承诺了一个不存在的选项（D-202，1.6.6 结案：走 C 案）

「字典 → 代码」反向扫描（`src/lib/i18n-orphans.test.ts`，D-194 的收尾工程）首跑报出 31 条
孤儿键，其中两条是同一个故事的两半：

- `folder.delete_to_ungrouped`（「移出分组」）与 `folder.delete_to_trash`（「移入回收站」）
  **在代码里没有任何渲染点**；
- 而 `folder.delete_body` 的原文是「该分组下的条目将被移出分组或一并移入回收站，**请选择
  处理方式**。」——界面上根本没有这道选择。

真实交互（`src/components/FolderSidebar.svelte` 的 `removeFolder`）：点分组行的删除图标 →
`ui.confirm('folder.delete_title','folder.delete_body')` → 只有「取消 / 确定」→ 确定后
`deleteFolder(id, 'to_ungrouped')`，**写死移出分组**。也就是说：文案让用户"选择处理方式"，
屏幕上却没有可选项；用户按「确定」时并不知道自己选了哪一种处置。走查单 3.81 当年照着字典
把这一步写成「选『移出分组』= `folder.delete_to_ungrouped`」，照着走的验收人会发现**界面上
没有这个选项**——这正是孤儿键的真实危害：给走查的人一个不存在的判据（同 D-193 的
`create.weak_hint`）。

> **本版尚未发版**：代码与文档已落库，1.6.6 的安装包还没出（主人这一轮要的是先把案子结清）。
> 走查单 3.81 / 3.84 / 3.88 都标着"待真机"——**线上现在还是 1.6.5 的老样子**。

**主人 2026-11-07 裁决：走 C 案——不补第二个选项，改为说实话 + 让按钮说出后果。**

| 改哪儿 | 原来 | 现在 |
|---|---|---|
| `folder.delete_body`（四语言） | 「…将被移出分组或一并移入回收站，请选择处理方式。」 | 「该分组下的条目会被移出分组，不会被删除。」 |
| 确认框主按钮 | `common.confirm`（＝「确定」） | `folder.delete_to_ungrouped`（＝「移出分组」） |
| `folder.delete_to_trash` | 字典里有、界面没有 | **四本同删** |
| `ui.confirm()` | `Promise<boolean>`，按钮词写死 | 第 4 个可选参数 `confirmKey`，不传仍是「确定」 |

为什么不是 A 案（补两个选项）：后端 `FolderDeleteStrategy::ToTrash` 是完整实现且有用例
（`sync_deletion.rs` case4、`d174_dangling_folder_refs.rs`），缺的只是前端入口；但把
`ui.confirm` 从二元扩成三态要动 12 处调用点，与主人「所有功能越简单越好」的口径相悖。
C 案的代价只有**一行文案 + 一个可选参数**，而用户读到的信息一样完整：正文说后果，按钮说动作。
哪天要做 A 案，`d202-d203-guard.test.ts` 的第 3 条会立刻提示（它钉住"这个键不许无声长回来"）。

**同一批结清的还有 22 条零渲染点键**（`common.add/create/days/yes/no/clear`、
`create.master_password`、`editor.kind_*`/`title_*` 5 条、`import.encrypted_hint`、
`item.created`/`delete_perm`/`restore`、`lock.title`、`note.title`、
`settings.group_general`/`group_generator`、`sync.title`、`conflict.local`/`remote`），
四本字典同删，**字典从 651 条降到 619 条**，反扫基线随之清零。

其中 4 条（`common.no`、`common.clear`、`conflict.local`、`conflict.remote`）是**这一轮才被抓
出来的**：反扫的规则 A 原来按纯子串判命中，`common.no` 被 `common.none`、`common.clear` 被
`common.clear_search`、`conflict.local` 被 `conflict.local_title` 遮住，三个真孤儿一直判"在用"。
假命中比漏报更坏——它不会让门变红，只会让门**安静地漏**。现在规则 A 要求命中处落在键边界上
（下一字符不是 `[A-Za-z0-9_]`），并加了探针 `common.can`（`common.cancel` 的真前缀，必须判
孤儿）把它钉死。

守门：`src/lib/d202-d203-guard.test.ts` 6 例。变异三组各验一次——正文改回旧承诺句 → 红在
「仍在承诺『请选择处理方式』」；删掉 `removeFolder` 的按钮词参数 → 红在「没有把动作名传给
确认框」；删掉同步页那句指引 → 红在 D-203 那条。四本字典 619 键一致，前端 97 文件 918 例全绿。

### 6.75 同步页漏掉的行动指引：规范和字典都写了，界面没渲染（D-203，1.6.6 补上）

`sync.manual_sync_hint` 是 D-134 那一版写下的整段说明——它回答的正是「为什么连不上」：

> 同步前请让另一台设备解锁、并保持 PasswordMS 停在前台——手机息屏后系统会掐断它的网络，
> 本机既连不上、也收不到任何应答。两端「本机网络」里的地址应属于同一网段；若对端地址长期
> 对不上，请重新扫码配对。

§5.6 的组件行里白纸黑字写着「列表下方常驻 `sync.manual_sync_hint` 行动指引」，但
`SyncStatus.svelte` 当时只落了「本机网络」与「记录地址」两行，**这句一直没渲染**。所以它
不是遗留键，是**漏的渲染点**——反扫把它报成孤儿时，正确的处置是补界面而不是删键
（这也是 §6.74 那条"先判真没人用还是漏了渲染点"的实例）。

落地：`SyncStatus.svelte` 在设备列表与「本机网络」之后加一行 `.pms-meta.sync-hint`
（`line-height: 1.55`，手机上这段有七八行，单行 meta 的行高会挤成一坨）。位置在页面底部、
不进任何折叠，与 D-184「异常提示不许藏进折叠」同一条道理：**能解释失败的话，必须一直看得见**。

真机判据（走查单 3.88）：同步页滚到底能看到这段字；`listen_port` 为 null 时它和「未在监听」
同屏，两句话指的是同一件事（端口没起来 → 谁也连不上），不许只出现其中一句。


### 6.76 回前台刷新为什么还是没生效：三条腿只挂了两条，其中一条还查不到（D-204，1.6.7）

**症状**（主人 2026-11-07 第三次真机）：去系统设置删掉已有指纹 → 切回 App 停在设置页 → 卡片没变；再录一枚新指纹 → 切回 → 卡片还是没变；随后锁定，**新指纹能正常解锁**。

**这条要先拆成两个问题，不然会一直往错的方向修。**

**问题一：卡片本来就只会在一个地方变。** 卡片的两块数据来源不同（`biometric_cmd.rs` 的 `biometric_status`）：

| 字段 | 来源 | 删/录指纹会不会动它 |
|---|---|---|
| `state`（ready / absent / stale …） | `SealStore::inspect` 读 `biometric.json` | **完全不动**。那是我们自己写的封印记录，系统设置里删指纹碰不到它 |
| `availability` | Kotlin `canAuthenticate(BIOMETRIC_STRONG)` | 动，但只在「一枚强档生物特征都不剩」时才变 |

所以正确口径是：**只有把指纹与人脸全部删光**，`availability` 才会掉到"没录"，卡片才会变；只删其中一枚、或设备上还有别的人脸，控件保持原样是**对的**。走查单 5.10 的步骤已改成"全部删光"，之前那版写法会让人把正常行为判成缺陷。

**问题二：刷新链路确实不可靠。** 三条腿原来只挂了两条，而且两条同源：

1. Rust 转发 `app://resumed`；
2. 上游自己转发的 `tauri://resumed`；
3. （缺）页面可见性 `visibilitychange`。

更糟的是第 1 条那行写的是 `let _ = app_handle.emit(APP_RESUMED_EVENT, ())`——**返回值被丢掉**。于是"事件没发出 / 发出但 JS 没收到 / 收到但没去查"这三种完全不同的故障，在日志里长得一模一样。D-123 挂错层、D-124 改挂窗口事件，两轮都是靠猜。

**修法（三处，都很小）**：

- `App.svelte` 的 `registerResumeListener()` 增加第三条腿：`document` 的 `visibilitychange`，`visibilityState === 'visible'` 时触发同一个闸门。这条不是重复——`MainLayout.svelte` 的自动锁定回前台补判一直用它，是**已在真机长期有效的信号**；宿主链路哪一环被吞，它都能把刷新叫起来。
- `createResumeGate` 加安全阀 `RESUME_GATE_TIMEOUT_MS = 3000`：`refresh()` 万一永不 settle（IPC 卡住、WebView 被冻结后恢复），`inFlight` 会永久为 true，此后**每一次切回前台都被自己挡在门外**——真机表现是"只有第一次切回有效"。到点强制复位；同时给 `refresh()` 挂 `.catch`，rejection 也复位。
- `lib.rs` 那个 `emit` 改成留痕：成功记 `[resume] 已发出 app://resumed`，失败记原因。resume 是低频事件，每次一行不心疼；**下一轮若还失败，日志能直接指出断在第几步**。

**没做（已知边界）**：安卓侧没有主动探测「Keystore 里那把钥匙还在不在」。主人实测"删光指纹、重新录一枚，锁定后仍能解锁"，说明这把钥匙没被 enrollment 变更作废，靠钥匙探测也探不出来；真要提前发现只能问 `containsAlias`，收益与这一单不符，留作后续。

**判据**：走查单 5.10；日志里必须出现 `[resume] 已发出 app://resumed`（没有这行 = 宿主那条腿根本没走到，直接看第三条腿有没有把刷新叫起来）。

### 6.77 主热键的三个落点（D-208，1.6.7）

**症状**（主人 2026-11-07 真机）：「按全局热键在主窗口打开的情况也呼出了快捷窗口（是否不必要）」。

**根因**：`hotkey.rs` 的解锁分支是无条件 `quick_search::toggle(app)`，**完全不看主窗口状态**。人正对着主窗口按热键，屏幕中央又压一块小窗，等于让他把视线挪开再挪回来。

**修法**：抽出 `show_for_main_hotkey()`，三档，顺序不能换：

| 档 | 判据 | 动作 |
|---|---|---|
| 1 | 小窗正显示着 | **收起**（开关键语义） |
| 2 | 主窗口可见且**已聚焦** | 什么都不做 |
| 3 | 主窗口可见但被盖住/最小化 | 拉回前台并给焦点（`tray::show_main`） |
| 4 | 主窗口已隐藏到托盘 | 弹快速搜索小窗 |

第 1 档必须排最前：否则用户看到小窗后按热键会变成"把主窗口拉到前面"，小窗留在原地**再也关不掉**。

**自动输入热键不动**：主窗口在前台时不弹浮层、且**保持静默**（M1 安全判据，主人 2026-11-07 拍板维持静默）。日志里那行 `[autotype] 前台窗口不可作为输入目标` 是唯一痕迹。

**判据**：走查单 3.89。

### 6.78 「常用条目」永远是 0：使用频次只统计了复制（D-206，1.6.7）

**症状**（主人 2026-11-07 真机，7.1–7.10）：「被钉住的可以排在上面，没有被钉住的条目没有根据使用的频率进行排序」。

**根因**：排序本身是好的（`repository.rs::list_items` 钉住块 → `use_count DESC` → `last_used_at DESC` → `updated_at DESC`，`ordering_usage.rs` 8 例全绿）。坏的是**频次从来不长**——`record_item_usage` 全仓只有三个调用点，全是复制（`ItemDetail.copyText` / `SecureNoteView` / `QuickSearch`）。**浮层的自动输入一次都不计**，而主人日常取用几乎都走浮层。于是未钉区的 `use_count` 几乎全为 0，只能掉到按 `updated_at` 排，看起来就像"没按频率"。

**修法**：`AutotypePicker.svelte` 的 `fill()` 成功分支补一句 `void api.items.recordUsage(hit.itemId).catch((): void => {})`（与 `QuickSearch.svelte:115` 同款）。后端 60 秒节流原样保留，不需要新命令。

**顺带修走查单**：7.10 第②步原文让"反复复制几次把使用次数拉高"，但节流是 60 秒——一分钟内连点只算 1 次，照原文操作很容易判成"没按频率排"。已改成"每用一次隔开 60 秒以上，重复 2–3 次"。

**判据**：走查单 7.10；D 必须排到未钉区第一位。

### 6.79 冲突卡的确认按钮被拉成整条（D-207，1.6.7）

**症状**（主人截图）：「这个确认的按钮太长太丑了」。

**根因**：`.conflict-item` 是 `display:flex; flex-direction:column`，`<button>` 作为**直接子项**被 `align-items: stretch` 拉成整行宽。按钮本身没问题，是布局容器把它撑开的。

**修法**：包一层 `.conflict-actions { display: flex; justify-content: flex-end }`——宽度回归内容宽、靠右对齐（与 `Modal` / `ConfirmDialog` 的 footer 同一惯例）。只加一个 div 与一条规则，不动 `.pms-btn` 的任何全局样式。

**判据**：冲突箱里每张卡的确认按钮是**内容宽的小按钮、靠右**，不是横贯整条的色块。

### 6.80 裁决完，另一台设备为什么还没变（D-209，1.6.8）

**症状**（主人真机 1.6.7 走查 3.81/3.84）：A 端对「本端已删除 ↔ 远端改名」选「保留本机」= 确认删除，卡片当场消失，但 **B 端的分组还在，必须再同步一次 B 才会跟着删**。

**这一半是设计，不是缺陷**：裁决只是**本端库里的一次写**（把墓碑 rev 抬到 `max(本端删前 rev, 远端改名 rev) + 1` 再落一次删除，见 6.74 与 docs/02 §3.47）。同步协议里没有「裁决后主动推送」这条通道，对端只能等下一轮同步。走查单 3.81 的判据 ⑥ 本来就写着「回 A 端再看一次」，说的也是「下一轮同步时收口」。

**另一半是真缺陷**：`sync.resolve()` 只刷了业务视图（D-164 补的）与冲突箱，**没刷同步状态**。于是「待同步」停在 0，用户看到卡片消失就认为完事了——剩下那次同步全靠他自己悟。这正是 D-186 的老账：**不自动消失的状态必须让人看得见**。

**修法（B 案，主人 2026-11-09 拍板）**：`resolve()` 末尾补 `await this.loadStatus(true).catch(() => {})`，只刷新数字，**不加新文案**。

* 用静默模式 + 吞错：裁决本身已经成功，状态读数取不到不该把它变成一条「读取失败」提示，那会让用户以为仲裁没生效。
* 不做「裁决后自动同步」：同步是用户显式动作（每台设备一行「立即同步」），自动发起网络连接在失败时会制造一串用户没请求过的报错。

**判据**：在冲突箱点完「确定」，「待同步」当场从 0 变成 1（1.6.7 观感上没这一步，所以主人只能靠「对面怎么还没删」反推）；点过「立即同步」后归 0。

**为什么不加一句提示语**：能说清这件事的文案必然长（「已确认，下次同步时另一台设备会跟着处理」），而屏幕上那个 `待同步 1` 本身就是同一句话的数字版——加文案只会让冲突卡变得更挤。

### 6.81 设置页右半屏为什么一直空着（D-210，1.6.9）

**症状**（主人 2026-11-20 真机截图，拿「鸽子下载」设置页作参照）：窗口拉宽后，设置项仍全部挤在左半边，右边大片空白。

**根因一句话**：`Settings.svelte` 的 `.set` 上写死了 `max-width: 680px`。外层 `.body` 是全宽 flex、`.set` 拿 `flex: 1` 本可撑满，是这条自设的上限把内容钉在了 680px——不是布局不会自适应，是自己不让。

**借鉴了什么、没借鉴什么**：参考页真正好看的是「分区导航 + 内容卡片两列 + 每卡标题带图标」。其中
* **两列内容 + 卡片图标**——借鉴。这两样是纯排版层改动，不动任何业务逻辑、不动 i18n 键。
* **左侧竖排导航**——不借鉴。本程序桌面导航在顶栏、移动端在底栏（`MainLayout.svelte` 的 `NAV`），是 §D-38 定死的全局信息架构；设置页单独搞一套左导航会与全程序不一致，且四端（桌面 + 移动）得各做一遍。
* **主题/配色的色块预览**——不借鉴。本程序主题选择是「跟随系统 / 浅色 / 深色」三按钮分段控件（`theme.mode`），语义已经完整，多余一排色块只是装饰。

**第一版被否决：grid 行对齐会留锯齿**。最初把 `.set` 直接改成 `display: grid; grid-template-columns: repeat(2, 1fr); align-items: start`。主人 11-20 装包截图后判「惨不忍睹」——根因是 **grid 按行对齐**：同一行里「外观」卡只有两行、「系统集成」卡却很长，矮卡底部到行底之间空一大块，上下两行都参差。参考页好看的关键不是"两列"本身，而是**两列各自独立堆叠**：列内卡片紧密相连，列与列之间不要求底部对齐。`align-items: start` 只解决"矮卡不被拉高"，解决不了"行末留白"。

**修法（第二版，落地版）**：
* 12 张卡片切成两组，分别塞进两个 `.set-col`：左列 = 外观/系统集成/安全/快速解锁/密码体检/改密码，右列 = **导入/导出**/恢复点/设备/库文件/关于。导入与导出是一对，放同一列相邻——主人 11-20 第三轮反馈「导入/导出也在一起了」；两列各 6 张、高度也更均衡。
* `.set-cols` 用 `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; align-items: start` 只管"两列"；`.set-col` 用 `display: flex; flex-direction: column; gap: 1rem` 让列内卡片紧密相连——**两列高度可以不同，但每列内部绝无行末留白**。
* `.set` 回归普通块布局（flex:1 + overflow:auto），标题与「改动即时生效」提示自然占满整宽，不需要跨列规则。
* 12 张卡片标题各加一个语义图标（外观 `sun` / 系统集成 `settings` / 安全 `shield` / 快速解锁 `key` / 体检 `alert` / 导入 `upload` / 导出 `download` / 恢复点 `clock` / 设备 `device` / 改密码 `lock` / 库文件 `file` / 关于 `globe`），全部复用 `Icon.svelte` 现有路径，零新增依赖、零新增文案。

**窄屏口径（不可破）**：手机端（`@media (max-width: 767px)`）在**同一个**媒体块里把 `.set-cols` 改成 `grid-template-columns: 1fr`，两个 `.set-col` 顺序相接；卡片间距继续由 `.set-col` 的 `gap: 1rem` 负责，不动卡片 margin。该媒体块保持全局唯一（`settings-row-type-guard.test.ts` 的 `countMobileMediaBlocks === 1` 判据），PIN 在块内，不新开第二个块；`.set-row` 的 is-info / is-actions / is-check 三分规则及其相对顺序一个字未动。

**判据**：
* 桌面宽窗口：两列各自独立堆叠、列内卡片紧密无锯齿，右半屏不再空。
* 手机 390px：仍是一列、卡片顺序与桌面 DOM 次序一致；行类型堆叠、表格两行布局与改造前逐像素一致（`settings-row-type-guard` 11 例全绿）。
* 前端三门：`npm run test` 99 文件 / 930 例、`npm run check` 0 error 0 warning、`node scripts/check-css-contract.mjs` 0 FAIL / 6 WARN（既有基线，非本轮引入）。

### 6.82 锁屏页为什么要显示「数据目录」（D-211，1.6.10）

**症状**（主人 2026-11-23 转述的现场）：便携绿色版用户把程序所在文件夹改了名，之后用主密码和指纹都登不进去。

**先说"不是什么"**——这个判断比结论更值钱，它被证伪了三次：

* 不是便携标记丢了：`passwordms.portable` 与 `passwordms.vault` 都在原处；
* 不是程序算错了 exe 路径：新进程的 ImagePath 就是改名后的目录，日志也确实写在新目录里；
* 不是改名破坏了密码学：库头 152 帧完整、尾部余数 0，`vault_id` 与指纹封印一致，`mac_check` / `wkv_check` 按当前库头重算与封印记录**逐字节相同**。
* 实测判决：同一份库、同一个已知密码，**改名前后各登录一次，两次都一次进了主界面**。

**根因**：程序的数据目录有两套互不相干的落点——便携版落在 exe 旁，安装版落在 `%APPDATA%/<identifier>`。这两处的库可以是**两份内容不同的库**（本例：同 `vault_id`、同 `kdf_salt`，但 `verify_mac` 与 `wrapped_vault_key` 不同 = 不同主密码代；指纹封印还绑着第三个早已不存在的 `vault_id`）。而两个界面长得一模一样，解锁失败又被 A-05 统一成一句「解锁失败，请重试」。

于是链条成立：改名 → 注册表自启项（存的是 exe 绝对路径）失效 → 用户去点桌面图标 → 那是安装版 → 打开 `%APPDATA%` 那份 → 主密码与指纹都对不上 → 用户合理地认为"改名把这个库弄坏了"。

**修法**（三件事）：
1. **锁屏页常驻显示当前数据目录**（`lock.data_dir`）。这是唯一能让用户自己看出"我开的是哪一份库"的线索。
2. **另一处还有库时显式告警**（`lock.other_vault`）：判据是"上一次启动用过的那个目录里仍有 `passwordms.vault`"，记录在 `%LOCALAPPDATA%/<identifier>/last-data-dir.txt`——刻意不跟着便携包走，它只用于跨数据目录对比。
3. **解锁失败写日志**：界面文案不变（A-05 防侧信道不动），但本机 `passwordms.log` 留下错误码。此前失败一句日志都不留，现场只剩用户一句"登不进去"。

**边界（不许越界的地方）**：
* 告警不是错误：文案必须给出路（从那个位置启动程序），不许责怪用户。
* 路径只显示**末尾两段**（`…\Tools\PasswordMS`），完整路径挂 `title`：Windows 路径里没有空格，铺全会被迫在任意字符处硬断（实测把 `Local\Temp` 断成 `Local\Te` + `mp\...`，比不显示更难读）；而能区分"哪一份库"的恰恰是末尾两段。
* 数据目录那一行是**页脚**：排在所有操作之后、居中、0.7rem、`opacity: 0.62`（主人 2026-11-23 要求"放最下面、颜色淡一点、不要太明显"）。它是"需要时才去查"的信息，不是每次解锁都要读的提示。
* 但"另一处还有库"那条**不跟着淡化**：左对齐、告警色、不透明度拉满——它必须被看见，否则修复等于没做。
* `other_vault_dir` 只认"上一次真正用过的目录"，不扫全盘：扫盘既慢，又会把导出/备份副本误判成另一份库。
* 日志只记错误码与错误消息，`CoreError` 的 `Debug` 已脱敏，绝不含主密码与明文。

**判据**：
* 锁屏页能看到 `数据目录：<绝对路径>`；主密码错误时的提示语与从前完全一致（A-05 不被削弱）。
* 两个数据目录各有一份库、先后启动过 → 锁屏页出现第二条告警，并指向上一次那个目录。
* `state::d211_tests` 两条全绿：同目录 / 无记录不报；上次目录确实有库必报。

### 6.83 检查更新为什么失败，以及失败该说什么（D-212，1.6.11）

**症状**（主人 2026-11-24）：点「检查更新」报失败，分不清是程序坏了还是网络坏了，且「之前是可以的」。

**实测**（同一台机器、同一时段，连打 `api.github.com/repos/hengletime/PasswordMS/releases/latest` 六次）：

| 次数 | 结果 | 耗时 |
|---|---|---|
| 1、2、5、6 | 连接失败（超时 / 连接中断） | 10–20 秒 |
| 3 | 200 OK，配额剩余 58/60 | 0.5 秒 |
| 4 | 403，但同时报配额还剩 58 | 0.3 秒 |

三条排除：CSP 已放行（`src-tauri/tauri.conf.json:28` 的 `connect-src` 含 `https://api.github.com`）；系统代理 `ProxyEnable=0`、WinHTTP 直连；第 3 次拿到 200 说明不是被墙。

**结论：本机到 API 端点的通断在抖，不是程序缺陷。** 同一时段发布脚本上传同一个安装包，也是先失败两次、第三次才过。

**改法**：
1. **失败自动重试 2 次**（间隔 1 秒）。抖动是间歇性的，重试能救回大部分失败。
2. **失败原因分三类说**：连不上（`update_fail_network`）/ 被限流（`update_fail_rate_limited`）/ 其它（沿用原文案 `update_failed`）。用户才知道该等、该换网，还是直接点下载页。
3. **失败时给一个不经过 API 的兜底**：「前往下载」按钮走浏览器打开 Releases 页。

**边界**：
* **限流不重试**。配额按小时恢复，重试只会多打请求、还让用户白等两秒。这条有单测守（断言 `attempts === 1`）。
* **自动检查仍然静默失败**（回到 `idle`），不许因为网络抖就弹提示——那是打扰。
* 失败文案既不承诺"马上就好"，也不暗示是程序问题。

**判据**：
* `d107-update-check.test.ts` 新增 6 例：一次成功 / 第三次才成功 / 一直网络失败 / 403 不重试 / 500 归类 other / tag 不合法归类 other。
* 变异验证：删掉限流短路 → 恰好「403 不重试」一条变红，其余 19 条仍绿。
* 行类型守门：设置页 is-actions 行 2 → 3（失败时的下载按钮行），`settings-row-type-guard` 已同步并在注释里写明理由。

### 6.84 用了很多次，条目为什么只上升一格（D-213，1.6.12）

**症状**（主人 2026-12-20 真机，Ctrl+Alt+L 浮层）：多次用自动输入选同一条目，那条每次只上升一个位置，看起来像没和其它未钉住条目一起排序。

**根因**：排序代码没有坏，坏的是规则本身。#531 定的未钉区顺序是「累计使用次数降序 → 最近使用时间降序」。按这个规则，一条条目要排到另一条前面，次数必须**超过**对方；用一次只加一次，所以每用一次最多越过「次数刚好比它少 1」的那一组——次数相邻的条目多时，看上去就是一次升一格。主人日常从浮层取用，这个感受最直接。

另外三点容易叠加成误判：钉住块按手动顺序排，不按频率（#531 设计如此）；同一条一分钟内只记一次（60 秒节流）；输入关键词后浮层按匹配度排，不再保证钉住在前。

**修法（主人拍板 B）**：未钉住段改成**最近用过优先**——`last_used_at` DESC（从未用过排最后）→ `use_count` DESC → `updated_at` DESC → `item_id` ASC。只改 `repository.rs::list_scoped` 一处比较顺序；钉住块、分组排序、浮层与快速搜索的前端保序逻辑全部不动。

**没有选的两个方向**：钉住的也按频率排（会让手动拖拽顺序失效，与拖拽排序冲突）；只统计近 30 天（要给已有数据定口径，改动最大）。

**判据**：
* `ordering_usage.rs` 新增 `d213_single_use_jumps_to_top_of_unpinned`：一条从未用过的条目记一次使用后，直接排到两条次数为 9 与 4 的条目前面，钉住的仍在最前。
* 原 `list_items_orders_pinned_block_then_frequency` 改为 `list_items_orders_pinned_block_then_recency`，用例里刻意让次数与新旧相反。
* 真机：走查单 7.11。
