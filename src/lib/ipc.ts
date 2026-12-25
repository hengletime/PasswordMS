// 类型化 IPC 封装（架构文档 §5.2）。
//
// ⚠️ 命令名与参数键名**必须**与 `src-tauri/src/lib.rs` 的 `generate_handler!` 及
// `#[tauri::command(rename_all = "snake_case")]` 完全一致（参数一律 snake_case）。

import { invoke } from '@tauri-apps/api/core';

import type { AutotypeAction, AutotypeCandidate } from './autotype';

import type {
  BackupClearDto,
  BackupStatusDto,
  BiometricStatusDto,
  ChangeMasterPasswordDto,
  CompactionResultDto,
  CompactionStatsDto,
  ConflictChoice,
  ConflictDto,
  DeviceDto,
  FolderDto,
  GeneratedPasswordDto,
  GeneratorOptions,
  HealthConfig,
  HealthReport,
  ImportPreviewDto,
  ImportResultDto,
  ItemCountsDto,
  ItemDraftDto,
  ItemDto,
  LanPermissionDto,
  PairResultDto,
  PairingDto,
  PrefsDto,
  StatusDto,
  SyncNetInfoDto,
  SyncResultDto,
  SyncStatusDto,
  TemplateTexts,
  TotpDto,
  TrashDto,
  VaultFileInfoDto,
  VaultSettings,
} from '../types';

/** 导入源格式。 */
export type ImportFormat = 'json' | 'csv';

/** 系统类。 */
export const system = {
  getStatus: (): Promise<StatusDto> => invoke<StatusDto>('get_status'),
  // D-135：返回值是本次写入的**代际号**，清理时要原样带回（见 `clearSecretIfOwn`）。
  // `ttlSecs = 0` 表示「不做自动清空」（用户名 / 配对码这类非敏感文本）。
  copySecret: (text: string, ttlSecs: number): Promise<number> =>
    invoke<number>('copy_secret', { text, ttl_secs: ttlSecs }),
  // A-03：仅当剪贴板仍为本应用写入的内容时才清空；返回是否已清空。
  // D-135：必须带 `gen`——只清理自己那一代。不带号就等于「谁都能清当前内容」，
  // 于是 A 的定时器到期会顺手清掉 A 之后写入的 B。
  clearSecretIfOwn: (gen: number): Promise<boolean> =>
    invoke<boolean>('clear_secret_if_own', { gen }),
  openUrl: (url: string): Promise<void> => invoke<void>('open_url', { url }),
  // D-165：抓一张整屏快照。返回的是**原始字节**：前 8 字节宽高（u32 小端），其后 RGBA。
  // 走裸字节而不是 JSON 数组 —— 4K 一张 33MB，序列化成数字数组体积与解析开销都翻十倍。
  captureScreen: (): Promise<ArrayBuffer> => invoke<ArrayBuffer>('capture_screen'),
  vaultFileInfo: (): Promise<VaultFileInfoDto> => invoke<VaultFileInfoDto>('vault_file_info'),
  // D-76：保险库体积构成（只读：不解密 blob、不写任何字节）+ 压缩（重写容器，只留活跃帧）。
  // 两条命令都不带参数 —— 后端签名是 `vault_compaction_stats(state)` / `compact_vault(app)`；
  // 若将来加参数，键名必须 snake_case（§14 不变量）。
  vaultCompactionStats: (): Promise<CompactionStatsDto> =>
    invoke<CompactionStatsDto>('vault_compaction_stats'),
  compactVault: (): Promise<CompactionResultDto> =>
    invoke<CompactionResultDto>('compact_vault'),
  // D-183：系统 UI 语言的 BCP-47 标签（如 `zh-CN`），取不到返回 `null`。
  // 只用于**首启**（localStorage 里还没有语言记录）时校正 `navigator.language`：
  // WebView2 在档案瞬时不可用的瞬间可能报 en-US，Win32 侧不会。
  systemLocale: (): Promise<string | null> => invoke<string | null>('system_locale'),
};

