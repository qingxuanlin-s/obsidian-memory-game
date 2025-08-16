import 'obsidian';

declare global {
  interface HTMLElement {
    addClass(className: string): void;
    removeClass(className: string): void;
    setText(text: string): void;
    empty(): void;
    createEl<K extends keyof HTMLElementTagNameMap>(tagName: K, options?: any): HTMLElementTagNameMap[K];
  }
} 