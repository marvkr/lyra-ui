// Electron main process: one window that loads the React renderer.
const { app, BrowserWindow } = require("electron")
const path = require("node:path")

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    backgroundColor: "#0c0d0e",
    title: "Lyra",
    titleBarStyle: "hiddenInset",
    trafficLightPosition: { x: 18, y: 28 },
    webPreferences: { contextIsolation: true, sandbox: true },
  })
  const devUrl = process.env.VITE_DEV_SERVER_URL
  if (devUrl) win.loadURL(devUrl)
  else win.loadFile(path.join(__dirname, "..", "dist", "index.html"))
  if (process.env.LYRA_CAPTURE) {
    win.webContents.once("did-finish-load", async () => {
      await new Promise((r) => setTimeout(r, 1500))
      const image = await win.webContents.capturePage()
      require("node:fs").writeFileSync(process.env.LYRA_CAPTURE, image.toPNG())
      app.quit()
    })
  }
}

app.whenReady().then(createWindow)
app.on("window-all-closed", () => app.quit())