/** 保险库类。 */
export const vault = {
  create: (masterPassword: string, strengthConfirmed: boolean): Promise<StatusDto> =>
    invoke<StatusDto>('create_vault', {
      master_password: masterPassword,
      strength_confirmed: strengthConfirmed,
    }),
  unlock: (masterPassword: string): Promise<StatusDto> =>
    invoke<StatusDto>('unlock', { master_password: masterPassword }),
  lock: (): Promise<void> => invoke<void>('lock'),
  // D-61：自动锁定档位读写（`Vault.auto_lock_minutes` 明文头部；仅 1/5/15 合法）。
  getAutoLock: (): Promise<number> => invoke<number>('get_auto_lock'),
  setAutoLock: (minutes: number): Promise<void> => invoke<void>('set_auto_lock', { minutes }),
  // 生物识别快速解锁（`docs/08-biometric-unlock.md` §5）。
  //
  // `biometricStatus` 在**锁定态**即可调用（解锁页要靠它决定显不显示 Hello 按钮），
  // 且返回体不含任何密钥材料——只有 availability / state / reason。
  biometricStatus: (): Promise<BiometricStatusDto> =>
    invoke<BiometricStatusDto>('biometric_status'),
  biometricEnable: (masterPassword: string): Promise<BiometricStatusDto> =>
    invoke<BiometricStatusDto>('biometric_enable', { master_password: masterPassword }),
  biometricDisable: (): Promise<void> => invoke<void>('biometric_disable'),
  biometricUnlock: (): Promise<StatusDto> => invoke<StatusDto>('biometric_unlock'),
  // D-114：打开系统「登录选项」。**不带参数**——目标 URI 在 Rust 里是常量，
  // 前端拿不到「打开任意系统协议」的能力（`open_url` 的白名单只放行 http/https）。
  openBiometricSettings: (): Promise<void> => invoke<void>('open_biometric_settings'),
  // B-03：换密**不会**让旧主密码失效（旧回滚点仍能用旧密码打开）。回执必须带回
  // 归档结果——`isolate_failed > 0` 意味着那几份留在了原处、界面会贴错标签；
  // `pre_rekey_saved === false` 且 `isolated_backups === 0` 才是"真的什么都没有"。
  // 这三个数不读，界面就只能说一句"改密成功"，而用户不知道旧钥匙还开着。
  changeMasterPassword: (
    oldPassword: string,
    newPassword: string,
  ): Promise<ChangeMasterPasswordDto> =>
    invoke<ChangeMasterPasswordDto>('change_master_password', {
      old_password: oldPassword,
      new_password: newPassword,
    }),
  // D-144：返回**实际写入目标的字节数**。Android 上曾出现「报成功但文件 0 字节」，
  // 调用方（设置页导出卡片）要把这个数字显示出来，让 0 字节无处可藏。
  exportVault: (destPath: string, masterPassword: string): Promise<number> =>
    invoke<number>('export_vault', { dest_path: destPath, master_password: masterPassword }),
  // D-55 从备份恢复：source_path 必须是 PasswordMS 导出的 .vault 备份（后端校验 magic）。
  //
  // `masterPassword` **不是**可选的：后端拿它先把备份校验一遍，密码不符则原库
  // 一个字节都不动。少了它，覆盖式恢复会先换掉库再让用户"解锁失败"——
  // 那时原库已经没了，而能救他的 `.bak` 文件在界面上没有任何入口。
  /**
   * `proceedWithoutRetreat` 只在二次确认之后传 `true`：后端会先在**覆盖之前**判定
   * 这次有没有自动回滚点，没有则回 `ERR_RESTORE_NO_RETREAT` 且原库一个字节不动。
   *
   * ⚠️ 没有默认值：默认值会让新调用方"忘了传也能过"，等于把知情同意变成可选。
   */
  restoreBackup: (
    sourcePath: string,
    masterPassword: string,
    proceedWithoutRetreat: boolean,
  ): Promise<void> =>
    invoke<void>('restore_backup', {
      source_path: sourcePath,
      master_password: masterPassword,
      proceed_without_retreat: proceedWithoutRetreat,
    }),
};

/**
 * 自动回滚点（`backups/`）。
 *
 * ⚠️ **不是「备份」**：本产品里「备份」指用户主动导出、能带走、换机可用的 `.vault`
 * 文件（`vault.exportVault`）。这里的回滚点由应用自动维护、与库同目录、
 * **卸载或换机一样会一起没**。两件事同名会让用户以为「有回滚点就不用导出了」——
 * 那正好抵消掉唯一能救换机的提示。
 */
