// PasswordMS 前端类型定义（架构文档 §5.2 IPC 契约）。
//
// 说明：此处与 Rust 侧 DTO **逐字段对齐**；wire 格式统一 `snake_case`。
// 数值型时间戳一律为「UTC 毫秒」（i64 → number）。

/** 启动 / 解锁状态。 */
export interface StatusDto {
  has_vault: boolean;
  locked: boolean;
  /**
   * **D-211**：当前数据目录（绝对路径）。锁屏页常驻显示。
   *
   * 便携版的数据在 exe 旁，安装版在 `%APPDATA%/<identifier>` —— 两个目录里的库
   * 可以完全不同，而界面一模一样。这一个字段就是为了让用户看清自己开的是哪一份。
   */
  data_dir: string;
  /**
   * **D-211**：另一处**仍存在保险库**的目录（上一次启动用过的那一处）；`null` = 只有一处。
   *
   * 有值时锁屏页显式告警：用户很可能正对着另一份库反复试主密码。
   */
  other_vault_dir: string | null;
}

/**
 * 一批「改造前回滚点」（一次换主密码产生的一批）。
 *
 * `batch_ms` 同时是删除入参。批次身份来自磁盘上的目录名
 * （`backups/old-key/<epoch-ms>/`），**不是**从文件内容或时间戳推断的。
 */
/** 删除回滚点的回执：删掉几份、还剩几份（`remaining > 0` 表示没删干净）。 */
export interface BackupClearDto {
  deleted: number;
  remaining: number;
}

export interface BackupBatchDto {
  /**
   * 批次**身份** = `old-key/<dir>/` 的目录名，也是删除入参。
   *
   * 不要用 `batch_ms` 当 key：它是解析产物，解析不出就是 `null`，
   * 两个认不出的批次会撞成同一个 key。
   */
  dir_name: string;
  /** 目录名解析出的毫秒时刻，**仅供显示**；`null` 表示认不出（显示目录名原文）。 */
  batch_ms: number | null;
  files: number;
  bytes: number;
}

/**
 * 自动回滚点状态（设置页常驻区）。
 *
 * 当前代（`current_*`）与旧代（`old_*`）**必须分两栏显示**：合并会让用户在
 * 删完当前代之后看到"归零"，而磁盘上还躺着一整份能用**旧主密码**打开的库。
 *
 * `last_error_kind` 是**粘性**的：成功后不清除，只有用户明确"知道了"才清——
 * 否则"第一帧失败、后面又成功"的备份故障会在界面上完全看不见。
 */
export interface BackupStatusDto {
  current_bytes: number;
  current_files: number;
  old_bytes: number;
  old_files: number;
  old_batches: BackupBatchDto[];
  /**
   * **认不出或读不出**、因而进不了 `old_batches` 也删不掉的旧代批次个数。
   *
   * 两类原因合并计数：目录名不是合法 UTF-8（没有可回传的身份字符串），或目录读不出
   * （整批被跳过）。界面上这两类**都看不到**。界面必须说出来，否则
   * 就是"盘上有东西、界面假装没有"。
   *
   * ⚠️ 别以为 `old_bytes` 已经覆盖了它们：只有"认不出"那一支的份数与字节会照常计入，
   * "读不出"那一支**不计**（`read_dir` 失败直接跳过）。所以读不出时**这个计数是唯一的
   * 信息源**。
   *
   * ⚠️ **`null` = 数不清**（`old-key/` 本身读不出，且错误不是"不存在"）。此时**不许
   * 显示任何数字**——它没有"下界"这个中间态，只有"数出来了"和"没数出来"。
   * 这个区分由类型承载，不靠文案写「至少」：文案是要翻译四份的东西，类型只写一次。
   */
  unreadable_batches: number | null;
  /** 上次成功刷新 `last.bak` 的时刻（0 = 从未）。 */
  last_ms: number;
  last_error_ms: number;
  /** `no_space` / `readonly` / `permission` / `device_gone` / `quota_exceeded` / `io` / `other`。 */
  last_error_kind: string | null;
  /** `never` / `unknown` / `fresh` / `stale`。 */
  staleness: string;
  /**
   * 能拿去覆盖当前库的**全部**整库副本（新的在前）。
   *
   * **为什么是一张清单而不是"最近的那一刻"**（D-178）：1.5.30 只给最近一份
   * `pre-restore`，而那个文件只有在用户**已经做过一次恢复**之后才存在 ——
   * 于是那个按钮几乎永不出现（真机：盘上 3 份完整可用副本，按钮一次没亮）。
   *
   * 空数组时界面**一个按钮都不渲染**；非空时每一行都能点。
   */
  points: BackupPointDto[];
  /**
   * 「自动清理」开关是否打开（默认开）。
   *
   * 与 `points` 同一次返回：开关要显示当前值，单独读一次会让"刚点完还没刷新"
   * 那一瞬显示成反的。
   */
  retention_on: boolean;
  /** 自动清理保留多少天。**固定值，没有档位**——数字由后端给，前端不再写一份常量。 */
  retention_days: number;
}

