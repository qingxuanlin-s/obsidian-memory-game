import { TrainingRecord } from './trainingRecord';

interface SchulteTableOptions {
  size: number;
  type: string;
  timeLimit: number;
  showTimer: boolean;
}

export class SchulteTableView {
  private container: HTMLElement;
  private options: SchulteTableOptions;
  private table: HTMLElement;
  private timer: HTMLElement;
  private stats: HTMLElement;
  private startButton: HTMLElement;
  private resetButton: HTMLElement;
  private recordsContainer: HTMLElement;
  
  private cells: HTMLElement[] = [];
  private items: any[] = [];
  private currentIndex: number = 0;
  private timerInterval: number | null = null;
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private isRunning: boolean = false;
  private records: TrainingRecord[] = [];

  constructor(container: HTMLElement, options: SchulteTableOptions) {
    this.container = container;
    this.options = options;
    
    // 尝试从localStorage加载历史记录
    this.loadRecords();
    
    this.createUI();
    this.initTable();
    this.displayRecords();
  }

  // 从localStorage加载记录
  private loadRecords(storageKey: string = 'schulte-table-records') {
    try {
      const savedRecords = localStorage.getItem(storageKey);
      if (savedRecords) {
        this.records = JSON.parse(savedRecords);
      }
    } catch (e) {
      console.error('Failed to load records:', e);
      this.records = [];
    }
  }

