import { Plugin, MarkdownPostProcessorContext, PluginSettingTab, App, Setting, Editor, WorkspaceLeaf, ItemView, ViewStateResult } from 'obsidian';
import { SchulteTableView } from './view/schulteTableView';
import { ColorWordView } from './view/colorWordView';
import './types';

interface SchulteTableSettings {
  defaultSize: number;
  defaultType: string;
  defaultTimeLimit: number;
  showTimer: boolean;
  defaultGame: string; // 默认游戏类型
  colorWordRows: number; // 颜色单词游戏行数
  colorWordCols: number; // 颜色单词游戏列数
}

const DEFAULT_SETTINGS: SchulteTableSettings = {
  defaultSize: 5,
  defaultType: 'numbers',
  defaultTimeLimit: 60,
  showTimer: true,
  defaultGame: 'schulte-table', // 默认为舒尔特表格
  colorWordRows: 4,
  colorWordCols: 4
};

const VIEW_TYPE_SCHULTE = 'schulte-table-view';

export class SchulteTableSidebarView extends ItemView {
  private plugin: SchulteTablePlugin;
  private gameContainer: HTMLElement;
  private currentGame: string;
  private schulteTableContainer: HTMLElement | null = null;
  private colorWordContainer: HTMLElement | null = null;

  constructor(leaf: WorkspaceLeaf, plugin: SchulteTablePlugin) {
    super(leaf);
    this.plugin = plugin;
    this.currentGame = this.plugin.settings.defaultGame;
  }

  getViewType(): string {
    return VIEW_TYPE_SCHULTE;
  }

  getDisplayText(): string {
    return '注意力训练';
  }

  getIcon(): string {
    return 'target';
  }

  async onOpen(): Promise<void> {
    const container = this.containerEl.children[1];
    container.empty();
    container.addClass('schulte-table-sidebar-view');

    // 添加游戏选择器
    const gameSelector = container.createEl('div');
    gameSelector.addClass('game-selector');
    
    // 创建下拉选择器标题和容器
    const selectContainer = gameSelector.createEl('div');
    selectContainer.addClass('select-container');
    
    const selectLabel = selectContainer.createEl('span');
    selectLabel.addClass('select-label');
    selectLabel.setText('游戏:');
    
    // 创建下拉选择器
    const gameSelect = selectContainer.createEl('select');
    gameSelect.addClass('game-select');
    
    // 添加游戏选项
    const games = [
      { value: 'schulte-table', text: '舒尔特表格' },
      { value: 'color-word', text: '颜色单词' }
    ];
    
    games.forEach(game => {
      const option = document.createElement('option');
      option.value = game.value;
      option.text = game.text;
      if (game.value === this.currentGame) {
        option.selected = true;
      }
      gameSelect.appendChild(option);
    });
    
    // 监听选择变化
    gameSelect.addEventListener('change', () => {
      this.switchGame(gameSelect.value);
    });
    
    // 添加控制面板
    const controlPanel = container.createEl('div');
    controlPanel.addClass('schulte-control-panel');
    
    // 添加表格大小选择器
    if (this.currentGame === 'schulte-table') {
      this.addSchulteTableControls(controlPanel);
    } else if (this.currentGame === 'color-word') {
      this.addColorWordControls(controlPanel);
    }
    
    // 创建游戏容器
    this.gameContainer = container.createEl('div');
    this.gameContainer.addClass('game-container');
    
    // 初始化当前选择的游戏
    this.initCurrentGame();
  }
  