/**
 * 一份能拿去覆盖当前库的整库副本（`points` 的一项）。
 *
 * 回传的是 `token` 而不是路径：后端拿它只会去**重新枚举出来的**清单里找同名项。
 * 前端**不许**解析 token（它是文件名，解析文件名是后端的知识）。
 */
export interface BackupPointDto {
  /** 不透明标识，原样回传给 `backups.restoreFromPoint`。 */
  token: string;
  /** `restore_before` / `password_before` / `password_after` / `compact_before` /
   *  `import_before` / `daily` / `last_write`。 */
  kind: BackupPointKind;
  /** 时刻（毫秒），列表就按它倒序。 */
  at_ms: number;
  bytes: number;
  /** 认得出的批次时刻（`null` = 当前这一代）；只用于显示。 */
  batch_ms: number | null;
  /**
   * 打开这一份要用**改密码之前**那一把密码。
   *
   * 标错方向比不标更糟：用户会拿现在的密码去试一份旧密码的备份，而试错的那一次
   * 往往就是最后一次。所以界面上每一行都要说出来，确认框的密码说明也要跟着换。
   */
  needs_old_password: boolean;
  /**
   * 被用户钉住了：**自动清理与轮转都绕开它**，只能手动删。
   *
   * 钉住不占保留名额（钉住 3 份不会让更早的更容易被裁掉），否则用户看到的现象
   * 会是"钉了反而更容易丢"。
   */
  pinned: boolean;
}

/** 「这份备份是哪一步的」——界面按它选文案，见 `lib/backup-hints.ts` 的映射表。 */
export type BackupPointKind =
  | 'restore_before'
  | 'password_before'
  | 'password_after'
  | 'compact_before'
  | 'import_before'
  | 'daily'
  | 'last_write';

/** 换主密码的回执（B-03：旧代归档结果）。 */
export interface ChangeMasterPasswordDto {
  /** 被归档进 `old-key/` 的份数（0 = 本来就没有旧回滚点）。 */
  isolated_backups: number;
  /** **没能归档**的份数：它们留在原处，标签会错，必须说出来。 */
  isolate_failed: number;
  /** 整个归档动作没做成（连批次目录都没建起来）。 */
  isolate_error: boolean;
  /** 换密前那一份是否存下。`false` **不等于**"没有退路"——已归档的旧代同样是退路。 */
  pre_rekey_saved: boolean;
}

/**
 * 生物识别快速解锁状态（`docs/08-biometric-unlock.md` §10 / §23）。
 *
 * 只带状态、不带密钥材料：`availability` 决定按钮显不显示/置不置灰，
 * `state` 决定是「未开启」「已开启」还是「已失效」，`reason` 只在 `stale` 时有值，
 * `platform` 决定用哪套平台名词（Windows Hello / 指纹 · 人脸）。
 */
