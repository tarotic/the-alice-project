import { registerTool } from '../registry.js'
import { timerTool } from './timer/tool.js'
import { lettersTool } from './letters/tool.js'
import { shapesTool } from './shapes/tool.js'
import { complexTool } from './complex/tool.js'
import { patternPalsTool } from './pattern-pals/tool.js'
import { fractalTool } from './fractal/tool.js'
import { soundTrainTool } from './sound-train/tool.js'
import { quickLookTool } from './quick-look/tool.js'
import { addItTool } from './add-it/tool.js'
import { soundSafariTool } from './sound-safari/tool.js'
import { switchSortTool } from './switch-sort/tool.js'

registerTool(timerTool)
registerTool(lettersTool)
registerTool(shapesTool)
registerTool(complexTool)
registerTool(patternPalsTool)
registerTool(fractalTool)
// Learning games: they start hidden, and the parent turns them on in settings.
registerTool(soundTrainTool)
registerTool(quickLookTool)
registerTool(addItTool)
registerTool(soundSafariTool)
registerTool(switchSortTool)
