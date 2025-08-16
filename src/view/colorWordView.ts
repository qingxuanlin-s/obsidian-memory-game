import { TrainingRecord } from './trainingRecord';

interface ColorWordOptions {
  rows: number;
  cols: number;
  timeLimit: number;
  showTimer: boolean;
  language?: 'chinese' | 'english';
}

export class ColorWordView {
  private container: HTMLElement;
  private options: ColorWordOptions;
  private gameArea: HTMLElement;
  private timer: HTMLElement;
  private stats: HTMLElement;
  private startButton: HTMLElement;
  private resetButton: HTMLElement;
  private recordsContainer: HTMLElement;

  private colorWords: { word: string, color: string }[] = [];
  private colorWordElements: HTMLElement[] = [];
  private chineseColors = [
    { name: '红色', color: '#e74c3c' },
    { name: '蓝色', color: '#3498db' },
    { name: '绿色', color: '#2ecc71' },
    { name: '黄色', color: '#f1c40f' },
    { name: '紫色', color: '#9b59b6' },
    { name: '橙色', color: '#e67e22' },
  ];

  private englishColors = [
    { name: 'Red', color: '#e74c3c' },
    { name: 'Blue', color: '#3498db' },
    { name: 'Green', color: '#2ecc71' },
    { name: 'Yellow', color: '#f1c40f' },
    { name: 'Purple', color: '#9b59b6' },
    { name: 'Orange', color: '#e67e22' },
  ];

  private get colors() {
    return this.options.language === 'chinese' ? this.chineseColors : this.englishColors;
  }

  // 题目类型枚举
  private get questionTypes() {
    if (this.options.language === 'chinese') {
      return [
        { id: 'textColor', desc: '字体颜色' },
        { id: 'textContent', desc: '文字内容' }
      ];
    } else {
      return [
        { id: 'textColor', desc: 'Text Color' },
        { id: 'textContent', desc: 'Text Content' }
      ];
    }
  }

  private currentIndex: number = 0;
  private timerInterval: number | null = null;
  private startTime: number = 0;
  private elapsedTime: number = 0;
  private isRunning: boolean = false;
  private records: TrainingRecord[] = [];
  private targetColorSequence: { name: string, color: string }[] = [];
  private targetTypeSequence: string[] = [];

  constructor(container: HTMLElement, options: ColorWordOptions) {
    this.container = container;
    this.options = { language: 'chinese', ...options };

    // 尝试从localStorage加载历史记录
    this.loadRecords('color-word-records');

    this.createUI();
    this.initGame();
    this.displayRecords();
  }