export interface BiometricStatusDto {
  /** `available` / `not_configured` / `not_present` / `disabled_by_policy` / `busy` / `unsupported` / `not_implemented`。 */
  availability: string;
  /** `absent` / `corrupt` / `ready` / `stale`。 */
  state: string;
  /** `master_password_changed` / `vault_key_changed` / `enrollment_changed` / `tampered`。 */
  reason?: string;
  /** 封印创建时间（毫秒），仅 `ready` 时有值。 */
  enabled_at?: number;
  /**
   * 当前平台：`windows` / `android` / `other`（§23）。
   *
   * 由后端给出而非前端嗅探 UA——UA 会随 WebView 版本与厂商 ROM 漂移。
   * 老版本后端不带这个字段时按 `other` 处理（见 `bioPlatformOf`）。
   */
  platform?: string;
}

/** 自定义键值对。 */
export interface CustomField {
  key: string;
  value: string;
  hidden: boolean;
}

/** 登录型条目数据。 */
export interface LoginData {
  title: string;
  url?: string | null;
  username?: string | null;
  password?: string | null;
  notes?: string | null;
  totp_secret?: string | null;
  custom_fields: CustomField[];
}

/** 安全笔记数据。 */
export interface SecureNoteData {
  title: string;
  body: string;
}

/** 加密附件数据（D-60：仅存量库迁移读取用，运行期不再新建独立附件条目）。 */
export interface AttachmentData {
  title: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  blob_ref: string;
  blob_size_bytes: number;
}

/** 附件元数据（D-60 §3.14.1：内嵌于父条目 `attachments` 数组；字段名与 Rust serde 一致）。 */
export interface AttachmentMetaDto {
  /** 附件自身 UUID，同时是 blob 帧 record_id（≠ 父 item_id）。 */
  attachment_id: string;
  /** 原始文件名（随父帧密文过线，wipe_plaintext 覆盖）。 */
  filename: string;
  mime_type: string;
  size_bytes: number;
  /** 密文占用（容量统计）。 */
  blob_size_bytes: number;
}

/** 条目类型（内部标签 `type`）。 */
export type ItemKind =
  | ({ type: 'login' } & LoginData)
  | ({ type: 'secure_note' } & SecureNoteData)
  | ({ type: 'attachment' } & AttachmentData);

/** 条目。 */
export interface ItemDto {
  item_id: string;
  kind: ItemKind;
  /** 父条目内嵌附件（D-60 §3.14.1；serde default 向后兼容旧帧 → 旧帧反序列化为 []）。 */
  attachments: AttachmentMetaDto[];
  folder_id?: string | null;
  favorite: boolean;
  created_at: number;
  updated_at: number;
  rev: number;
  modified_by: string;
  // #531：排序模型 = 钉住块（pin_order）→ 未钉「最近用过优先」（D-213：last_used_at → use_count → updated_at）。
  // 后端在途（#531 并行注册中）：落地前 wire 上没有这些键 → 运行时为 undefined，
  // 组件层一律用 `pinned === true` 这类守卫读，不得直接当真值用。
  pinned: boolean;
  pin_order: number;
  use_count: number;
  last_used_at: number | null;
}

/** 条目草稿。 */
export interface ItemDraftDto {
  kind: ItemKind;
  folder_id?: string | null;
  favorite: boolean;
}

/** 分组。 */
export interface FolderDto {
  folder_id: string;
  name: string;
  icon?: string | null;
  color?: string | null;
  sort_order: number;
  rev: number;
  updated_at: number;
  // #531：与 ItemDto 同族（钉住块 + 频度；组频度 = 组内条目使用之和）。后端在途，见 ItemDto 注。
  pinned: boolean;
  pin_order: number;
  use_count: number;
  last_used_at: number | null;
  /** 组内活跃条目数（D-152，不含回收站）。 */
  item_count?: number;
}

