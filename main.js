const{app,BrowserWindow}=require('electron');
app.whenReady().then(()=>new BrowserWindow({fullscreen:true,autoHideMenuBar:true}).loadFile('www/index.html'));
app.on('window-all-closed',()=>app.quit());
