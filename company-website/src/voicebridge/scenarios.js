// Demonstration businesses for the VoiceBridge AI receptionist.
// Every business, address and policy here is invented for the demo. Plain data only:
// the browser engine and the optional server endpoint (api/voicebridge.js) both read it.

export const ASSISTANT_NAME = 'Amani';

const firstName = (name = '') => name.split(' ')[0];
// Lower-cases a label for use mid-sentence, keeping acronyms: "Payroll and HR" becomes "payroll and HR".
export const inSentence = (text = '') => text.replace(/(^|\s)([A-Z])(?=[a-z])/g, (match, space, first) => space + first.toLowerCase());
// Questions every receptionist answers the same way, whatever the business.
export const commonKnowledge = [
  {
    id: 'identity',
    topic: 'The assistant itself',
    keywords: ['are you a robot', 'are you human', 'are you real', 'are you ai', 'are you an ai', 'are you a person', 'who are you', 'what are you', 'is this a bot', 'am i talking to', 'are you a machine'],
    answer: (scenario) => `I'm ${ASSISTANT_NAME}, a virtual receptionist powered by AI. I can answer common questions about ${scenario.business.name} and take your details, and I'll pass you to a member of the team whenever you'd rather speak to a person.`,
  },
];

export const scenarios = [
  {
    id: 'clinic',
    label: 'Medical clinic',
    business: {
      name: 'Kijani Family Clinic',
      kind: 'Outpatient family clinic',
      location: 'Kampala, Uganda',
      team: 'the front desk',
    },
    greeting: `Good day, and thank you for calling Kijani Family Clinic. I'm ${ASSISTANT_NAME}, the clinic's virtual receptionist. I can help with opening hours, our services or an appointment request. How can I help you today?`,
    tryAsking: ['What are your opening hours on Saturday?', 'I’d like to book an appointment for tomorrow morning', 'Do you accept insurance?', 'Can you tell me my test results?'],
    capabilities: ['Answers general clinic questions', 'Takes appointment requests', 'Routes urgent concerns to staff', 'Never gives medical advice'],
    leadFields: [
      ['name', 'Patient name'],
      ['phone', 'Phone number'],
      ['email', 'Email address'],
      ['enquiryType', 'Enquiry type'],
      ['visitType', 'Visit type'],
      ['preferredDate', 'Preferred date'],
      ['preferredTime', 'Preferred time'],
    ],
    closedDays: [0],
    closedDayMessage: 'We’re closed on Sundays.',
    knowledge: [
      {
        id: 'hours',
        topic: 'Opening hours',
        keywords: ['open', 'opening', 'hours', 'close', 'closing', 'closed', 'what time', 'saturday', 'sunday', 'weekend', 'public holiday', 'holidays'],
        answer: 'We’re open Monday to Friday from 8 am to 8 pm, and on Saturdays from 9 am to 2 pm. We’re closed on Sundays and public holidays.',
        offer: 'booking',
      },
      {
        id: 'services',
        topic: 'Clinic services',
        keywords: ['services', 'offer', 'what do you do', 'treat', 'departments', 'specialist', 'specialists', 'vaccine', 'vaccines', 'vaccination', 'vaccinations', 'immunisation', 'immunization', 'antenatal', 'prenatal', 'laboratory', 'lab', 'pharmacy', 'doctors', 'paediatric', 'pediatric', 'children'],
        answer: 'We offer general consultations, child health and vaccinations, antenatal check-ups, laboratory tests and an on-site pharmacy.',
        offer: 'booking',
      },
      {
        id: 'payment',
        topic: 'Payment and insurance',
        keywords: ['insurance', 'insured', 'cover', 'pay', 'payment', 'mobile money', 'cash', 'card', 'cost', 'price', 'fee', 'fees', 'charge', 'how much'],
        answer: 'We accept cash, mobile money and cards, and we work with several insurance providers. The front desk confirms your cover and the consultation fee before your visit.',
        offer: 'booking',
      },
      {
        id: 'location',
        topic: 'Location and parking',
        keywords: ['where', 'located', 'location', 'address', 'directions', 'find you', 'parking', 'park'],
        answer: 'We’re on the ground floor of the Kijani Centre in Kampala, with free parking for patients right outside.',
      },
      {
        id: 'walkin',
        topic: 'Walk-ins and waiting times',
        keywords: ['walk in', 'walk-in', 'walkin', 'without an appointment', 'without appointment', 'queue', 'waiting time', 'wait long'],
        answer: 'Walk-in patients are welcome during opening hours, but patients with appointments are seen first. Requesting an appointment usually means a shorter wait.',
        offer: 'booking',
      },
      {
        id: 'results',
        topic: 'Test results',
        keywords: ['results', 'result', 'test result', 'lab result', 'my report', 'medical report', 'records'],
        answer: 'For your privacy, I can’t share test results over the phone. A clinician contacts you when they’re ready, or I can ask the team to call you back.',
        offer: 'callback',
      },
    ],
    guards: [
      {
        id: 'urgent',
        keywords: ['chest pain', "can't breathe", 'cannot breathe', 'cant breathe', 'difficulty breathing', 'trouble breathing', 'short of breath', 'shortness of breath', 'not breathing', 'unconscious', 'fainted', 'collapsed', 'seizure', 'convulsion', 'convulsions', 'stroke', 'heart attack', 'bleeding', 'severe pain', 'emergency', 'accident', 'overdose', 'poisoned', 'poisoning', 'suicide', 'suicidal', 'kill myself', 'harm myself', 'choking', 'very high fever'],
        topic: 'Urgent medical concern',
        reply: 'I’m sorry you’re going through this. I can’t assess symptoms, so please don’t wait on this call. If it’s an emergency, call your local emergency number or go to the nearest emergency department now. I’m flagging this as urgent for our clinical staff.',
        flow: 'urgentCallback',
        priority: 'Urgent',
      },
      {
        id: 'advice',
        keywords: ['diagnose', 'diagnosis', 'what should i take', 'what can i take', 'what medicine', 'which medicine', 'what medication', 'is it serious', 'should i be worried', 'is this normal', 'prescribe', 'prescription', 'dosage', 'how many tablets', 'what does it mean'],
        topic: 'Request for medical advice',
        reply: 'I’m not able to give medical advice or a diagnosis, but one of our clinicians can. I can request an appointment for you, or ask a nurse to call you back.',
        offer: 'booking',
      },
    ],
    flows: {
      booking: {
        label: 'appointment request',
        enquiryType: 'Appointment request',
        triggers: ['appointment', 'book', 'booking', 'schedule', 'see a doctor', 'see the doctor', 'see a nurse', 'come in', 'visit', 'check up', 'check-up', 'checkup', 'consultation'],
        slots: [
          {
            key: 'visitType',
            type: 'choiceOrText',
            ask: 'Of course. What kind of visit is it? For example, a general consultation, a child’s vaccination, an antenatal check-up or a lab test.',
            options: [
              { label: 'Child vaccination or health check', keywords: ['vaccine', 'vaccines', 'vaccination', 'vaccinations', 'immunisation', 'immunization', 'jab', 'jabs', 'baby', 'child', 'my son', 'my daughter', 'kids'] },
              { label: 'Antenatal check-up', keywords: ['antenatal', 'prenatal', 'pregnant', 'pregnancy', 'expecting'] },
              { label: 'Laboratory test', keywords: ['lab', 'laboratory', 'blood test', 'test', 'tests'] },
              { label: 'Follow-up visit', keywords: ['follow up', 'follow-up', 'review'] },
              { label: 'General consultation', keywords: ['general', 'consultation', 'consult', 'check up', 'check-up', 'checkup', 'doctor', 'unwell', 'not feeling well', 'sick', 'fever', 'cough', 'headache', 'flu', 'cold'] },
            ],
          },
          { key: 'preferredDate', type: 'date', ask: 'Which day would suit you best?' },
          { key: 'preferredTime', type: 'time', optional: true, ask: 'Do you prefer the morning, the afternoon or a particular time?' },
          { key: 'name', type: 'name', ask: 'May I have the patient’s full name?' },
          { key: 'phone', type: 'phone', ask: 'And the best phone number to reach you on?' },
          { key: 'email', type: 'email', optional: true, ask: 'Would you like a confirmation by email? If so, what’s your email address? Or just say skip.' },
        ],
        confirm: (v) => `Let me check I have that right: a ${inSentence(v.visitType)} for ${v.name}, on ${v.preferredDate}${v.preferredTime && v.preferredTime !== 'Not provided' ? `, ${inSentence(v.preferredTime)}` : ''}, and we’ll call you on ${v.phone}. Is that correct?`,
        done: (v) => `Thank you, ${firstName(v.name)}. I’ve passed your appointment request to the front desk. They’ll call you to confirm a time, so it isn’t booked until you hear from them.`,
        actions: ['Appointment request prepared for the front desk'],
        followUp: 'Front desk to confirm the appointment by phone',
        nextStep: 'Front desk calls the patient to confirm an appointment slot.',
      },
    },
  },

  {
    id: 'hotel',
    label: 'Hotel',
    business: {
      name: 'Lakeshore Bay Hotel',
      kind: 'Lakeside hotel',
      location: 'Entebbe, Uganda',
      team: 'our reservations team',
    },
    greeting: `Hello, and thank you for calling Lakeshore Bay Hotel. I'm ${ASSISTANT_NAME}, the hotel's virtual receptionist. I can tell you about our rooms and services, or take a reservation enquiry. How can I help?`,
    tryAsking: ['What kind of rooms do you have?', 'I need a room from Friday to Sunday for two people', 'Do you offer airport transfers?', 'What time is check-out?'],
    capabilities: ['Explains rooms and services', 'Takes reservation enquiries', 'Captures stay dates and preferences', 'Hands over to reservations staff'],
    leadFields: [
      ['name', 'Guest name'],
      ['phone', 'Phone number'],
      ['email', 'Email address'],
      ['enquiryType', 'Enquiry type'],
      ['checkIn', 'Check-in'],
      ['checkOut', 'Check-out'],
      ['guests', 'Guests'],
      ['roomType', 'Room type'],
    ],
    knowledge: [
      {
        id: 'rooms',
        topic: 'Rooms and accommodation',
        keywords: ['rooms', 'room types', 'kind of rooms', 'type of room', 'types of room', 'accommodation', 'suite', 'suites', 'beds', 'lake view', 'deluxe', 'standard', 'family room'],
        answer: 'We have three room types: Standard rooms with a garden view, Deluxe rooms facing the lake, and Family suites that sleep up to four. Every room has Wi-Fi, air conditioning and breakfast included.',
        offer: 'reservation',
      },
      {
        id: 'rates',
        topic: 'Rates and pricing',
        keywords: ['price', 'prices', 'rate', 'rates', 'cost', 'how much', 'per night', 'discount', 'deal', 'deals', 'cheap', 'expensive'],
        answer: 'Rates depend on your dates and the room type, so our reservations team confirms the exact price with a quote, usually within a few hours.',
        offer: 'reservation',
      },
      {
        id: 'times',
        topic: 'Check-in and check-out times',
        keywords: ['check in time', 'check-in time', 'check out time', 'check-out time', 'what time is check', 'checkout', 'check-out', 'check out', 'late checkout', 'late check-out', 'early check in', 'early check-in', 'arrival time'],
        answer: 'Check-in is from 2 pm and check-out is by 11 am. Early check-in and late check-out are possible on request, depending on availability.',
      },
      {
        id: 'airport',
        topic: 'Airport transfers',
        keywords: ['airport', 'transfer', 'transfers', 'pick up', 'pickup', 'shuttle', 'taxi', 'transport'],
        answer: 'We’re about 15 minutes from Entebbe International Airport, and we can arrange an airport transfer for you. Just mention it when you book.',
        offer: 'reservation',
      },
      {
        id: 'dining',
        topic: 'Dining',
        keywords: ['restaurant', 'food', 'breakfast', 'dinner', 'lunch', 'eat', 'menu', 'bar', 'halal', 'vegetarian', 'vegan'],
        answer: 'Breakfast is included with every room. Our lakeside restaurant serves lunch and dinner daily, with vegetarian and halal options.',
      },
      {
        id: 'facilities',
        topic: 'Facilities and services',
        keywords: ['pool', 'swimming', 'gym', 'fitness', 'spa', 'wifi', 'wi-fi', 'internet', 'parking', 'laundry', 'facilities', 'amenities', 'services', 'conference', 'meeting room', 'events', 'wedding'],
        answer: 'Guests can use the outdoor pool, the fitness room, free Wi-Fi and secure parking. There’s also a laundry service, and a conference room for up to 40 people.',
      },
      {
        id: 'policies',
        topic: 'Hotel policies',
        keywords: ['pet', 'pets', 'dog', 'dogs', 'cancel', 'cancellation', 'refund', 'children', 'kids', 'child', 'smoking', 'smoke', 'deposit'],
        answer: 'Children are very welcome, and under-sixes stay free in their parents’ room. Pets aren’t allowed and all rooms are non-smoking. Cancellation and deposit terms depend on the rate and are confirmed with your booking.',
      },
      {
        id: 'location',
        topic: 'Location',
        keywords: ['where', 'located', 'location', 'address', 'directions', 'find you'],
        answer: 'We’re on the lakeshore in Entebbe, about 15 minutes from the airport and 45 minutes from central Kampala, depending on traffic.',
      },
    ],
    guards: [],
    flows: {
      reservation: {
        label: 'reservation enquiry',
        enquiryType: 'Reservation enquiry',
        triggers: ['book', 'booking', 'reserve', 'reservation', 'need a room', 'want a room', 'room for', 'availability', 'available', 'vacancy', 'stay with you', 'like to stay', 'want to stay', 'check in on', 'checking in'],
        slots: [
          { key: 'checkIn', type: 'date', ask: 'Lovely. What date would you like to check in?' },
          { key: 'checkOut', type: 'checkOut', ask: 'And when will you be checking out? You can also tell me how many nights.' },
          { key: 'guests', type: 'guests', ask: 'How many guests will be staying?' },
          {
            key: 'roomType',
            type: 'choice',
            ask: 'Which room would you prefer: a Standard room, a Deluxe lake-view room or a Family suite?',
            options: [
              { label: 'Family suite', keywords: ['family', 'suite', 'family suite'] },
              { label: 'Deluxe lake-view room', keywords: ['deluxe', 'lake', 'lake view', 'lake-view', 'view'] },
              { label: 'Standard room', keywords: ['standard', 'garden', 'normal', 'basic', 'regular', 'cheapest'] },
              { label: 'No preference', keywords: ['any', 'no preference', "don't mind", 'not sure', 'whichever', 'recommend'] },
            ],
          },
          { key: 'name', type: 'name', ask: 'May I have the name for the reservation?' },
          { key: 'phone', type: 'phone', ask: 'And a phone number we can reach you on?' },
          { key: 'email', type: 'email', optional: true, ask: 'What email address should we send the quote to? Or say skip and we’ll call you instead.' },
        ],
        confirm: (v) => `Let me confirm: a ${v.roomType === 'No preference' ? 'room' : inSentence(v.roomType)} for ${v.guests}, checking in ${v.checkIn} and checking out ${v.checkOut}, under the name ${v.name}, phone ${v.phone}. Is that right?`,
        done: (v) => `Thank you, ${firstName(v.name)}. I’ve sent your reservation enquiry to our reservations team. They’ll come back to you with availability and a quote, so the room isn’t reserved yet.`,
        actions: ['Reservation enquiry prepared with stay dates and preferences'],
        followUp: 'Reservations team to confirm availability and send a quote',
        nextStep: 'Reservations team checks availability and sends the guest a quote.',
      },
    },
  },

  {
    id: 'business',
    label: 'Business services',
    business: {
      name: 'Northgate Business Services',
      kind: 'Accounting and business support firm',
      location: 'Nairobi, Kenya',
      team: 'our client team',
    },
    greeting: `Hello, thank you for calling Northgate Business Services. I'm ${ASSISTANT_NAME}, the virtual receptionist. I can explain our services, answer common questions or arrange a free consultation. What can I do for you?`,
    tryAsking: ['What services do you offer?', 'How much do you charge for bookkeeping?', 'Can you help me register a company?', 'I’d like to book a consultation next Tuesday'],
    capabilities: ['Explains services', 'Answers common enquiries', 'Captures qualified leads', 'Arranges consultation requests'],
    leadFields: [
      ['name', 'Customer name'],
      ['phone', 'Phone number'],
      ['email', 'Email address'],
      ['enquiryType', 'Enquiry type'],
      ['service', 'Service of interest'],
      ['company', 'Business name'],
      ['preferredDate', 'Preferred date'],
      ['preferredTime', 'Preferred time'],
    ],
    closedDays: [0, 6],
    closedDayMessage: 'Consultations run Monday to Friday.',
    knowledge: [
      {
        id: 'services',
        topic: 'Services',
        keywords: ['services', 'offer', 'what do you do', 'help with', 'provide', 'what can you'],
        answer: 'We help small and growing businesses with bookkeeping and tax filing, company registration, payroll and HR support, and business advisory.',
        offer: 'consultation',
      },
      {
        id: 'tax',
        topic: 'Tax and bookkeeping',
        keywords: ['tax', 'taxes', 'vat', 'returns', 'filing', 'etims', 'paye', 'bookkeeping', 'accounts', 'accounting', 'books'],
        answer: 'Our team keeps your books up to date and prepares and files your monthly and annual returns, including VAT and PAYE. A consultant can review exactly what your business needs.',
        offer: 'consultation',
      },
      {
        id: 'registration',
        topic: 'Company registration',
        keywords: ['register', 'registration', 'incorporate', 'incorporation', 'business name', 'start a business', 'limited company', 'new company', 'set up a company'],
        answer: 'We handle business name and limited company registration from start to finish. We send you a checklist of the documents needed, and timing depends on the registry.',
        offer: 'consultation',
      },
      {
        id: 'payroll',
        topic: 'Payroll and HR',
        keywords: ['payroll', 'salary', 'salaries', 'payslips', 'hr', 'human resources', 'employees', 'contracts', 'staff records'],
        answer: 'We run monthly payroll, payslips and statutory deductions, and support HR tasks such as employment contracts and staff records.',
        offer: 'consultation',
      },
      {
        id: 'pricing',
        topic: 'Pricing',
        keywords: ['price', 'prices', 'pricing', 'cost', 'how much', 'fee', 'fees', 'charge', 'rates', 'package', 'packages', 'affordable'],
        answer: 'Pricing depends on the size of your business and the services you need, so we quote after a free 30-minute consultation.',
        offer: 'consultation',
      },
      {
        id: 'hours',
        topic: 'Office hours',
        keywords: ['open', 'opening', 'hours', 'close', 'closing', 'when are you', 'working hours', 'saturday', 'weekend'],
        answer: 'Our office is open Monday to Friday, from 8:30 am to 5:30 pm. Consultations can be in person or online.',
      },
      {
        id: 'location',
        topic: 'Location',
        keywords: ['where', 'located', 'location', 'address', 'office', 'directions', 'visit you', 'online'],
        answer: 'Our office is in Westlands, Nairobi, and we work with clients across Kenya online.',
      },
    ],
    guards: [],
    flows: {
      consultation: {
        label: 'consultation request',
        enquiryType: 'Consultation request',
        triggers: ['consultation', 'consult', 'meeting', 'meet with', 'appointment', 'book', 'booking', 'schedule', 'speak to a consultant', 'talk to a consultant', 'quote', 'quotation', 'get started', 'sign up', 'interested in'],
        slots: [
          {
            key: 'service',
            type: 'choice',
            ask: 'Happy to arrange that. Which service are you interested in: bookkeeping and tax, company registration, payroll and HR, or business advisory?',
            options: [
              { label: 'Bookkeeping and tax', keywords: ['bookkeeping', 'tax', 'taxes', 'accounts', 'accounting', 'vat', 'returns', 'books', 'etims'] },
              { label: 'Company registration', keywords: ['registration', 'register', 'company', 'incorporate', 'business name', 'start'] },
              { label: 'Payroll and HR', keywords: ['payroll', 'hr', 'salary', 'salaries', 'staff', 'employees', 'human resources'] },
              { label: 'Business advisory', keywords: ['advisory', 'advice', 'strategy', 'growth', 'planning', 'business plan', 'funding'] },
              { label: 'Not sure yet', keywords: ['not sure', "don't know", 'unsure', 'everything', 'all of them', 'several'] },
            ],
          },
          { key: 'company', type: 'text', optional: true, ask: 'What’s the name of your business? If you haven’t registered one yet, just say not yet.', skipWords: ['not yet', 'no business', "haven't", 'none yet', 'not registered'] },
          { key: 'preferredDate', type: 'date', ask: 'Which day would suit you for the consultation?' },
          { key: 'preferredTime', type: 'time', optional: true, ask: 'Morning or afternoon?' },
          { key: 'name', type: 'name', ask: 'Can I take your full name?' },
          { key: 'phone', type: 'phone', ask: 'And the best phone number for you?' },
          { key: 'email', type: 'email', optional: true, ask: 'What email should we send the meeting details to? Or say skip.' },
        ],
        confirm: (v) => `So that’s a free consultation about ${inSentence(v.service)}${v.company && v.company !== 'Not provided' ? ` for ${v.company}` : ''}, on ${v.preferredDate}${v.preferredTime && v.preferredTime !== 'Not provided' ? `, ${inSentence(v.preferredTime)}` : ''}, for ${v.name}, phone ${v.phone}. Shall I send that through?`,
        done: (v) => `Thank you, ${firstName(v.name)}. I’ve passed your consultation request to our client team. A consultant will call you to confirm the time.`,
        actions: ['Consultation request prepared for the client team', 'Lead qualified by service of interest'],
        followUp: 'Client team to confirm the consultation time',
        nextStep: 'A consultant calls to confirm the consultation and prepare for it.',
      },
    },
  },
];

