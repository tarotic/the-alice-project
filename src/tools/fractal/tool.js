// Fractal Stroke as a tool. The game is a self-contained page in fractal-stroke/index.html.
// Mount puts it in a frame; unmount empties the host, so the game stops when another tab is chosen.
export const FRACTAL_SRC = './fractal-stroke/index.html'

let mountedHost = null

export const fractalTool = {
  id: 'fractal',
  label: 'Fractal',
  mount(host) {
    const frame = document.createElement('iframe')
    frame.className = 'game-frame'
    frame.setAttribute('src', FRACTAL_SRC)
    frame.setAttribute('title', 'Fractal stroke: draw a shape, see a fractal')
    host.replaceChildren(frame)
    mountedHost = host
  },
  unmount() {
    if (mountedHost) mountedHost.replaceChildren()
    mountedHost = null
  },
  getState() {
    return mountedHost === null ? null : { src: FRACTAL_SRC }
  },
}