export const backups = {
  status: (): Promise<BackupStatusDto> => invoke<BackupStatusDto>('backup_status'),
  /**
   * 清掉「最近一次备份没存成」那条记录（用户点「知道了」）。
   *
   * 失败记录**只能**由用户显式确认清除：下一次成功备份不会自动清，因为
   * "第一帧失败、后面又成功"会让警告凭空消失，而那次失败里丢掉的退路不会回来。
   * 反过来说，没有这个出口时那条红字一旦出现就永远下不去——用户看着
   * 「上次备份 10:30」与「最近一次没存成 10:28」两行并存，只能得出"备份坏了"。
   */
  clearError: (): Promise<void> => invoke<void>('backup_clear_error'),
  /**
   * 删除**当前代**回滚点。`old-key/` 一份不动。
   *
   * 返回 `{ deleted, remaining }`：删除是逐份尝试的，任何一份删不掉都会留下，
   * 而列表已经按返回值改掉了——`remaining > 0` 是唯一能说"没删干净"的通道。
   */
  clearCurrent: (): Promise<BackupClearDto> =>
    invoke<BackupClearDto>('backup_clear_current'),
  /** 删除**某一批**旧代回滚点（`batch_ms` 来自 `status().old_batches`）。 */
  clearOldBatch: (dirName: string): Promise<BackupClearDto> =>
    invoke<BackupClearDto>('backup_clear_old_batch', { dir_name: dirName }),
  /**
   * 删除**一份**回滚点（行级删除）。
   *
   * 收的是 `pointToken`（来自 `status().points`），**不是路径**——与 `restoreFromPoint`
   * 同一个标识、同一条安全边界：后端只拿它去重新枚举出来的清单里比对。
   *
   * 幂等：那一份已经不在时返回 `{deleted: 0}`，不报错（双击、界面没刷、别处刚删过）。
   */
  removePoint: (pointToken: string): Promise<BackupClearDto> =>
    invoke<BackupClearDto>('backup_remove_point', { point_token: pointToken }),
  /**
   * 钉住 / 取消钉住**一份**回滚点。
   *
   * 只影响**自动**清理与轮转，不影响手动删除——钉住是"别自动扔"，不是"扔不掉"。
   * 收的仍是 `pointToken`，不多开一条传路径的口子。
   */
  setPinned: (pointToken: string, pinned: boolean): Promise<void> =>
    invoke<void>('backup_set_pinned', { point_token: pointToken, pinned }),
  /** 开关「自动清理」（保留天数固定，由 `status().retention_days` 给）。 */
  setRetention: (on: boolean): Promise<void> => invoke<void>('backup_set_retention', { on }),
  /**
   * **用本机备份退回去**：把库恢复成用户点的那一份的样子。
   *
   * 收的是 `pointToken`（来自 `status().points` 的不透明标识），**不是路径**：
   * 后端拿它只会去重新枚举出来的清单里找同名项，`../../某处.vault` 这种串匹配不上。
   * 前端要是能传路径，就等于给 WebView 一个"用任意文件覆盖库"的入口。
   *
   * `masterPassword` 不是走过场：后端先用它把那一份验一遍，验不过**一个字节都不动**、
   * 也不锁屏。换过主密码之后 `old-key/` 里那几份只能用**改密码之前**那把开——
   * 那种行界面必须标出来（`needs_old_password`），并且退回去之后主密码会变回那一把。
   *
   * 成功后会话已被后端锁掉（覆盖库文件前必须锁），调用方要负责把界面送回锁屏页。
   */
  restoreFromPoint: (pointToken: string, masterPassword: string): Promise<number> =>
    invoke<number>('restore_from_point', {
      point_token: pointToken,
      master_password: masterPassword,
    }),
  // 刻意**没有** clearOldAll：按批删是最小不可逆动作。没有界面的入口仍是入口，
  // 任何能 invoke 的路径都能一次抹掉全部旧代。等「更换钥匙」落地再连它一起加。
};