/** 条目计数（D-152）：与筛选无关的全库读数。 */
export interface ItemCountsDto {
  total: number;
  favorites: number;
  /** 未分组条目数；`Σ 各组 + ungrouped == total` 恒成立。 */
  ungrouped: number;
}

/** 回收站条目。 */
export interface TrashDto {
  trash_id: string;
  item_id: string;
  title: string;
  original_folder_id?: string | null;
  deleted_at: number;
  expire_at: number;
}

/** 冲突条目。 */
export interface ConflictDto {
  conflict_id: string;
  /** D-171：`item` = 条目冲突，`folder` = 分组冲突（后者只有两个仲裁选项）。 */
  record_type: ConflictRecordType;
  /** 记录 ID（条目 id 或分组 id）。 */
  record_id: string;
  local_title: string;
  remote_title: string;
  local_updated_at: number;
  remote_updated_at: number;
  detected_at: number;
  /** 远端版本是一次删除（远端快照为删除前内容，「采用远端」= 接受删除）。 */
  remote_deleted: boolean;
  /** D-205：本端已删、远端改名。左侧标题是删除前的死亡快照。 */
  local_deleted: boolean;
}

/** 冲突涉及的记录类型（D-171）。 */
export type ConflictRecordType = 'item' | 'folder';

/** 冲突三选一。 */
export type ConflictChoice = 'keep_local' | 'take_remote' | 'keep_both';

/** 已配对设备。 */
export interface DeviceDto {
  device_id: string;
  device_name: string;
  fingerprint: string;
  paired_at: number;
  last_sync_at?: number | null;
  /** D-134：配对记录里保存的对端 IPv4（null = 没记下地址）。 */
  peer_ip?: string | null;
  /** D-134：配对记录里保存的对端重同步端口（null = 从未协商）。 */
  peer_port?: number | null;
}

/** 生成器选项。 */
export interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  exclude_ambiguous: boolean;
  /** 自选符号集（D-50）：null/undefined = 默认安全集（+-_.,:）。 */
  symbol_set?: string | null;
}

/** 体检配置。 */
export interface HealthConfig {
  weak_max_len: number;
  stale_days: number;
}

/** 保险库设置。 */
export interface VaultSettings {
  generator: GeneratorOptions;
  health: HealthConfig;
  clipboard_clear_secs: number;
  // D-133（v1.4.16）：`auto_sync` / `sync_on_start` 已随自动同步一起回退删除。
  // 旧库里残留的这两个键会被 Rust 侧 serde 忽略，下次保存即消失。
}

/** D-134：本机同步网络信息（只读诊断，`sync_net_info`）。 */
export interface SyncNetInfoDto {
  /** 本机全部局域网 IPv4。 */
  local_ips: string[];
  /** 当前重同步监听端口（null = 监听器未启动）。 */
  listen_port: number | null;
  /** UDP 发现应答器是否绑定成功。 */
  discovery_enabled: boolean;
  /** 配对时的固定发现端口（两端应一致）。 */
  discovery_port: number;
}

/**
 * D-149：Android 局域网访问权限状态。
 *
 * `supported = false` 表示**这个平台/系统版本没有这个权限**（桌面、Android < 17），
 * 前端据此整块不渲染——「未授予」在那些平台是个伪问题。
 */
export interface LanPermissionDto {
  supported: boolean;
  /** `supported === false` 时恒 true（语义：不构成阻塞）。 */
  granted: boolean;
}

/** 体检报告。 */
export interface HealthReport {
  total_score: number;
  login_count: number;
  weak: string[];
  reused: string[];
  /** 重复使用按密码分组（D-99）：每组 = 共用同一密码的条目 ID 列表。 */
  reused_groups: string[][];
  stale: string[];
  // D-112：suggestions 文案字段已移除——core 只出数据，前端按计数 + i18n 组装建议。
}

