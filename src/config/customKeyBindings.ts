// src/config/customKeyBindings.ts

import { KeyBinding } from '@/types/actions';

export const customKeyBindings: KeyBinding[] = [
  // 自定義：Ctrl+D 快速複製當前行
  {
    key: 'd',
    ctrl: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.duplicateRow',
    preventDefault: true
  },
  
  // 自定義：Ctrl+Shift+D 快速刪除當前行
  {
    key: 'd',
    ctrl: true,
    shift: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.deleteRow',
    preventDefault: true
  },
  
  // 自定義：Alt+↑/↓ 移動行順序
  {
    key: 'ArrowUp',
    alt: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.moveRowUp',
    preventDefault: true
  },
  {
    key: 'ArrowDown',
    alt: true,
    when: (ctx) => !ctx.isEditing,
    action: 'table.moveRowDown',
    preventDefault: true
  }
];

// 在初始化時合併自定義配置
// const allBindings = [...defaultKeyBindings, ...customKeyBindings];