  // 保存记录到localStorage
  private saveRecords(storageKey: string) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(this.records));
    } catch (e) {
      console.error('Failed to save records:', e);
    }
  }

  // 添加新的完成记录
  private addRecord(time: number) {
    const newRecord: TrainingRecord = {
      date: Date.now(),
      time,
      size: this.options.size * this.options.size,
      type: 'schulte-table',
      gameType: '舒尔特表格',
      metadata: `${this.options.size}x${this.options.size}`
    };
    
    // 添加到记录开头
    this.records.unshift(newRecord);
    
    // 保留最近的10条记录
    if (this.records.length > 10) {
      this.records = this.records.slice(0, 10);
    }
    
    // 保存记录
    this.saveRecords('schulte-table-records');
    
    // 更新显示
    this.displayRecords();
  }

  // 显示记录
  private displayRecords() {
    if (!this.recordsContainer) return;
    
    this.recordsContainer.empty();
    
    const header = document.createElement('h3');
    header.setText('最近完成记录');
    this.recordsContainer.appendChild(header);
    
    if (this.records.length === 0) {
      const noRecords = document.createElement('div');
      noRecords.setText('暂无记录');
      noRecords.addClass('schulte-no-records');
      this.recordsContainer.appendChild(noRecords);
      return;
    }
    
    const recordsList = document.createElement('div');
    recordsList.addClass('schulte-records-list');
    
    // 最多显示5条记录
    const recordsToShow = this.records.slice(0, 5);
    
    recordsToShow.forEach((record, index) => {
      const recordItem = document.createElement('div');
      recordItem.addClass('schulte-record-item');
      
      const dateStr = new Date(record.date).toLocaleString();
      
      recordItem.innerHTML = `
        <span class="record-index">${index + 1}.</span>
        <span class="record-size">${record.metadata || record.size}</span>
        <span class="record-type">${record.gameType || this.getTypeDisplayName(record.type)}</span>
        <span class="record-time">${record.time.toFixed(1)}秒</span>
        <span class="record-date">${dateStr}</span>
      `;
      
      recordsList.appendChild(recordItem);
    });
    
    this.recordsContainer.appendChild(recordsList);
  }
  
  // 获取类型的显示名称
  private getTypeDisplayName(type: string): string {
    switch (type) {
      case 'numbers': return '数字';
      case 'letters': return '字母';
      case 'chinese': return '汉字';
      default: return type;
    }
  }

  private createUI() {
    // 创建容器
    const wrapper = document.createElement('div');
    wrapper.addClass('schulte-table-container');
    this.container.appendChild(wrapper);
    
    // 创建控制按钮
    const controls = document.createElement('div');
    controls.addClass('schulte-controls');
    wrapper.appendChild(controls);
    
    // 开始按钮
    this.startButton = document.createElement('button');
    this.startButton.setText('开始训练');
    this.startButton.addEventListener('click', () => this.startTraining());
    controls.appendChild(this.startButton);
    
    // 重置按钮
    this.resetButton = document.createElement('button');
    this.resetButton.setText('重置');
    this.resetButton.addEventListener('click', () => this.resetTable());
    controls.appendChild(this.resetButton);
    
    // 创建表格
    this.table = document.createElement('div');
    this.table.addClass('schulte-table');
    // 使用CSS变量设置网格大小
    this.table.style.setProperty('--grid-size', this.options.size.toString());
    wrapper.appendChild(this.table);
    
    // 创建计时器
    if (this.options.showTimer) {
      this.timer = document.createElement('div');
      this.timer.addClass('schulte-timer');
      this.timer.setText('时间: 0.0秒');
      wrapper.appendChild(this.timer);
    }
    
    // 创建统计信息
    this.stats = document.createElement('div');
    this.stats.addClass('schulte-stats');
    this.stats.setText('点击开始按钮开始训练');
    wrapper.appendChild(this.stats);
    
    // 创建记录容器
    this.recordsContainer = document.createElement('div');
    this.recordsContainer.addClass('schulte-records');
    wrapper.appendChild(this.recordsContainer);
  }

  private initTable() {
    // 根据类型生成项目
    this.generateItems();
    
    // 清空表格
    this.table.empty();
    this.cells = [];
    
    // 设置表格网格大小
    this.table.style.setProperty('--grid-size', this.options.size.toString());
    
    // 创建网格布局
    const gridSize = this.options.size;
    const total = gridSize * gridSize;
    
    // 创建单元格并按照网格位置放置
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const index = row * gridSize + col;
        if (index >= this.items.length) break;
        
        const cell = document.createElement('div');
        cell.addClass('schulte-cell');
        cell.setText(this.items[index].toString());
        
        // 确保单元格在正确的网格位置
        cell.style.gridRow = `${row + 1} / span 1`;
        cell.style.gridColumn = `${col + 1} / span 1`;
        
        cell.addEventListener('click', () => this.handleCellClick(index));
        
        this.table.appendChild(cell);
        this.cells.push(cell);
      }
    }
  }

  private generateItems() {
    const total = this.options.size * this.options.size;
    this.items = [];
    
    switch (this.options.type) {
      case 'numbers':
        // 数字 1-n
        for (let i = 1; i <= total; i++) {
          this.items.push(i);
        }
        break;
      case 'letters':
        // 字母 A-Z (循环)
        for (let i = 0; i < total; i++) {
          const charCode = 65 + (i % 26);
          this.items.push(String.fromCharCode(charCode));
        }
        break;
      case 'chinese':
        // 简单汉字数字
        const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
        for (let i = 0; i < total; i++) {
          this.items.push(chineseNumbers[i % chineseNumbers.length]);
        }
        break;
      default:
        // 默认使用数字
        for (let i = 1; i <= total; i++) {
          this.items.push(i);
        }
    }
    
    // 随机打乱
    this.shuffleItems();
  }

  private shuffleItems() {
    // Fisher-Yates洗牌算法
    for (let i = this.items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
    }
  }

  private startTraining() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    this.currentIndex = 0;
    this.startButton.setText('训练中...');
    this.startButton.setAttribute('disabled', 'true');
    
    // 重置单元格状态
    this.cells.forEach(cell => {
      cell.removeClass('correct');
      cell.removeClass('wrong');
    });
    
    // 根据类型确定目标序列
    let targetItems: any[] = [];
    
    switch (this.options.type) {
      case 'numbers':
        // 数字按顺序 1,2,3...
        targetItems = Array.from({ length: this.items.length }, (_, i) => i + 1);
        break;
      case 'letters':
        // 字母按顺序 A,B,C...
        targetItems = Array.from({ length: this.items.length }, (_, i) => {
          const charCode = 65 + (i % 26);
          return String.fromCharCode(charCode);
        });
        break;
      case 'chinese':
        // 汉字数字按顺序
        const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
        targetItems = Array.from({ length: this.items.length }, (_, i) => {
          return chineseNumbers[i % chineseNumbers.length];
        });
        break;
      default:
        targetItems = Array.from({ length: this.items.length }, (_, i) => i + 1);
    }
    
    // 更新提示
    this.updateStats(`请按顺序点击: ${targetItems[0]}`);
    
    // 开始计时
    this.startTime = Date.now();
    this.elapsedTime = 0;
    
    if (this.options.showTimer) {
      this.timerInterval = window.setInterval(() => {
        this.elapsedTime = (Date.now() - this.startTime) / 1000;
        this.timer.setText(`时间: ${this.elapsedTime.toFixed(1)}秒`);
        
        // 检查时间限制
        if (this.options.timeLimit > 0 && this.elapsedTime >= this.options.timeLimit) {
          this.endTraining(false);
        }
      }, 100);
    }
  }

  private handleCellClick(index: number) {
    if (!this.isRunning) return;
    
    const targetValue = this.getTargetValue(this.currentIndex);
    const clickedValue = this.items[index];
    
    if (clickedValue.toString() === targetValue.toString()) {
      // 正确点击
      this.cells[index].addClass('correct');
      this.currentIndex++;
      
      // 检查是否完成
      if (this.currentIndex >= this.items.length) {
        this.endTraining(true);
        return;
      }
      
      // 更新提示
      const nextTarget = this.getTargetValue(this.currentIndex);
      this.updateStats(`请按顺序点击: ${nextTarget}`);
    } else {
      // 错误点击
      this.cells[index].addClass('wrong');
      
      // 错误提示
      this.updateStats(`错误! 请点击: ${targetValue}`);
      
      // 2秒后移除错误标记
      setTimeout(() => {
        this.cells[index].removeClass('wrong');
      }, 500);
    }
  }

  private getTargetValue(index: number) {
    switch (this.options.type) {
      case 'numbers':
        return index + 1;
      case 'letters':
        const charCode = 65 + (index % 26);
        return String.fromCharCode(charCode);
      case 'chinese':
        const chineseNumbers = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
        return chineseNumbers[index % chineseNumbers.length];
      default:
        return index + 1;
    }
  }

  private endTraining(success: boolean) {
    this.isRunning = false;
    
    // 停止计时器
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    // 更新按钮状态
    this.startButton.setText('开始训练');
    this.startButton.removeAttribute('disabled');
    
    // 更新统计信息
    if (success) {
      this.updateStats(`训练完成! 用时: ${this.elapsedTime.toFixed(1)}秒`);
      
      // 添加记录
      this.addRecord(this.elapsedTime);
    } else {
      this.updateStats(`时间到! 完成度: ${this.currentIndex}/${this.items.length}`);
    }
  }

  private resetTable() {
    // 停止当前训练
    if (this.isRunning) {
      this.endTraining(false);
    }
    
    // 重新生成表格
    this.initTable();
    
    // 重置状态
    this.currentIndex = 0;
    this.elapsedTime = 0;
    
    if (this.options.showTimer) {
      this.timer.setText('时间: 0.0秒');
    }
    
    this.updateStats('点击开始按钮开始训练');
  }

  private updateStats(text: string) {
    this.stats.setText(text);
  }
} 