
// const { app, BrowserWindow,ipcMain } = require('electron');
// const path = require('path');
// const { exec } = require('child_process');
// const fs = require('fs');
// const net = require('net');

// const isDev = !app.isPackaged;

//   // ✅ Path for persistent MySQL data in AppData
  
//   // const mysqlDataDir = path.join('D:', 'InventoryAppData', 'mysql-data');
  
  
//   //   const userDataPath = app.getPath('appData');
//   // const mysqlDataDir = path.join(userDataPath, 'InventoryAppData', 'mysql-data');
  
//   if (!fs.existsSync('D:/')) {
//     dialog.showErrorBox('Drive Missing', 'D: drive not found. Please insert or configure D: drive before using this software.');
//     app.quit();
//   } 

// const mysqlDataDir = path.join('D:', 'InventoryAppData', 'mysql-data');
// const mysqlBaseDir = path.join(__dirname, 'mysql');
// const mysqlBinPath = path.join(mysqlBaseDir, 'bin');
// const mysqldPath = path.join(mysqlBinPath, 'mysqld.exe');
// const backendPath = path.join(__dirname, 'server', 'server.js');


// function isPortInUse(port, callback) {
//   const tester = net
//     .createServer()
//     .once('error', (err) => {
//       if (err.code === 'EADDRINUSE') {
//         callback(true);
//       } else {
//         callback(false);
//       }
//     })
//     .once('listening', () => {
//       tester.once('close', () => callback(false)).close();
//     })
//     .listen(port);
// }

// function createWindow() {
//   const win = new BrowserWindow({
//     width: 1200,
//     height: 800,
//     frame: false, 
//     webPreferences: {
//       preload: path.join(__dirname, 'preload.js'),
//       contextIsolation: true,
//       nodeIntegration: false,
//     },
//   });

//   win.loadFile(path.join(__dirname, 'frontend', 'build', 'index.html'));

//   win.once('ready-to-show', () => {
//     win.show();         // Show only after fully loaded
//     setTimeout(() => {
//       win.focus();      // Force focus with slight delay
//     }, 200);            // 200ms delay fixes Windows focus bug
//   });

//   ipcMain.on('reload', () => {
//     if (win) win.reload();
//   });
//   ipcMain.on('minimize', () => {
//   if (win) win.minimize();
// });

// ipcMain.on('maximize', () => {
//   if (win) {
//     if (win.isMaximized()) win.unmaximize();
//     else win.maximize();
//   }
// });

// ipcMain.on('close', () => {
//   if (win) win.close();
// });
// }

// app.whenReady().then(() => {
//   const basePath = isDev ? __dirname : path.join(process.resourcesPath);
//   const mysqlBinPath = path.join(basePath, 'mysql', 'bin');
//   const mysqlExe = path.join(mysqlBinPath, 'mysqld.exe');
//   const mysqlInitCmd = `"${mysqlExe}" --initialize-insecure --datadir="${mysqlDataDir}"`;
//   const backendPath = path.join(basePath, 'server', 'server.js');

//   console.log(isDev ? 'Development Mode' : 'Production Mode');
//   console.log('Base Path:', basePath);
//   console.log('MySQL Data Dir:', mysqlDataDir);
//   console.log('backendPath Data Dir:', backendPath);

//   // ✅ Step 1: Initialize DB if not already present
//   if (!fs.existsSync(mysqlDataDir)) {
//     console.log('🔰 First install: Initializing MySQL...');
//     fs.mkdirSync(mysqlDataDir, { recursive: true });
//     exec(mysqlInitCmd, (err, stdout, stderr) => {
//       if (err) {
//         console.error('❌ MySQL init error:', stderr);
//       } else {
//         console.log('✅ MySQL initialized.');
//         startMySQLThenApp();
//       }
//     });
//   } else {
//     startMySQLThenApp();
//   }

//   // ✅ Step 2: Start MySQL server and then backend + window
//   function startMySQLThenApp() {
//     isPortInUse(3306, (inUse) => {
//       if (!inUse) {
//         const startMysqlCmd = `"${mysqlExe}" --datadir="${mysqlDataDir}" --console`;
//         exec(`start cmd.exe /K ${startMysqlCmd}`, (err) => {
//           if (err) console.error('MySQL start error:', err);
//           else console.log('✅ MySQL started.');
//           startBackendAndWindow();
//         });
//       } else {
//         console.log('MySQL already running.');
//         startBackendAndWindow();
//       }
//     });
//   }

//   function startBackendAndWindow() {
//     setTimeout(() => {
//       exec(`node "${backendPath}"`, (err, stdout, stderr) => {
//         if (err) console.error('❌ Backend error:', err.message);
//         if (stderr) console.error('⚠ Backend stderr:', stderr);
//         if (stdout) console.log('📦 Backend stdout:', stdout);
//       });
//     }, 8000);

//     createWindow();
//   }
// });

// app.on('window-all-closed', () => {
//   if (process.platform !== 'darwin') app.quit();
// });



const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn,execSync } = require('child_process');
const fs = require('fs');
const net = require('net');



if(!fs.existsSync('D:/')){
  dialog.showErrorBox('Drive Missing', 'D: drive not found. Please insert or configure D: drive before using this software.');
  app.quit();
} 

// ✅ Custom data path in D drive
const isDev = !app.isPackaged;
const mysqlDataDir = path.join('D:', 'InventoryAppData', 'mysql-data');
const mysqlBaseDir = path.join(process.resourcesPath, 'mysql'); // after packaging
const mysqlBinPath = path.join(mysqlBaseDir, 'bin');
const mysqldPath = path.join(mysqlBinPath, 'mysqld.exe');

console.log("mysqldPath",  mysqldPath);