  // 从localStorage加载记录
  private loadRecords(storageKey: string) {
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
    const gameTypeName = '颜色单词';
    const newRecord: TrainingRecord = {
      date: Date.now(),
      time,
      size: this.options.rows * this.options.cols,
      type: 'color-word',
      gameType: gameTypeName,
      metadata: `${this.options.rows}x${this.options.cols}`
    };

    // 添加到记录开头
    this.records.unshift(newRecord);

    // 保留最近的10条记录
    if (this.records.length > 10) {
      this.records = this.records.slice(0, 10);
    }

    // 保存记录
    this.saveRecords('color-word-records');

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
        <span class="record-size">${record.metadata}</span>
        <span class="record-type">${record.gameType}</span>
        <span class="record-time">${record.time.toFixed(1)}秒</span>
        <span class="record-date">${dateStr}</span>
      `;

      recordsList.appendChild(recordItem);
    });

    this.recordsContainer.appendChild(recordsList);
  }

  private createUI() {
    // 创建容器
    const wrapper = document.createElement('div');
    wrapper.addClass('color-word-container');
    this.container.appendChild(wrapper);

    // 创建语言选择器
    const languageSelector = document.createElement('div');
    languageSelector.addClass('language-selector');
    wrapper.appendChild(languageSelector);

    const languageLabel = document.createElement('span');
    languageLabel.setText('语言:');
    languageSelector.appendChild(languageLabel);

    const languageSelect = document.createElement('select');
    languageSelect.addClass('language-select');

    const chineseOption = document.createElement('option');
    chineseOption.value = 'chinese';
    chineseOption.text = '中文';
    if (this.options.language === 'chinese') {
      chineseOption.selected = true;
    }
    languageSelect.appendChild(chineseOption);

    const englishOption = document.createElement('option');
    englishOption.value = 'english';
    englishOption.text = 'English';
    if (this.options.language === 'english') {
      englishOption.selected = true;
    }
    languageSelect.appendChild(englishOption);

    languageSelect.addEventListener('change', () => {
      this.options.language = languageSelect.value as 'chinese' | 'english';
      this.resetGame();
      // 更新语言标签
      languageLabel.setText('语言:');
      // 更新按钮文字
      this.startButton.setText('开始训练');
      this.resetButton.setText('重置');
      // 更新统计信息
      this.updateStats('点击开始按钮开始训练');
    });

    languageSelector.appendChild(languageSelect);

    // 创建控制按钮
    const controls = document.createElement('div');
    controls.addClass('game-controls');
    wrapper.appendChild(controls);

    // 开始按钮
    this.startButton = document.createElement('button');
    this.startButton.setText('开始训练');
    this.startButton.addEventListener('click', () => this.startTraining());
    controls.appendChild(this.startButton);

    // 重置按钮
    this.resetButton = document.createElement('button');
    this.resetButton.setText( '重置');
    this.resetButton.addEventListener('click', () => this.resetGame());
    controls.appendChild(this.resetButton);

    // 创建游戏区域
    this.gameArea = document.createElement('div');
    this.gameArea.addClass('color-word-area');
    this.gameArea.style.setProperty('--grid-cols', this.options.cols.toString());
    this.gameArea.style.setProperty('--grid-rows', this.options.rows.toString());
    wrapper.appendChild(this.gameArea);

    // 创建计时器
    if (this.options.showTimer) {
      this.timer = document.createElement('div');
      this.timer.addClass('game-timer');
      this.timer.setText('时间: 0.0秒');
      wrapper.appendChild(this.timer);
    }

    // 创建统计信息
    this.stats = document.createElement('div');
    this.stats.addClass('game-stats');
    this.stats.setText('点击开始按钮开始训练' );
    wrapper.appendChild(this.stats);

    // 创建记录容器
    this.recordsContainer = document.createElement('div');
    this.recordsContainer.addClass('game-records');
    wrapper.appendChild(this.recordsContainer);
  }

  private initGame() {
    // 清空游戏区域
    this.gameArea.empty();
    this.colorWordElements = [];

    // 生成颜色单词
    this.generateColorWords();

    // 创建颜色单词元素
    for (let i = 0; i < this.colorWords.length; i++) {
      const { word, color } = this.colorWords[i];

      const element = document.createElement('div');
      element.addClass('color-word');
      element.setText(word);
      element.style.color = color;

      element.addEventListener('click', () => this.handleWordClick(i));

      this.gameArea.appendChild(element);
      this.colorWordElements.push(element);
    }
  }

  private generateColorWords() {
    const total = this.options.rows * this.options.cols;
    this.colorWords = [];

    // 确保每种颜色的文字和每种颜色的字体都至少出现一次
    // 先为每种颜色的文字创建单词
    for (let i = 0; i < this.colors.length; i++) {
      let wordIndex = i;
      let colorIndex = (i + 1) % this.colors.length; // 确保文字和颜色不同

      this.colorWords.push({
        word: this.colors[wordIndex].name,
        color: this.colors[colorIndex].color
      });
    }

    // 再为每种颜色的字体创建单词
    for (let i = 0; i < this.colors.length; i++) {
      let colorIndex = i;
      let wordIndex = (i + 1) % this.colors.length; // 确保文字和颜色不同

      // 避免重复
      const alreadyExists = this.colorWords.some(
        cw => cw.word === this.colors[wordIndex].name && cw.color === this.colors[colorIndex].color
      );

      if (!alreadyExists) {
        this.colorWords.push({
          word: this.colors[wordIndex].name,
          color: this.colors[colorIndex].color
        });
      }
    }

    // 如果已生成的单词不足，则继续生成随机单词
    while (this.colorWords.length < total) {
      // 确保文字内容和颜色不一致
      let wordIndex = Math.floor(Math.random() * this.colors.length);
      let colorIndex = Math.floor(Math.random() * this.colors.length);

      // 确保颜色和文字不一样
      while (colorIndex === wordIndex) {
        colorIndex = Math.floor(Math.random() * this.colors.length);
      }

      this.colorWords.push({
        word: this.colors[wordIndex].name,
        color: this.colors[colorIndex].color
      });
    }

    // 如果生成的单词超过需要的数量，删除多余的
    if (this.colorWords.length > total) {
      this.colorWords = this.colorWords.slice(0, total);
    }

    // 随机打乱
    this.shuffleColorWords();

    // 输出调试信息
    console.log('生成的颜色单词：', this.colorWords);
    console.log('可用的颜色列表：', this.colors);
  }

  private shuffleColorWords() {
    // Fisher-Yates洗牌算法
    for (let i = this.colorWords.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.colorWords[i], this.colorWords[j]] = [this.colorWords[j], this.colorWords[i]];
    }
  }

  private startTraining() {
    if (this.isRunning) return;

    this.isRunning = true;
    this.currentIndex = 0;
    this.startButton.setText('训练中...');
    this.startButton.setAttribute('disabled', 'true');

    // 重置颜色单词状态
    this.colorWordElements.forEach(element => {
      element.removeClass('correct');
      element.removeClass('wrong');
    });

    // 生成颜色顺序
    this.targetColorSequence = [...this.colors]; // 复制颜色数组
    this.shuffleArray(this.targetColorSequence); // 随机打乱顺序

    // 生成题目类型顺序
    this.targetTypeSequence = [];
    const totalQuestions = this.targetColorSequence.length;

    // 随机生成各种类型的题目
    for (let i = 0; i < totalQuestions; i++) {
      // 随机选择题目类型
      const questionType = this.questionTypes[Math.floor(Math.random() * this.questionTypes.length)].id;
      this.targetTypeSequence.push(questionType);
    }

    // 更新提示
    this.updateQuestionPrompt();

    // 开始计时
    this.startTime = Date.now();
    this.elapsedTime = 0;

    if (this.options.showTimer) {
      this.timerInterval = window.setInterval(() => {
        this.elapsedTime = (Date.now() - this.startTime) / 1000;
        const timeText = `时间: ${this.elapsedTime.toFixed(1)}秒`;
        this.timer.setText(timeText);

        // 检查时间限制
        if (this.options.timeLimit > 0 && this.elapsedTime >= this.options.timeLimit) {
          this.endTraining(false);
        }
      }, 100);
    }
  }

  // 更新问题提示
  private updateQuestionPrompt() {
    const targetColor = this.targetColorSequence[this.currentIndex].name;
    const questionType = this.targetTypeSequence[this.currentIndex];

    if (this.options.language === 'chinese') {
      if (questionType === 'textColor') {
        this.updateStats(`请点击【${targetColor}】字体颜色的单词`);
      } else {
        this.updateStats(`请点击文字内容是【${targetColor}】的单词`);
      }
    } else {
      if (questionType === 'textColor') {
        this.updateStats(`Click word with 【${targetColor}】 text color`);
      } else {
        this.updateStats(`Click word with text content 【${targetColor}】`);
      }
    }
  }

  // 辅助函数：打乱数组
  private shuffleArray(array: any[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  private handleWordClick(index: number) {
    if (!this.isRunning) return;

    const targetColor = this.targetColorSequence[this.currentIndex].name;
    const questionType = this.targetTypeSequence[this.currentIndex];
    const clickedWord = this.colorWords[index];
    const clickedTextColor = this.getColorNameByHex(clickedWord.color);
    const clickedTextContent = clickedWord.word;

    let isCorrect = false;

    // 根据题目类型判断正确性
    if (questionType === 'textColor') {
      // 判断字体颜色是否正确
      isCorrect = (clickedTextColor === targetColor);
    } else {
      // 判断文字内容是否正确
      isCorrect = (clickedTextContent === targetColor);
    }

    if (isCorrect) {
      // 正确点击
      this.colorWordElements[index].addClass('correct');
      this.currentIndex++;

      // 检查是否完成所有颜色
      if (this.currentIndex >= this.targetColorSequence.length) {
        this.endTraining(true);
        return;
      }

      // 更新提示
      this.updateQuestionPrompt();
    } else {
      // 错误点击
      this.colorWordElements[index].addClass('wrong');

      // 错误提示
      if (this.options.language === 'chinese') {
        const questionTypeText = questionType === 'textColor' ? '字体颜色' : '文字内容';
        this.updateStats(`错误! 请点击【${targetColor}】${questionTypeText}的单词`);
      } else {
        const questionTypeText = questionType === 'textColor' ? 'text color' : 'text content';
        this.updateStats(`Wrong! Click word with 【${targetColor}】 ${questionTypeText}`);
      }

      // 1秒后移除错误标记
      setTimeout(() => {
        this.colorWordElements[index].removeClass('wrong');
      }, 500);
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
      const successText = `训练完成! 用时: ${this.elapsedTime.toFixed(1)}秒`;
      this.updateStats(successText);

      // 添加记录
      this.addRecord(this.elapsedTime);
    } else {
      const timeoutText = `时间到! 完成度: ${this.currentIndex}/${this.targetColorSequence.length}`;
      this.updateStats(timeoutText);
    }
  }

  private resetGame() {
    // 停止当前训练
    if (this.isRunning) {
      this.endTraining(false);
    }

    // 重新初始化游戏
    this.initGame();

    // 重置状态
    this.currentIndex = 0;
    this.elapsedTime = 0;

    if (this.options.showTimer) {
      const timerText = '时间: 0.0秒';
      this.timer.setText(timerText);
    }

    const startText = '点击开始按钮开始训练';
    this.updateStats(startText);
  }

  private updateStats(text: string) {
    this.stats.setText(text);
  }

  // 根据十六进制颜色值获取颜色名称
  private getColorNameByHex(hexColor: string): string {
    const matchedColor = this.colors.find(c => c.color === hexColor);
    return matchedColor ? matchedColor.name : '';
  }
} 