// Used by every business when a caller wants a person, or asks something outside the knowledge base.
export const callbackFlow = {
  label: 'callback request',
  enquiryType: 'Callback request',
  slots: [
    { key: 'name', type: 'name', ask: 'Of course. May I have your name?' },
    { key: 'phone', type: 'phone', ask: 'And the number we should call you on?' },
    { key: 'topic', type: 'text', ask: 'Briefly, what would you like the team to call you about?' },
  ],
  confirm: (v, scenario) => `So ${scenario.business.team} will call ${v.name} on ${v.phone} about ${v.topic.charAt(0).toLowerCase()}${v.topic.slice(1).replace(/[.!]+$/, '')}. Is that right?`,
  done: (v, scenario) => `Thank you, ${firstName(v.name)}. I’ve asked ${scenario.business.team} to call you back.`,
  actions: ['Callback request routed to staff'],
  followUp: 'Staff to call the customer back',
  nextStep: 'A member of staff returns the call.',
  handover: true,
};

// The clinic's urgent route: name and number only, so staff can call straight back.
export const urgentCallbackFlow = {
  ...callbackFlow,
  label: 'urgent callback',
  enquiryType: 'Urgent medical concern',
  slots: [
    { key: 'name', type: 'name', ask: 'Can I take your name, so a nurse can call you straight back?' },
    { key: 'phone', type: 'phone', ask: 'And your phone number?' },
  ],
  confirm: (v) => `A nurse will call ${v.name} on ${v.phone} as a priority. Is that number correct?`,
  done: () => 'Thank you. I’ve marked this as urgent for our clinical team. If things get worse while you wait, please call emergency services straight away.',
  actions: ['Urgent concern escalated to clinical staff'],
  followUp: 'Urgent: nurse to call back immediately',
  nextStep: 'A nurse calls the patient back as a priority.',
};

export const findScenario = (id) => scenarios.find((scenario) => scenario.id === id) || scenarios[0];
