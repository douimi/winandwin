import { render } from 'preact'
import { App } from './app'
import './styles/base.css'
import './styles/game.css'
import './styles/sheet.css'
import './styles/ticket.css'

const root = document.getElementById('app')!
// Drop the placeholder drawn by index.html
root.textContent = ''
render(<App />, root)