  private addSchulteTableControls(container: HTMLElement) {
    // 添加表格大小选择器
    const sizeSelector = container.createEl('div');
    sizeSelector.addClass('schulte-size-selector');
    
    const sizeLabel = sizeSelector.createEl('span');
    sizeLabel.setText('大小:');
    
    const sizeSelect = sizeSelector.createEl('select');
    [3, 4, 5, 6, 7].forEach(size => {
      const option = document.createElement('option');
      option.value = size.toString();
      option.text = `${size}×${size}`;
      if (size === this.plugin.settings.defaultSize) {
        option.selected = true;
      }
      sizeSelect.appendChild(option);
    });
    
    // 添加类型选择器
    const typeSelector = container.createEl('div');
    typeSelector.addClass('schulte-type-selector');
    
    const typeLabel = typeSelector.createEl('span');
    typeLabel.setText('类型:');
    
    const typeSelect = typeSelector.createEl('select');
    [
      { value: 'numbers', text: '数字' },
      { value: 'letters', text: '字母' },
      { value: 'chinese', text: '汉字' }
    ].forEach(type => {
      const option = document.createElement('option');
      option.value = type.value;
      option.text = type.text;
      if (type.value === this.plugin.settings.defaultType) {
        option.selected = true;
      }
      typeSelect.appendChild(option);
    });
    
    // 监听大小变更
    sizeSelect.addEventListener('change', () => {
      const newSize = parseInt(sizeSelect.value);
      this.plugin.settings.defaultSize = newSize;
      this.plugin.saveSettings().then(() => {
        this.refreshSchulteTable();
      });
    });
    
    // 监听类型变更
    typeSelect.addEventListener('change', () => {
      const newType = typeSelect.value;
      this.plugin.settings.defaultType = newType;
      this.plugin.saveSettings().then(() => {
        this.refreshSchulteTable();
      });
    });
  }
  
  private addColorWordControls(container: HTMLElement) {
    // 添加行数选择器
    const rowSelector = container.createEl('div');
    rowSelector.addClass('color-word-row-selector');
    
    const rowLabel = rowSelector.createEl('span');
    rowLabel.setText('行数:');
    
    const rowSelect = rowSelector.createEl('select');
    [2, 3, 4, 5, 6].forEach(rows => {
      const option = document.createElement('option');
      option.value = rows.toString();
      option.text = `${rows}行`;
      if (rows === this.plugin.settings.colorWordRows) {
        option.selected = true;
      }
      rowSelect.appendChild(option);
    });
    
    // 添加列数选择器
    const colSelector = container.createEl('div');
    colSelector.addClass('color-word-col-selector');
    
    const colLabel = colSelector.createEl('span');
    colLabel.setText('列数:');
    
    const colSelect = colSelector.createEl('select');
    [2, 3, 4, 5, 6].forEach(cols => {
      const option = document.createElement('option');
      option.value = cols.toString();
      option.text = `${cols}列`;
      if (cols === this.plugin.settings.colorWordCols) {
        option.selected = true;
      }
      colSelect.appendChild(option);
    });
    
    // 监听行数变更
    rowSelect.addEventListener('change', () => {
      const newRows = parseInt(rowSelect.value);
      this.plugin.settings.colorWordRows = newRows;
      this.plugin.saveSettings().then(() => {
        this.refreshColorWordGame();
      });
    });
    
    // 监听列数变更
    colSelect.addEventListener('change', () => {
      const newCols = parseInt(colSelect.value);
      this.plugin.settings.colorWordCols = newCols;
      this.plugin.saveSettings().then(() => {
        this.refreshColorWordGame();
      });
    });
  }
  
  private switchGame(gameType: string) {
    // 保存当前游戏类型
    this.currentGame = gameType;
    this.plugin.settings.defaultGame = gameType;
    this.plugin.saveSettings().then(() => {
      // 重新加载视图
      this.onOpen();
    });
  }
  
  private initCurrentGame() {
    if (this.currentGame === 'schulte-table') {
      this.initSchulteTable();
    } else if (this.currentGame === 'color-word') {
      this.initColorWordGame();
    }
  }
  
  private initSchulteTable() {
    this.schulteTableContainer = this.gameContainer.createEl('div');
    new SchulteTableView(this.schulteTableContainer, {
      size: this.plugin.settings.defaultSize,
      type: this.plugin.settings.defaultType,
      timeLimit: this.plugin.settings.defaultTimeLimit,
      showTimer: this.plugin.settings.showTimer
    });
  }
  
