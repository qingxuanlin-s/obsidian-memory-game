export interface TrainingRecord {
  date: number;  // 时间戳
  time: number;  // 完成时间（秒）
  size: number;  // 表格大小或元素数量
  type: string;  // 记录类型标识符
  gameType: string; // 游戏类型名称
  metadata?: string; // 其他信息，如表格尺寸描述
} 