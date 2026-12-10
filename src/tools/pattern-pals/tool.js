// Pattern Pals ("what comes next?") as a tool. The game is a self-contained page in
// pattern-pals/index.html (built in game-lab, copied here). Mount puts it in a frame;
// unmount empties the host, so the game stops when another tab is chosen.
export const PATTERN_PALS_SRC = './pattern-pals/index.html'

let mountedHost = null

export const patternPalsTool = {
  id: 'pattern-pals',
  label: 'Patterns',
  mount(host) {
    const frame = document.createElement('iframe')
    frame.className = 'game-frame'
    frame.setAttribute('src', PATTERN_PALS_SRC)
    frame.setAttribute('title', 'Patterns: what comes next?')
    host.replaceChildren(frame)
    mountedHost = host
  },
  unmount() {
    if (mountedHost) mountedHost.replaceChildren()
    mountedHost = null
  },
  getState() {
    return mountedHost === null ? null : { src: PATTERN_PALS_SRC }
  },
}
