'use strict';
// 安全的预加载桥：仅暴露必要的只读/受控接口给渲染层
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isDesktop: true,
  getAppInfo: () => ipcRenderer.invoke('get-app-info'),
  checkUpdate: (silentWhenLatest) => ipcRenderer.invoke('check-update', !!silentWhenLatest),
  getResInfo: () => ipcRenderer.invoke('get-res-info'),
  checkResUpdate: (silentWhenLatest) => ipcRenderer.invoke('check-res-update', !!silentWhenLatest),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  downloadUrl: (kind) => ipcRenderer.invoke('get-download-url', kind),
  exportLog: (fname, text) => ipcRenderer.invoke('export-log', fname, text),
  // 更新下载进度：主进程推送 start / progress / end
  onUpdateProgress: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('update-progress', (_e, data) => cb(data));
  },
  // 更新操作日志：主进程 checkUpdate/checkResUpdate 各节点推送，渲染层写入 logAdd
  onLog: (cb) => {
    if (typeof cb !== 'function') return;
    ipcRenderer.on('log-add', (_e, data) => cb(data));
  }
});
