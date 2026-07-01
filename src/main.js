import { SceneManager } from './SceneManager.js'

const app = document.getElementById('app')
app.style.width = '100vw'
app.style.height = '100vh'
app.style.overflow = 'hidden'
app.style.margin = '0'
app.style.padding = '0'

const manager = new SceneManager(app)
manager.start()

window.__sceneManager = manager