  private initColorWordGame() {
    this.colorWordContainer = this.gameContainer.createEl('div');
    new ColorWordView(this.colorWordContainer, {
      rows: this.plugin.settings.colorWordRows,
      cols: this.plugin.settings.colorWordCols,
      timeLimit: this.plugin.settings.defaultTimeLimit,
      showTimer: this.plugin.settings.showTimer
    });
  }
  
  private refreshSchulteTable() {
    if (this.schulteTableContainer) {
      this.schulteTableContainer.empty();
      new SchulteTableView(this.schulteTableContainer, {
        size: this.plugin.settings.defaultSize,
        type: this.plugin.settings.defaultType,
        timeLimit: this.plugin.settings.defaultTimeLimit,
        showTimer: this.plugin.settings.showTimer
      });
    }
  }
  
  private refreshColorWordGame() {
    if (this.colorWordContainer) {
      this.colorWordContainer.empty();
      new ColorWordView(this.colorWordContainer, {
        rows: this.plugin.settings.colorWordRows,
        cols: this.plugin.settings.colorWordCols,
        timeLimit: this.plugin.settings.defaultTimeLimit,
        showTimer: this.plugin.settings.showTimer
      });
    }
  }

  async onClose(): Promise<void> {
    // 清理视图
    this.gameContainer.empty();
  }
}

export default class SchulteTablePlugin extends Plugin {
  settings: SchulteTableSettings;

  async onload() {
    await this.loadSettings();

    // 添加设置选项卡
    this.addSettingTab(new SchulteTableSettingTab(this.app, this));

    // 注册视图类型
    this.registerView(
      VIEW_TYPE_SCHULTE,
      (leaf) => new SchulteTableSidebarView(leaf, this)
    );

    // 添加打开注意力训练侧边栏的命令
    this.addCommand({
      id: 'open-schulte-table-view',
      name: '打开注意力训练视图',
      callback: () => {
        this.activateView();
      }
    });

    // 注册代码块处理器
    this.registerMarkdownCodeBlockProcessor('schulte-table', (source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) => {
      this.processSchulteTable(source, el, ctx);
    });

    // 添加插入舒尔特表格命令
    this.addCommand({
      id: 'insert-schulte-table',
      name: '插入舒尔特表格',
      editorCallback: (editor: Editor) => {
        const size = this.settings.defaultSize;
        const type = this.settings.defaultType;
        const timeLimit = this.settings.defaultTimeLimit;
        
        const codeBlock = `\`\`\`schulte-table
size: ${size}
type: ${type}
timeLimit: ${timeLimit}
\`\`\``;
        
        editor.replaceSelection(codeBlock);
      }
    });


  }

