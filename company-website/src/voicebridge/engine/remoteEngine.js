// Conversation engine backed by an AI model on the server (api/voicebridge.js).
// The browser never sees an API key: it posts the conversation, the server calls the model
// and returns one structured turn. Results go into the same ledger as the local engine, so
// the activity feed, lead record and summary work the same way. If the server fails, the
// turn is answered by the local engine instead, with the same ledger, and the feed says so.
import { callbackFlow, urgentCallbackFlow } from '../scenarios.js';
import { mentions, normalise } from '../parse.js';
import { phrasesFor } from '../language.js';
import { addEvent, createLedger, newTurn } from './ledger.js';
import { createLocalEngine } from './localEngine.js';

export const ENDPOINT = '/api/voicebridge';

/** True when the site has an AI model configured on the server. */
export const detectRemoteEngine = async () => {
  try {
    const response = await fetch(ENDPOINT, { headers: { Accept: 'application/json' } });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return false;
    const data = await response.json();
    return data?.configured === true;
  } catch {
    return false;
  }
};

export const createRemoteEngine = (scenario) => {
  const ledger = createLedger(scenario);
  const fallback = createLocalEngine(scenario, { ledger });
  const flows = { ...scenario.flows, ...(scenario.sharedFlows || { callback: callbackFlow, urgentCallback: urgentCallbackFlow }) };
  const history = [];
  let ended = false;

  const apply = (turn, result) => {
    if (result.topic) ledger.noteTopic(turn, result.topic);
    if (result.outOfScope) ledger.noteUnknown(turn, history.at(-1).text);

    // Deterministic safety net: urgent words escalate even if the model misses them.
    const urgentGuard = scenario.guards.find((guard) => guard.flow && mentions(normalise(history.at(-1).text), guard.keywords));
    if ((result.action === 'urgent' || urgentGuard) && ledger.state.priority !== 'Urgent') {
      const guard = urgentGuard || scenario.guards.find((item) => item.flow);
      ledger.escalate(turn, guard?.priority || 'Urgent', guard?.topic || 'Urgent concern');
    }

    const flowId = result.action === 'urgent' ? 'urgentCallback' : result.requestType;
    if (flowId && flowId !== 'none' && flows[flowId] && ledger.state.openFlow !== flows[flowId]) {
      ledger.openFlow(turn, flows[flowId]);
    }

    result.captured?.forEach(({ field, value }) => ledger.setValue(turn, field, value));

    if (result.action === 'request_completed' && ledger.state.openFlow) {
      const { values } = ledger.state;
      // A request needs a way to reach the caller before it counts as complete.
      if (values.name && values.phone) {
        const id = Object.keys(flows).find((key) => flows[key] === ledger.state.openFlow);
        ledger.completeFlow(turn, ledger.state.openFlow, id);
      }
    }
    if (result.action === 'end_call') {
      ledger.close(turn);
      turn.end = true;
      ended = true;
    }
  };

  return {
    kind: 'remote',
    async start() {
      const turn = newTurn();
      addEvent(turn, 'session', 'Call connected', `${scenario.business.name} · ${scenario.business.kind}`);
      addEvent(turn, 'knowledge', 'AI model connected through the secure server', 'Answers limited to approved business knowledge');
      return { reply: scenario.greeting, events: turn.events, end: false, lead: ledger.snapshot() };
    },

    async respond(text) {
      if (ended) return { reply: phrasesFor(scenario.language).ended, events: [], end: true, lead: ledger.snapshot() };
      history.push({ role: 'caller', text: text.slice(0, 600) });
      const turn = newTurn();
      addEvent(turn, 'received', 'Caller message received', `“${text.trim()}”`);

      try {
        const known = Object.fromEntries(Object.entries(ledger.state.values).filter(([, value]) => typeof value === 'string'));
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ scenarioId: scenario.id, language: scenario.language || 'en', messages: history.slice(-40), known }),
        });
        if (!response.ok) throw new Error(`Server replied ${response.status}`);
        const { turn: result } = await response.json();
        apply(turn, result);
        history.push({ role: 'assistant', text: result.reply });
        return { reply: result.reply, events: turn.events, end: turn.end, lead: ledger.snapshot() };
      } catch {
        // Keep the call going with the built-in engine.
        const local = await fallback.respond(text);
        history.push({ role: 'assistant', text: local.reply });
        if (local.end) ended = true;
        return {
          ...local,
          events: [...turn.events, { kind: 'unknown', title: 'AI service unavailable', detail: 'This turn was answered by the built-in engine', at: Date.now() }, ...local.events.filter((event) => event.kind !== 'received')],
        };
      }
    },

    report: () => ledger.report(),
  };
};