/** D-112：导入 CSV 模板的本地化示例文本（前端从 i18n 取值后传入）。 */
export interface TemplateTexts {
  folder: string;
  login_name: string;
  /** 必须含至少一个半角逗号（引号转义示范的组成部份）。 */
  login_notes: string;
  note_name: string;
  note_body: string;
}

/** TOTP 验证码。 */
export interface TotpDto {
  code: string;
  period: number;
  remaining: number;
}

/** 生成结果。 */
export interface GeneratedPasswordDto {
  password: string;
}

/** 导入预览。 */
export interface ImportPreviewDto {
  preview_token: string;
  item_count: number;
  folder_count: number;
  skipped: number;
  skipped_by_type: Record<string, number>;
  total: number;
}

/** 导入结果。 */
export interface ImportResultDto {
  imported_items: number;
  imported_folders: number;
  skipped: number;
  /** D-90：同名同型条目跳过数。 */
  duplicate_skipped: number;
  /** D-90：与现有库同名而合并（未新建）的分组数。 */
  merged_folders: number;
}

/** Host 配对信息。 */
export interface PairingDto {
  qr_svg: string;
  qr_text: string;
  ip: string;
  /** 全部候选局域网 IPv4（多网卡时主选在前，D-44）。 */
  ips: string[];
  port: number;
  /**
   * D-69：本次配对的**会话码**，`sha256(host_eph 公钥)` 前 8 字节的小写 hex（16 位）。
   *
   * 与 `PairResultDto.session_code`（加入侧由 `Accept.host_pub` 算出）**必然同值** ——
   * 两屏算的是同一把临时公钥，这才是用户能核对、且核对得出意义的量。
   *
   * **不是**「设备指纹」：会话码每次配对都换（绑本次临时密钥），设备指纹
   * （`DeviceDto.fingerprint`，长期身份密钥）稳定不变。二者混用会让两屏永远对不上，
   * 用户每次配对都看到「不一致」→ 要么误判被劫持，要么从此不再核对。
   */
  session_code: string;
  expires_at: number;
}

/** 配对结果。 */
export interface PairResultDto {
  device_id: string;
  device_name: string;
  /** D-69：Host 的**长期设备指纹**（取自二维码 `fp`，稳定不变），用于设备列表辨识。 */
  device_fingerprint: string;
  /** D-69：本次配对的**会话码**，与电脑屏显示的必须是同一个值（16 位小写 hex）。 */
  session_code: string;
  applied: number;
  conflicts: string[];
  /** D-53：blob 阶段实际入库的附件数。 */
  blobs?: number;
}

/** 同步结果。 */
export interface SyncResultDto {
  applied: number;
  conflicts: string[];
  /** D-53：blob 阶段实际入库的附件数。 */
  blobs?: number;
}

/** 同步状态。 */
export interface SyncStatusDto {
  last_sync_at?: number | null;
  pending_changes: number;
  device_count: number;
  /**
   * D-151：「待同步」由哪台设备的落后程度决定（`null` = 无配对设备，或旧后端不返回）。
   *
   * 没有归因时，一个恒定的数字无从下手——分不清「同步失败」还是「有条残影设备
   * 一条都没同步过」。有名字就能去设备页找到那一行处理。
   */
  pending_device_name?: string | null;
  /** D-151：该设备是否从未同步过（true = 这 N 条不是同步失败，是它一条都没拿到）。 */
  pending_device_never_synced?: boolean;
}

/** 保险库文件信息（D-108：后端只回传文件名，不暴露绝对路径）。 */
export interface VaultFileInfoDto {
  file_name: string;
  size_bytes: number;
}

