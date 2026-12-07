// One interface for every conversation engine:
//   start()        -> first turn (the greeting)
//   respond(text)  -> next turn: { reply, events, end, lead }
//   report()       -> post-call summary
// The UI never knows which engine it is talking to. To add a provider (for example a hosted
// voice platform), write another engine with this interface and select it here.
import { createLocalEngine } from './localEngine.js';
import { createRemoteEngine, detectRemoteEngine } from './remoteEngine.js';

export const ENGINE_LABELS = {
  local: 'Built-in engine',
  remote: 'AI model (server)',
};

export { detectRemoteEngine };

export const createEngine = (scenario, kind = 'local') => (kind === 'remote' ? createRemoteEngine(scenario) : createLocalEngine(scenario));