/** 条目类。 */
export const items = {
  // D-152：条目计数（总数 / 收藏 / 未分组）。**与筛选无关**——侧栏读数不能随视图变化。
  counts: (): Promise<ItemCountsDto> => invoke<ItemCountsDto>('item_counts'),
  list: (
    folderId?: string | null,
    favoriteOnly?: boolean,
    query?: string,
    ungroupedOnly?: boolean,
  ): Promise<ItemDto[]> =>
    invoke<ItemDto[]>('list_items', {
      folder_id: folderId ?? null,
      favorite_only: favoriteOnly ?? null,
      query: query ?? null,
      // D-153：未分组视图。与 folder_id 互斥（store 保证），后端以本字段优先。
      ungrouped_only: ungroupedOnly ?? null,
    }),
  get: (itemId: string): Promise<ItemDto> => invoke<ItemDto>('get_item', { item_id: itemId }),
  create: (draft: ItemDraftDto): Promise<ItemDto> =>
    invoke<ItemDto>('create_item', { draft }),
  update: (itemId: string, draft: ItemDraftDto): Promise<ItemDto> =>
    invoke<ItemDto>('update_item', { item_id: itemId, draft }),
  remove: (itemId: string, permanent: boolean): Promise<void> =>
    invoke<void>('delete_item', { item_id: itemId, permanent }),
  toggleFavorite: (itemId: string, favorite: boolean): Promise<ItemDto> =>
    invoke<ItemDto>('toggle_favorite', { item_id: itemId, favorite }),
  // #531：排序模型 = 钉住块（pin_order）→ 未钉按最近用过优先（D-213）。以下命令后端并行注册中（53→59），
  // 命令名与参数键已按契约钉死，逐字一致。
  // 复制成功后埋点（后端 60s 节流，前端每处复制成功调一次即可）。
  recordUsage: (itemId: string): Promise<void> =>
    invoke<void>('record_item_usage', { item_id: itemId }),
  // 拖拽松手 = 把该条钉住（目标位由 reorder_pinned_items 表达）。
  setPin: (itemId: string, pinned: boolean): Promise<void> =>
    invoke<void>('set_item_pin', { item_id: itemId, pinned }),
  // 已钉住集合的新顺序（仅钉住集合内的相对顺序）。
  reorderPinned: (orderedIds: string[]): Promise<void> =>
    invoke<void>('reorder_pinned_items', { ordered_ids: orderedIds }),
  // 跨分组移动；folderId 传 null = 移到未分组。
  moveToFolder: (itemId: string, folderId: string | null): Promise<void> =>
    invoke<void>('move_item_to_folder', { item_id: itemId, folder_id: folderId ?? null }),
};

/** 分组类。 */
export const folders = {
  list: (): Promise<FolderDto[]> => invoke<FolderDto[]>('list_folders'),
  create: (name: string, icon?: string | null, color?: string | null): Promise<FolderDto> =>
    invoke<FolderDto>('create_folder', { name, icon: icon ?? null, color: color ?? null }),
  update: (
    folderId: string,
    name: string,
    icon?: string | null,
    color?: string | null,
  ): Promise<FolderDto> =>
    invoke<FolderDto>('update_folder', {
      folder_id: folderId,
      name,
      icon: icon ?? null,
      color: color ?? null,
    }),
  remove: (folderId: string, strategy: 'to_ungrouped' | 'to_trash'): Promise<void> =>
    invoke<void>('delete_folder', { folder_id: folderId, strategy }),
  reorder: (orderedIds: string[]): Promise<void> =>
    invoke<void>('reorder_folders', { ordered_ids: orderedIds }),
  // #531：分组钉住与钉住排序（旧 `reorder_folders` 的排序语义作废，命令仍在册）。
  setPin: (folderId: string, pinned: boolean): Promise<void> =>
    invoke<void>('set_folder_pin', { folder_id: folderId, pinned }),
  reorderPinned: (orderedIds: string[]): Promise<void> =>
    invoke<void>('reorder_pinned_folders', { ordered_ids: orderedIds }),
};

/** 密钥文档（附件）类。D-60：附件为父条目内嵌 `attachments`，按 (item_id, attachment_id) 定位。 */
export const keydocs = {
  // 向父条目添加附件，返回**父条目**（rev+1）。
  addAttachment: (itemId: string, sourcePath: string, title: string): Promise<ItemDto> =>
    invoke<ItemDto>('add_attachment', { item_id: itemId, source_path: sourcePath, title }),
  // 从父条目移除附件（blob 交孤儿 GC），返回父条目（rev+1）。
  removeAttachment: (itemId: string, attachmentId: string): Promise<ItemDto> =>
    invoke<ItemDto>('remove_attachment', { item_id: itemId, attachment_id: attachmentId }),
  exportAttachment: (itemId: string, attachmentId: string, destPath: string): Promise<void> =>
    invoke<void>('export_attachment', { item_id: itemId, attachment_id: attachmentId, dest_path: destPath }),
  // D-53/D-60：附件 blob 是否已同步到本机（「附件内容待同步」态判定，按 attachment_id）。
  attachmentBlobReady: (attachmentId: string): Promise<boolean> =>
    invoke<boolean>('attachment_blob_ready', { attachment_id: attachmentId }),
};

