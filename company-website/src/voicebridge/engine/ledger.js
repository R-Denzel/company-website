// The record of one conversation: what was captured, what was done, what is still open.
// Both conversation engines write to it, so the activity feed, lead record and call
// summary look the same whichever engine produced the replies.

const OTHER_LABELS = { topic: 'Reason for callback' };

const listOf = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** Starts a reply. `events` feed the "behind the conversation" panel. */
export const newTurn = () => ({ say: [], events: [], end: false });

export const addEvent = (turn, kind, title, detail) => {
  turn.events.push({ kind, title, detail, at: Date.now() });
};

export const createLedger = (scenario) => {
  const labels = Object.fromEntries(scenario.leadFields);
  const state = {
    values: {},
    enquiryType: null,
    topics: [],
    unknown: [],
    actions: [],
    followUps: [],
    nextSteps: [],
    completedFlows: [],
    completed: [],
    openFlow: null,
    record: null,
    priority: 'Normal',
  };

  const labelFor = (key) => labels[key] || OTHER_LABELS[key] || key;

  const setValue = (turn, key, value) => {
    if (value === undefined || value === null || value === '') return;
    const isNew = state.values[key] !== value;
    state.values[key] = value;
    if (isNew && value !== 'Not provided') addEvent(turn, 'capture', `${labelFor(key)} captured`, value);
  };

  const clearValue = (key) => {
    delete state.values[key];
  };

  const noteTopic = (turn, topic) => {
    if (!state.topics.includes(topic)) state.topics.push(topic);
    addEvent(turn, 'intent', 'Intent identified', topic);
    addEvent(turn, 'knowledge', 'Answer retrieved from the knowledge base', topic);
  };

  const noteUnknown = (turn, text) => {
    state.unknown.push(text);
    addEvent(turn, 'unknown', 'Outside the knowledge base', 'No approved answer, so the assistant did not guess');
  };

  const setEnquiry = (type) => {
    // The first completed request, or an urgent concern, stays the headline of the record.
    if (state.priority === 'Urgent' && state.enquiryType) return;
    if (state.completed.length) return;
    state.enquiryType = type;
  };

  const escalate = (turn, priority, type) => {
    state.priority = priority;
    state.enquiryType = type;
    addEvent(turn, 'guard', 'Urgent concern detected', 'Escalated to staff; no medical advice given');
  };

  const openFlow = (turn, flow) => {
    state.openFlow = flow;
    setEnquiry(flow.enquiryType);
    addEvent(turn, 'flow', 'Intent identified', `${flow.enquiryType} started`);
  };

  const completeFlow = (turn, flow, id) => {
    const isNewRecord = !state.record;
    if (isNewRecord) state.record = { id: `VB-${Math.floor(1000 + Math.random() * 9000)}`, createdAt: new Date() };
    setEnquiry(flow.enquiryType);
    flow.actions.forEach((action) => {
      state.actions.push(action);
      addEvent(turn, 'action', action);
    });
    addEvent(turn, 'record', isNewRecord ? 'Lead record created' : 'Lead record updated', `${state.record.id} · demo record, not sent anywhere`);
    if (flow.handover || state.priority === 'Urgent') addEvent(turn, 'handover', 'Human follow-up required', flow.followUp);
    state.followUps.push(flow.followUp);
    state.nextSteps.push(flow.nextStep);
    const dateSlot = flow.slots.find((slot) => slot.type === 'date');
    state.completedFlows.push(id);
    state.completed.push({ type: flow.enquiryType, when: dateSlot ? state.values[dateSlot.key] : null });
    state.openFlow = null;
  };

  const close = (turn) => {
    addEvent(turn, 'closed', 'Conversation closed', 'Caller said goodbye');
  };

  const summaryText = () => {
    const parts = [];
    if (state.priority === 'Urgent') parts.push('Caller described a possibly urgent medical concern and was directed to emergency services and a nurse callback.');
    if (state.topics.length) parts.push(`Asked about ${listOf(state.topics.map((topic) => topic.toLowerCase()))}.`);
    state.completed.forEach(({ type, when }) => {
      if (type === 'Urgent medical concern') return;
      parts.push(`${type}${when ? ` for ${when}` : ''} captured and passed to staff.`);
    });
    if (state.openFlow) parts.push(`Started ${/^[aeiou]/i.test(state.openFlow.label) ? 'an' : 'a'} ${state.openFlow.label} that was not finished.`);
    if (state.unknown.length) parts.push(`${state.unknown.length === 1 ? 'One question was' : `${state.unknown.length} questions were`} outside the knowledge base.`);
    return parts.join(' ') || 'Conversation in progress.';
  };

  const followUpStatus = () => {
    if (state.followUps.length) return state.followUps.at(-1);
    if (state.openFlow) return 'Incomplete: details still being collected';
    if (state.unknown.length) return 'Staff to review unanswered question';
    return 'None required';
  };

  const snapshot = () => ({
    recordId: state.record?.id || null,
    recordStatus: state.record ? 'Created' : 'Draft',
    priority: state.priority,
    fields: scenario.leadFields.map(([key, label]) => ({
      key,
      label,
      value: key === 'enquiryType' ? state.enquiryType || (state.topics.length ? 'General enquiry' : null) : state.values[key],
    })),
    summary: summaryText(),
    followUp: followUpStatus(),
  });

  /** The post-call summary. */
  const report = () => {
    const collected = Object.entries(state.values)
      .filter(([, value]) => value && value !== 'Not provided')
      .map(([key, value]) => [labelFor(key), value]);
    const completed = [...state.actions];
    if (state.topics.length) completed.unshift(`Answered ${state.topics.length} ${state.topics.length === 1 ? 'question' : 'questions'} from the knowledge base`);
    if (state.record) completed.push(`Lead record ${state.record.id} created (demo only)`);

    const outstanding = [...state.followUps];
    if (state.openFlow) {
      const missing = state.openFlow.slots.filter((slot) => state.values[slot.key] === undefined && !slot.optional).map((slot) => labelFor(slot.key).toLowerCase());
      outstanding.push(`${state.openFlow.enquiryType} not completed${missing.length ? `: missing ${listOf(missing)}` : ''}`);
    }
    state.unknown.forEach((question) => outstanding.push(`Reply to the caller’s question: “${question}”`));

    let nextStep = state.nextSteps.at(-1);
    if (state.priority === 'Urgent') nextStep = 'A nurse calls the patient back as a priority.';
    else if (!nextStep && state.openFlow) {
      nextStep = state.values.phone
        ? `Call the customer back to finish the ${state.openFlow.label}.`
        : `No contact details were captured, so the ${state.openFlow.label} cannot be followed up.`;
    } else if (!nextStep && state.unknown.length) {
      nextStep = state.values.phone ? 'A member of staff calls back with an answer.' : 'Add the unanswered question to the knowledge base.';
    }

    return {
      reason: state.enquiryType || state.topics[0] || 'General enquiry',
      priority: state.priority,
      collected,
      completed,
      outstanding,
      nextStep: nextStep || 'No follow-up needed: the assistant resolved the enquiry.',
      recordId: state.record?.id || null,
      summary: summaryText(),
    };
  };

  return { state, labelFor, setValue, clearValue, noteTopic, noteUnknown, setEnquiry, escalate, openFlow, completeFlow, close, snapshot, report };
};
