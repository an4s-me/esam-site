'use strict';
/* جسر صغير بين صفحة المختبر والبرنامج: معلومات النسخة، اسم المدرّس، حفظ PDF. لا يكشف أي شيء آخر من Node. */
const { contextBridge, ipcRenderer } = require('electron');
const info = ipcRenderer.sendSync('lab:info');
if (info) {
  contextBridge.exposeInMainWorld('labApp', {
    info,
    setTeacher: (name) => ipcRenderer.invoke('lab:teacher', String(name || '')),
    savePdf: (name) => ipcRenderer.invoke('lab:pdf', String(name || '')),
  });
}