/**
 * 保险库体积构成（D-76，**只读**统计；镜像 Rust `dto.rs::CompactionStatsDto`）。
 *
 * 回答「设置里显示的 24 MB 里，有多少是已删附件留下的死数据」——不需要真的压缩就能给结论。
 * 字段名与 serde 输出**逐字一致**（Rust 结构体本身就是 snake_case，未额外加 `rename_all`）。
 *
 * ⚠️ **精度说明（不是疏忽）**：Rust 侧字节数字段是 `u64`，这里一律映射成 `number` ——
 * 这是本仓既有惯例（`VaultFileInfoDto.size_bytes` 同样写法）。理论上 > 2^53 会丢精度，
 * 但容器大小被 `MAX_VAULT_BYTES = 200 MB` 兜住（≈2×10⁸，远低于 9×10¹⁵），实际不可达。
 * 若哪天放开体积上限，**必须**回头改这里（改用 string 传字节数），否则大库的体积数字会静默失真。
 */
export interface CompactionStatsDto {
  /** 容器文件当前字节数。 */
  file_bytes: number;
  /** 头部区字节数（压缩后不变）。 */
  header_bytes: number;
  /** 实际有效数据字节数（压缩后保留的部分）。 */
  live_bytes: number;
  /** 墓碑帧总字节数（死数据总量，含必须保留的少量墓碑）。 */
  tombstone_bytes: number;
  /** 其中必须保留的墓碑字节数。 */
  kept_tombstone_bytes: number;
  /** 压缩可回收字节数。 */
  reclaimable_bytes: number;
  /** 压缩后预计文件字节数。 */
  after_bytes: number;
  /** 已删 / 无引用附件密文字节数（回答「删掉的附件还在不在」）。 */
  attachment_dead_bytes: number;
  /** 活跃附件密文字节数。 */
  attachment_live_bytes: number;
  /** 保留帧数。 */
  live_frames: number;
  /** 将被丢弃的帧数。 */
  dead_frames: number;
}

/**
 * 压缩结果（D-76；镜像 Rust `dto.rs::CompactionResultDto`）。
 *
 * `u64` → `number` 的精度取舍同 `CompactionStatsDto` 的注释（被 `MAX_VAULT_BYTES` 兜住）。
 */
export interface CompactionResultDto {
  /** 压缩前文件字节数。 */
  before_bytes: number;
  /** 压缩后文件字节数。 */
  after_bytes: number;
  /** 实际回收字节数（`before_bytes - after_bytes`，恒 ≥ 0）。 */
  reclaimed_bytes: number;
  /** 丢弃的帧数。 */
  dropped_frames: number;
}

/**
 * 应用级配置（v1.4.10；镜像 Rust `dto.rs::PrefsDto`）。
 *
 * 与 `VaultSettings` 的区别：这份**不随保险库加密**，锁屏态/冷启动即可读写。
 */
export interface PrefsDto {
  /**
   * 当前平台是否具备系统集成能力（桌面 true / 移动端 false）。
   *
   * `false` 时设置卡**整块不渲染**——与 D-116 同一口径：还没有的功能不做广告。
   * 平台身份由后端自报，前端不做 UA 嗅探。
   */
  supported: boolean;
  /** 规范化后的热键串（`ctrl+alt+KeyP`）。**空串 = 用户主动禁用热键**。 */
  hotkey: string;
  /** 该热键此刻是否真的注册在系统里。`false` 且 `hotkey` 非空 = 注册失败（被占用）。 */
  hotkey_ok: boolean;
  /**
   * 自动输入热键（1.5.39；默认 `Ctrl+Alt+Space`）。**空串 = 用户主动禁用**。
   * 设置页改键 UI 的数据来源；注册与唤窗全在 Rust 侧。
   */
  autotype_hotkey: string;
  /** 开机自启**系统实际状态**（读注册表，不是读我们的配置）。 */
  autostart: boolean;
}

/** IPC 错误 JSON（Rust `IpcError`）。 */

export interface IpcErrorShape {
  code: string;
  message_key: string;
  record_count?: number;
}