  async onunload() {
    // 关闭所有打开的视图
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_SCHULTE);
  }

  async activateView() {
    // 检查视图是否已经打开
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_SCHULTE);
    if (existing.length) {
      // 如果已打开，激活它
      this.app.workspace.revealLeaf(existing[0]);
      return;
    }

    // 尝试获取右侧现有的叶子节点，如果没有则创建新的
    const leaf = this.app.workspace.getRightLeaf(false) || this.app.workspace.getLeaf('tab');
    
    // 设置视图状态
    await leaf.setViewState({
      type: VIEW_TYPE_SCHULTE,
      active: true,
    });
  }

  processSchulteTable(source: string, el: HTMLElement, ctx: MarkdownPostProcessorContext) {
    // 解析代码块参数
    const params = this.parseParams(source);
    const size = parseInt(params.size) || this.settings.defaultSize;
    const type = params.type || this.settings.defaultType;
    const timeLimit = parseInt(params.timeLimit) || this.settings.defaultTimeLimit;
    
    // 创建舒尔特表格视图
    new SchulteTableView(el, {
      size, 
      type, 
      timeLimit,
      showTimer: this.settings.showTimer
    });
  }

  parseParams(source: string): Record<string, string> {
    const params: Record<string, string> = {};
    const lines = source.split('\n');
    
    for (const line of lines) {
      const parts = line.split(':');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts.slice(1).join(':').trim();
        params[key] = value;
      }
    }
    
    return params;
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class SchulteTableSettingTab extends PluginSettingTab {
  plugin: SchulteTablePlugin;

  constructor(app: App, plugin: SchulteTablePlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    
    containerEl.createEl('h2', { text: '注意力训练设置' });
    
    new Setting(containerEl)
      .setName('默认游戏类型')
      .setDesc('设置默认的注意力训练游戏类型')
      .addDropdown(dropdown => {
        dropdown
          .addOption('schulte-table', '舒尔特表格')
          .addOption('color-word', '颜色单词')
          .setValue(this.plugin.settings.defaultGame)
          .onChange(async (value) => {
            this.plugin.settings.defaultGame = value;
            await this.plugin.saveSettings();
          });
      });
    
    containerEl.createEl('h3', { text: '舒尔特表格设置' });

    new Setting(containerEl)
      .setName('默认表格大小')
      .setDesc('设置舒尔特表格的默认大小（如5表示5x5表格）')
      .addDropdown(dropdown => {
        dropdown
          .addOption('3', '3x3')
          .addOption('4', '4x4')
          .addOption('5', '5x5')
          .addOption('6', '6x6')
          .addOption('7', '7x7')
          .setValue(this.plugin.settings.defaultSize.toString())
          .onChange(async (value) => {
            this.plugin.settings.defaultSize = parseInt(value);
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName('默认表格类型')
      .setDesc('设置舒尔特表格的默认内容类型')
      .addDropdown(dropdown => {
        dropdown
          .addOption('numbers', '数字')
          .addOption('letters', '字母')
          .addOption('chinese', '汉字')
          .setValue(this.plugin.settings.defaultType)
          .onChange(async (value) => {
            this.plugin.settings.defaultType = value;
            await this.plugin.saveSettings();
          });
      });
      
    containerEl.createEl('h3', { text: '颜色单词游戏设置' });
    
    new Setting(containerEl)
      .setName('默认行数')
      .setDesc('设置颜色单词游戏的默认行数')
      .addDropdown(dropdown => {
        dropdown
          .addOption('2', '2行')
          .addOption('3', '3行')
          .addOption('4', '4行')
          .addOption('5', '5行')
          .addOption('6', '6行')
          .setValue(this.plugin.settings.colorWordRows.toString())
          .onChange(async (value) => {
            this.plugin.settings.colorWordRows = parseInt(value);
            await this.plugin.saveSettings();
          });
      });
      
    new Setting(containerEl)
      .setName('默认列数')
      .setDesc('设置颜色单词游戏的默认列数')
      .addDropdown(dropdown => {
        dropdown
          .addOption('2', '2列')
          .addOption('3', '3列')
          .addOption('4', '4列')
          .addOption('5', '5列')
          .addOption('6', '6列')
          .setValue(this.plugin.settings.colorWordCols.toString())
          .onChange(async (value) => {
            this.plugin.settings.colorWordCols = parseInt(value);
            await this.plugin.saveSettings();
          });
      });
      
    containerEl.createEl('h3', { text: '通用设置' });

    new Setting(containerEl)
      .setName('默认时间限制（秒）')
      .setDesc('设置训练的默认时间限制')
      .addText(text => text
        .setValue(this.plugin.settings.defaultTimeLimit.toString())
        .onChange(async (value) => {
          const timeLimit = parseInt(value);
          if (!isNaN(timeLimit) && timeLimit > 0) {
            this.plugin.settings.defaultTimeLimit = timeLimit;
            await this.plugin.saveSettings();
          }
        }));

    new Setting(containerEl)
      .setName('显示计时器')
      .setDesc('是否显示训练的计时器')
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.showTimer)
        .onChange(async (value) => {
          this.plugin.settings.showTimer = value;
          await this.plugin.saveSettings();
        }));
  }
} 