/** 生成器 / TOTP。 */
export const tools = {
  generatePassword: (opts: GeneratorOptions): Promise<GeneratedPasswordDto> =>
    invoke<GeneratedPasswordDto>('generate_password', { opts }),
  totpNow: (secret: string): Promise<TotpDto> => invoke<TotpDto>('totp_now', { secret }),
};

/** 导入类。 */
export const importer = {
  preview: (sourcePath: string, format: ImportFormat): Promise<ImportPreviewDto> =>
    invoke<ImportPreviewDto>('import_preview', { source_path: sourcePath, format }),
  apply: (
    sourcePath: string,
    format: ImportFormat,
    previewToken: string,
  ): Promise<ImportResultDto> =>
    invoke<ImportResultDto>('import_apply', {
      source_path: sourcePath,
      format,
      preview_token: previewToken,
    }),
  /**
   * D-72：把内置的 CSV 导入模板写到用户选定的位置。
   *
   * 为什么前端不自己写文件：Android 的 `save()` 返回的是 **`content://…` URI**
   * （`DialogPlugin.kt` 的 `saveFileDialog` 用 `ACTION_CREATE_DOCUMENT`，回调里
   * `put("file", uri.toString())`），WebView 侧没有能直接写它的 API，必须交给后端
   * 用 Android 的文件描述符通路写（同一个原因也导致 D-71 的导出报「文件读写出错」）。
   * 前端只负责把用户选到的位置**原样**传下去，不做任何路径解析/拼接。
   *
   * 参数名用 snake_case `dest_path`：本仓 `tauri::command` 全部带
   * `rename_all = "snake_case"`（`src-tauri/src/commands/import_cmd.rs` 同文件的
   * `import_preview` / `import_apply` 也是），所以 wire 上的键必须与 Rust 形参同名。
   * 若某天该命令去掉 `rename_all`，这里要同步改成 `destPath`，否则会 invalid args。
   */
  // D-112：texts 为本地化示例文本（前端从 i18n 取值），结构（表头/转义示范）在 core。
  saveTemplate: (destPath: string, texts: TemplateTexts): Promise<void> =>
    invoke<void>('save_import_template', { dest_path: destPath, texts }),
};

/** 回收站类。 */
export const trash = {
  list: (): Promise<TrashDto[]> => invoke<TrashDto[]>('list_trash'),
  restore: (trashId: string): Promise<ItemDto> =>
    invoke<ItemDto>('restore_item', { trash_id: trashId }),
  purge: (trashId: string): Promise<void> => invoke<void>('purge_item', { trash_id: trashId }),
  empty: (): Promise<void> => invoke<void>('empty_trash'),
};

/** 体检类。 */
export const health = {
  check: (config?: HealthConfig | null): Promise<HealthReport> =>
    invoke<HealthReport>('health_check', { config: config ?? null }),
};

/** 同步 / 配对类。 */
export const sync = {
  startPairing: (): Promise<PairingDto> => invoke<PairingDto>('sync_start_pairing'),
  cancelPairing: (): Promise<void> => invoke<void>('sync_cancel_pairing'),
  join: (qrPayload: string): Promise<PairResultDto> =>
    invoke<PairResultDto>('sync_join', { qr_payload: qrPayload }),
  // D-108（豆包审查 3.5-7）：`acceptPair`（sync_accept_pair）前后端均为占位死代码
  // （本实现握手在轮询线程内自动完成），两侧一并删除。
  listDevices: (): Promise<DeviceDto[]> => invoke<DeviceDto[]>('list_paired_devices'),
  unpair: (deviceId: string): Promise<void> => invoke<void>('unpair', { device_id: deviceId }),
  // D-66：重命名已配对设备（本地昵称，不参与同步）。
  renameDevice: (deviceId: string, name: string): Promise<void> =>
    invoke<void>('rename_paired_device', { device_id: deviceId, name }),
  now: (deviceId: string): Promise<SyncResultDto> =>
    invoke<SyncResultDto>('sync_now', { device_id: deviceId }),
  status: (): Promise<SyncStatusDto> => invoke<SyncStatusDto>('sync_status'),
  // D-134：本机同步网络信息（只读诊断）：本机 IPv4、监听端口、发现应答是否可用。
  netInfo: (): Promise<SyncNetInfoDto> => invoke<SyncNetInfoDto>('sync_net_info'),
  // D-149：Android 17 起访问局域网必须先授予 ACCESS_LOCAL_NETWORK，缺它时包被系统
  // **静默丢弃**（无 RST），表现就是「配对/同步永远超时」。桌面恒 supported=false。
  lanPermission: (): Promise<LanPermissionDto> => invoke<LanPermissionDto>('lan_permission_status'),
  // 用户点「授予权限」时调：会弹一次系统对话框，返回**申请之后**的实际状态。
  requestLanPermission: (): Promise<LanPermissionDto> =>
    invoke<LanPermissionDto>('lan_permission_request'),
  listConflicts: (): Promise<ConflictDto[]> => invoke<ConflictDto[]>('list_conflicts'),
  // D-112：copySuffix 为 KeepBoth 副本标题后缀（前端按 UI 语言传 i18n 文案）。
  resolveConflict: (conflictId: string, choice: ConflictChoice, copySuffix: string): Promise<void> =>
    invoke<void>('resolve_conflict', { conflict_id: conflictId, choice, copy_suffix: copySuffix }),
};