const mysqlInitCmd = `"${mysqldPath}" --initialize-insecure  --basedir="${mysqlBaseDir}" --datadir="${mysqlDataDir}"`;

const logFile = isDev
  ? path.join(__dirname, 'startup.log')
  : path.join(process.resourcesPath, 'startup.log'); // 🔒 write-safe locatio

const logStream = fs.createWriteStream(logFile, { flags: 'a' }); // 🌟

function log(...args) {
  const line = `[${new Date().toISOString()}] ${args.join(' ')}\n`;
  console.log(...args);
  logStream.write(line); // 🌟 write to file
}

// ✅ Ensure directory exists
function ensureDataDir() {
  if (!fs.existsSync(mysqlDataDir)) {
     fs.mkdirSync(mysqlDataDir, { recursive: true });
    console.log('✅ Created MySQL data directory.');
      try {
        console.log('🛠️ Initializing MySQL...');
        execSync(mysqlInitCmd);
        console.log('✅ MySQL initialized successfully.');
      } catch (error) {
        console.error('❌ MySQL initialization failed:', error.message);
        dialog.showErrorBox('MySQL Init Error', error.message); // 🌟
      }
    } 
    else{
      console.log("already creatd ");      
    }
}

// ✅ Port check (reuse from your code)
function isPortInUse(port, callback) {
  const tester = net
    .createServer()
    .once('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        callback(true);
      } else {
        callback(false);
      }
    })
    .once('listening', () => {
      tester.once('close', () => callback(false)).close();
    })
    .listen(port);
}

// ✅ Wait until MySQL is ready to accept connections
function waitForMySQL(host = '127.0.0.1', port = 3306, retries = 30, interval = 1000) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const tryConnect = () => {
      const socket = net.createConnection(port, host);
      socket.on('connect', () => {
        socket.end();
        resolve();
      });

      socket.on('error', () => {
        if (attempts++ < retries) {
          setTimeout(tryConnect, interval);
        } else {
          const msg = '❌ MySQL server did not start in time.';
          log(msg);
          dialog.showErrorBox('MySQL Error', msg); // 🌟
          reject(new Error('MySQL server did not start in time.'));
        }
      });
    };

    tryConnect();
  });
}

// ✅ Start MySQL using spawn
function startMySQL() {
  return new Promise((resolve, reject) => {
    ensureDataDir();
    isPortInUse(3306, (inUse) => {
      if (inUse) {
        console.log('⚠️ MySQL already running on port 3306');
        resolve();
        return;
      }

      const mysqld = spawn(mysqldPath, [
        `--datadir=${mysqlDataDir}`,
        '--console',
        '--port=3306',
        `--basedir=${mysqlBaseDir}`
      ]);

      mysqld.stdout.on('data', (data) => {
          const out = data.toString();
          console.log('MySQL STDOUT:', out);
          if (out.includes('ready for connections')) {
            console.log('✅ MySQL is ready!');
          }
        });

        mysqld.stderr.on('data', (data) => {
          console.error('MySQL STDERR:', data.toString());
        });

        mysqld.on('error', (err) => {
        log('❌ Failed to start MySQL:', err.message);
        dialog.showErrorBox('MySQL Error', err.message); // 🌟
        reject(err);
      });

      // Wait for MySQL port to open
        waitForMySQL()
          .then(() => {
            console.log('✅ MySQL is ready!');
            resolve();
          })
          .catch(reject);
      });
  });
}

// ✅ Utility to check port
function waitForBackend(port = 5000, retries = 20, interval = 1000) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const check = () => {
      const socket = net.createConnection(port, '127.0.0.1');
      socket.on('connect', () => {
        socket.end();
        resolve();
      });
      socket.on('error', () => {
        if (attempts++ < retries) {
          setTimeout(check, interval);
        } else {
          reject(new Error('❌ Backend server did not respond in time.'));
        }
      });
    };

    check();
  });
}
// ✅ Start Node backend
async function startBackend() {
  return new Promise((resolve, reject) => {
        const backendPath = app.isPackaged
      ? path.join(process.resourcesPath, 'dist-server', 'server.exe') // for production
      : path.join(__dirname, 'dist-server', 'server.exe'); // for development
      const backend = spawn(backendPath);

      backend.stdout.on('data', (data) => {
        const msg = data.toString();
        console.log(`Node: ${msg}`);
      });

    backend.stderr.on('data', (data) => {
      const msg = data.toString();
      console.error(`Node Error: ${msg}`);
      if (msg.includes('ECONNREFUSED') || msg.includes('connect')) {
        dialog.showErrorBox('Database Error', '❌ Failed to connect to MySQL. Please restart app.');
      }
    });

    backend.on('error', (err) => {
      console.error('Backend failed to start:', err.message);
      reject(err);
    });

    // ✅ Wait until backend starts
    waitForBackend()
      .then(() => {
        console.log('✅ Backend is ready.');
        resolve();
      })
      .catch(reject);
  });
}


// ✅ Create window
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.loadFile(path.join(__dirname, 'frontend', 'build', 'index.html'));

   // Force focus after load
  win.webContents.on('did-finish-load', () => {
    win.focus();
  });

  // Small delay for some OS (Windows/Linux focus bug)
  setTimeout(() => {
    win.focus();
  }, 200);

  ipcMain.on('reload', () => win.reload());
  ipcMain.on('minimize', () => win.minimize());
  ipcMain.on('maximize', () => {
    win.isMaximized() ? win.unmaximize() : win.maximize();
  });
  ipcMain.on('close', () => win.close());
}

// ✅ App entry
app.whenReady().then(async () => {
  try {
    await startMySQL();
    await startBackend();
      console.log('App is ready!');
    createWindow();
  } catch (err) {
    log('❌ App startup error:', err.message);
    dialog.showErrorBox('Startup Error', err.message); // 🌟
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});