/** 设置类。 */
export const settings = {
  get: (): Promise<VaultSettings> => invoke<VaultSettings>('get_settings'),
  update: (value: VaultSettings): Promise<VaultSettings> =>
    invoke<VaultSettings>('update_settings', { settings: value }),
};

/**
 * 自动输入类（1.5.39）。
 *
 * ⚠️ 安全边界：`auto_type_fill` 的入参与返回不含明文；浮层列表由
 * `autotype_candidates` 提供，只含标题、用户名、网址与使用次数。用户名与密码由
 * Rust 侧自取并注入目标窗口。动作取值见 `autotype.ts::AutotypeAction`，与 Rust
 * 侧逐字一致。守门见 `autotype-guard.test.ts`。
 */
export const autotype = {
  /**
   * 浮层候选列表（三字段）。**不许改回全量条目列表**：那个接口带 password，
   * 整个库的明文会躺在浮层 JS 堆里（M3 就是这么发生的）。
   */
  candidates: (): Promise<AutotypeCandidate[]> =>
    invoke<AutotypeCandidate[]>('autotype_candidates'),
  fill: (itemId: string, action: AutotypeAction): Promise<void> =>
    invoke<void>('auto_type_fill', { item_id: itemId, action }),
};

/**
 * 应用级配置类（v1.4.10 系统集成：热键 / 开机自启 / 托盘文案）。
 *
 * 与 `settings` 的区别：这里的东西**不随保险库加密**，锁屏态也要能读写。
 */
export const prefs = {
  get: (): Promise<PrefsDto> => invoke<PrefsDto>('prefs_get'),
  /**
   * 改热键。传空串 = 关闭热键。
   *
   * 失败会抛 `ERR_HOTKEY_INVALID`（键位不合法）或 `ERR_HOTKEY_UNAVAILABLE`（被占用）。
   * 后端失败时已回滚到旧键位，所以前端不需要做补偿。
   */
  setHotkey: (hotkey: string): Promise<PrefsDto> =>
    invoke<PrefsDto>('prefs_set_hotkey', { hotkey }),
  /**
   * 改自动输入热键（1.5.39）。与 `setHotkey` 同一形状：失败时后端已回滚到旧键位，
   * 前端不做补偿。失败会抛 `ERR_HOTKEY_INVALID` / `ERR_HOTKEY_UNAVAILABLE`。
   */
  setAutotypeHotkey: (hotkey: string): Promise<PrefsDto> =>
    invoke<PrefsDto>('prefs_set_autotype_hotkey', { hotkey }),
  setAutostart: (enabled: boolean): Promise<PrefsDto> =>
    invoke<PrefsDto>('prefs_set_autostart', { enabled }),
  /** 把托盘菜单文案交给后端（启动一次 + 切换界面语言时一次）。 */
  setTrayLabels: (labels: { show: string; lock: string; quit: string }): Promise<void> =>
    invoke<void>('tray_set_labels', { labels }),
};

/** 全部命令的聚合入口。 */
export const api = { system, vault, backups, items, folders, keydocs, tools, importer, trash, health, sync, settings, autotype, prefs };
