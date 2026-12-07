// Research-based industry case studies. None of these is a client engagement.
// Rules for this file:
//   - `insights` and `chart` hold published research only, each tied to a source key.
//   - `approach`, `solution` and `impact` are FutureTech Africa's proposal. Impact is
//     described, never quantified, unless a cited source measured it.
//   - Never add a client name, quote or result here. Real client work belongs in
//     caseStudies.js, under its own publishing rules.
// Source keys refer to researchSources.js.

export const caseStudyLabel = 'Industry scenario';

export const industryCaseStudies = [
  {
    id: 'education-school-operations',
    title: 'One reliable record for every learner',
    industry: 'Education',
    services: ['digital-transformation', 'data-analytics', 'cybersecurity'],
    region: 'Kenya and Uganda',
    organisation: 'A private or faith-based school group with several campuses',
    summary: 'How a school group could move admissions, academic records, examinations and fees onto one trusted system, while protecting the children whose data it holds.',
    keyFigure: { value: '15M', label: 'new teachers sub-Saharan Africa needs by 2030', source: 'unescoTeachers' },
    overview: {
      industry: 'Primary and secondary education',
      context: 'School groups in East Africa now report learner data to national systems, collect fees through mobile money and run continuous assessment alongside national examinations. Many still do this with spreadsheets, paper registers and separate tools that do not talk to each other.',
    },
    challenge: [
      'In a typical multi-campus school, a learner’s details are typed into the admissions file, the class register, the fees ledger, the examinations spreadsheet and the national reporting portal. Each copy drifts. When a parent pays by mobile money, someone matches the payment by hand. When the ministry asks for enrolment numbers, the school reconciles five lists before it can answer.',
      'Teachers carry the cost. In a region already short of teachers, hours spent re-entering marks and compiling reports are hours taken from teaching. And because the records are about children, every copy held on a laptop or shared in a messaging group is a privacy risk the school is legally responsible for.',
    ],
    insights: [
      {
        figure: '15 million',
        text: 'Sub-Saharan Africa needs an estimated 15 million new teachers by 2030, the largest gap of any region, out of 44 million needed worldwide.',
        source: 'unescoTeachers',
      },
      {
        figure: '800,000',
        text: 'President Ruto said in 2026 that a government audit had found about 800,000 non-existent pupils in primary school registers and nearly 200 schools that existed only on paper.',
        source: 'kemisAudit',
      },
      {
        figure: 'KES 4.55M',
        text: 'Kenya’s Data Protection Commissioner fined a school KES 4.55 million in 2023 for posting pictures of minors without parental consent, its first and highest penalty against an educational institution.',
        source: 'odpcPenalties',
      },
      {
        figure: 'Evidence first',
        text: 'UNESCO’s 2023 review of technology in education found the evidence on its impact mixed, and research on specific applications too thin to prove that a given technology improves a given kind of learning.',
        source: 'gem2023',
      },
    ],
    chart: {
      title: 'Where the teacher gap sits',
      kind: 'share',
      unit: 'million teachers needed by 2030',
      items: [
        { label: 'Sub-Saharan Africa', value: 15 },
        { label: 'Rest of the world', value: 29 },
      ],
      source: 'unescoTeachers',
      note: 'Of the 44 million teachers needed globally, about one in three is needed in sub-Saharan Africa.',
    },
    approach: [
      { title: 'Map the learner journey', text: 'Follow one learner from enquiry to report card, and record every place their data is typed, copied or sent.' },
      { title: 'Agree one source of truth', text: 'Decide which record owns each fact (identity, class, fees, marks), and who may change it.' },
      { title: 'Check the obligations', text: 'List what national systems, examination bodies and data protection law require, so the design meets them from the start.' },
      { title: 'Pilot on one campus', text: 'Run one term on a single campus, measure staff time and data errors against the old way, then decide whether to roll out.' },
    ],
    solution: {
      intro: 'A single school management platform, built or configured around the school’s own processes rather than the other way round.',
      components: [
        { name: 'Learner record', text: 'One profile per learner, holding the national identifier, guardians and consents, reused by every module.' },
        { name: 'Fees and mobile money', text: 'Invoices with payment references that mobile money collections match automatically, and a live balance for each family.' },
        { name: 'Assessment and examinations', text: 'Teachers enter marks once; report cards, analysis and exports for examination bodies are generated from them.' },
        { name: 'Parent communication', text: 'Messages, notices and fee statements sent by SMS or app, with consent recorded.' },
        { name: 'Privacy by design', text: 'Role-based access, audit logs, consent capture for photos and data sharing, and encrypted backups.' },
      ],
      phases: [
        { name: 'Discover', text: 'Process mapping, data audit and requirements.' },
        { name: 'Pilot', text: 'One campus, one term, with data migration and staff training.' },
        { name: 'Roll out', text: 'Remaining campuses, integrations and reporting.' },
        { name: 'Improve', text: 'Termly review of usage, data quality and feedback.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Less repeated data entry for teachers and bursars, and enrolment and fee figures that can be produced on request.' },
      { area: 'Financial', text: 'Faster fee reconciliation and clearer visibility of arrears by family and campus.' },
      { area: 'Strategic', text: 'Cleaner returns to national systems, and a defensible position on child data protection.' },
    ],
    takeaways: [
      'Fix the learner record first. Every other module depends on it.',
      'Choose technology for a proven administrative need, not because it is new.',
      'Treat consent for children’s images and data as a process, not a form.',
    ],
    sources: ['unescoTeachers', 'kemisAudit', 'odpcPenalties', 'gem2023'],
  },
  {
    id: 'ai-customer-experience',
    title: 'An AI receptionist that knows when to hand over',
    industry: 'Customer service',
    services: ['ai-automation', 'digital-transformation', 'cybersecurity'],
    region: 'East Africa',
    organisation: 'A clinic, hotel, school or service business that answers the same questions every day',
    photo: 'shopPhone',
    summary: 'How a service business could use an AI assistant on WhatsApp, web and phone to answer routine questions and take bookings, while people handle what matters.',
    keyFigure: { value: '80%', label: 'of common service issues Gartner expects AI agents to resolve by 2029 (forecast)', source: 'gartnerService' },
    overview: {
      industry: 'Customer-facing services',
      context: 'Customers in East Africa increasingly reach businesses through WhatsApp, calls and social media, at all hours. Small teams answer the same questions about prices, opening hours, availability and payment, and enquiries that arrive after hours are often lost.',
    },
    challenge: [
      'A front desk can only answer one call at a time. Messages arrive across several phones and accounts, so no one knows which enquiries were answered, which became bookings, or which were missed. Managers have no record of what customers actually ask.',
      'Generic chatbots have made many customers wary. A bot that cannot understand local phrasing, switches languages badly or traps people in loops damages trust faster than a slow reply.',
    ],
    insights: [
      {
        figure: '80% by 2029',
        text: 'Gartner predicts that agentic AI will autonomously resolve 80% of common customer service issues without human intervention by 2029. This is a forecast, not a measured result.',
        source: 'gartnerService',
      },
      {
        figure: '37%',
        text: 'In McKinsey’s 2026 survey, 37% of respondents attributed at least some EBIT impact to AI, roughly the same as a year earlier: adoption is wide, but value depends on how it is applied.',
        source: 'mckinseyAi2026',
      },
      {
        figure: '63%',
        text: 'GSMA estimates that about 63% of Africans live within mobile broadband coverage but do not use mobile internet, so assistants need to work on voice and low-bandwidth channels too.',
        source: 'gsmaAfrica',
      },
      {
        figure: '2025',
        text: 'Kenya launched its AI Strategy 2025–2030 at KICC, Nairobi, in March 2025, with data and AI governance as one of its pillars.',
        source: 'kenyaAiStrategy',
      },
    ],
    chart: {
      title: 'Adoption is wide; enterprise value is narrower',
      kind: 'bars',
      unit: '% of respondents, 2026',
      items: [
        { label: 'AI scaling across the enterprise', value: 44 },
        { label: 'Some EBIT impact from AI', value: 37 },
        { label: 'AI high performers', value: 6 },
      ],
      source: 'mckinseyAi2026',
      note: 'McKinsey Global Survey on the state of AI, 1,719 participants, May–June 2026.',
    },
    approach: [
      { title: 'Read the conversations', text: 'With permission, review a sample of real enquiries to find the questions that make up most of the volume.' },
      { title: 'Write the knowledge base', text: 'Turn prices, policies and procedures into approved answers the assistant may use, and nothing else.' },
      { title: 'Design the hand-over', text: 'Define exactly when a person takes over: complaints, payments, medical or legal questions, and any request the assistant is unsure about.' },
      { title: 'Measure and tune', text: 'Track answered, handed-over and abandoned conversations each week, and correct the answers that go wrong.' },
    ],
    solution: {
      intro: 'An AI assistant grounded in the business’s own approved information, connected to its booking and payment tools, with people always one step away.',
      components: [
        { name: 'Channels', text: 'WhatsApp Business, website chat and, where useful, a voice line, all in one inbox.' },
        { name: 'Grounded answers', text: 'Responses drawn only from the approved knowledge base, in English and Kiswahili or the languages customers use.' },
        { name: 'Actions', text: 'Bookings, reminders and payment links through the business’s existing systems.' },
        { name: 'Human hand-over', text: 'A clear route to staff with the full conversation attached, so customers never repeat themselves.' },
        { name: 'Governance', text: 'Consent notices, retention limits, access controls and a log of what the assistant said.' },
      ],
      phases: [
        { name: 'Discover', text: 'Enquiry analysis and knowledge base.' },
        { name: 'Pilot', text: 'One channel, limited hours, staff reviewing answers.' },
        { name: 'Extend', text: 'More channels, bookings and payments.' },
        { name: 'Optimise', text: 'Weekly review of hand-overs and accuracy.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Routine questions answered at any hour, and staff time freed for the conversations that need judgement.' },
      { area: 'Commercial', text: 'Fewer missed enquiries outside office hours, and a record of what customers ask for.' },
      { area: 'Risk', text: 'A controlled, logged AI deployment instead of staff pasting customer data into public tools.' },
    ],
    takeaways: [
      'Start with the questions customers actually ask, not with the technology.',
      'The hand-over to a person is part of the product, not a failure.',
      'An assistant should only say what the business has approved.',
    ],
    sources: ['gartnerService', 'mckinseyAi2026', 'gsmaAfrica', 'kenyaAiStrategy'],
  },
  {
    id: 'property-facilities',
    title: 'Running rental property from one dashboard',
    industry: 'Real estate',
    services: ['digital-transformation', 'data-analytics', 'project-management'],
    region: 'Nairobi, Kampala and growing secondary cities',
    organisation: 'A property manager or landlord with residential and commercial units',
    photo: 'nairobi',
    summary: 'How a property manager could digitise tenancies, rent collection, maintenance and tax reporting as cities grow and tax authorities go digital.',
    keyFigure: { value: '1.4B', label: 'people expected to live in Africa’s cities by 2050', source: 'oecdUrban' },
    overview: {
      industry: 'Residential and commercial property management',
      context: 'Property managers in Kenya and Uganda handle growing portfolios with caretakers, paper receipt books and mobile money statements. Tax authorities in both countries now expect rental income and invoices to be reported electronically.',
    },
    challenge: [
      'Rent arrives by mobile money, bank transfer and cash, often with no reference. Caretakers log maintenance requests in notebooks or WhatsApp. At month end, managers rebuild who paid, who owes and what was spent from several sources, and landlords wait for a report that is already out of date.',
      'Compliance raises the stakes. Kenya taxes monthly residential rental income at 7.5% of gross rent, filed through an online system, and Uganda has extended electronic invoicing to designated sectors including real estate. Records that cannot be reconciled become a tax risk.',
    ],
    insights: [
      {
        figure: '700M → 1.4B',
        text: 'The OECD projects Africa’s urban population will double from about 700 million to 1.4 billion by 2050.',
        source: 'oecdUrban',
      },
      {
        figure: '7.5%',
        text: 'Kenya’s monthly rental income tax on residential property is 7.5% of gross rent from 1 January 2024, a final tax with no deductions allowed.',
        source: 'kraRental',
      },
      {
        figure: 'eRITS',
        text: 'Kenya Revenue Authority introduced eRITS, an electronic rental income tax system, in April 2025 to strengthen rental income tax compliance.',
        source: 'eyErits',
      },
      {
        figure: 'EFRIS',
        text: 'Uganda Revenue Authority lists real estate activities among the sectors required to issue electronic invoices and receipts through EFRIS, effective 1 July 2025, with exemptions for small businesses.',
        source: 'uraEfrisSectors',
      },
    ],
    chart: {
      title: 'Africa’s urban population',
      kind: 'bars',
      unit: 'million people',
      items: [
        { label: 'Today (about)', value: 700 },
        { label: '2050 (projected)', value: 1400 },
      ],
      source: 'oecdUrban',
      note: 'OECD projection. Urbanisation is expected to rise from 54% in 2020 to 65% in 2050.',
    },
    approach: [
      { title: 'Audit the portfolio', text: 'List every unit, lease, deposit and service charge, and find where the current records disagree.' },
      { title: 'Trace the money', text: 'Follow rent and expenses from payment to ledger to landlord statement and tax return.' },
      { title: 'Design the maintenance flow', text: 'Agree how tenants report issues, who approves work, and how costs are recorded against each unit.' },
      { title: 'Plan the move', text: 'Migrate one building first, then the rest once the numbers match.' },
    ],
    solution: {
      intro: 'A property operations platform that ties each payment, request and expense to a unit, a lease and a landlord.',
      components: [
        { name: 'Tenancy register', text: 'Units, leases, deposits, renewals and documents in one place.' },
        { name: 'Rent collection', text: 'Unique mobile money and bank references per tenant, automatic matching and arrears tracking.' },
        { name: 'Maintenance desk', text: 'Tenants report issues from their phones; caretakers and contractors update status and costs.' },
        { name: 'Landlord reporting', text: 'Monthly statements, occupancy and arrears dashboards, and exports for tax filing.' },
        { name: 'Tax readiness', text: 'Records structured for Kenya’s rental income tax and, where relevant, Uganda’s EFRIS requirements.' },
      ],
      phases: [
        { name: 'Audit', text: 'Portfolio and data clean-up.' },
        { name: 'Pilot', text: 'One building, one rent cycle.' },
        { name: 'Migrate', text: 'Remaining properties and tenant onboarding.' },
        { name: 'Report', text: 'Landlord dashboards and tax exports.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Rent and maintenance status visible by unit, without month-end reconstruction.' },
      { area: 'Financial', text: 'Earlier sight of arrears and maintenance costs that eat into yield.' },
      { area: 'Compliance', text: 'Records that support accurate rental income and invoice reporting.' },
    ],
    takeaways: [
      'Give every tenant a payment reference; matching is where most time is lost.',
      'Maintenance data is financial data: record the cost against the unit.',
      'Tax authorities are going digital; property records need to keep up.',
    ],
    sources: ['oecdUrban', 'kraRental', 'eyErits', 'uraEfrisSectors'],
  },
  {
    id: 'retail-automation',
    title: 'From the shop counter to a clear set of books',
    industry: 'Retail and trade',
    services: ['digital-transformation', 'ai-automation', 'data-analytics'],
    region: 'Kenya and Uganda',
    organisation: 'A growing retailer, wholesaler or pharmacy with one to ten outlets',
    summary: 'How a retailer could connect stock, sales, mobile money and electronic tax invoicing, so the owner sees the business clearly and stays compliant.',
    keyFigure: { value: '40%', label: 'of adults in sub-Saharan Africa held a mobile money account in 2024', source: 'findex2025' },
    overview: {
      industry: 'Retail, wholesale and distribution',
      context: 'Most East African retailers already take mobile money, but stock is still counted by hand and sales are recorded in books or a basic till. Kenya and Uganda now require many businesses to issue electronic tax invoices.',
    },
    challenge: [
      'The owner cannot see, on any given day, which products make money, what is running out, or whether the cash and mobile money received match the sales recorded. Stock losses go unnoticed until a count, and reordering depends on memory.',
      'Tax rules add pressure. In Kenya, business expenses generally need an electronic tax invoice through eTIMS to be deductible, and the revenue authority has said it will check returns against eTIMS data. A till that does not connect to the tax system creates double work and risk.',
    ],
    insights: [
      {
        figure: '27% → 40%',
        text: 'Mobile money account ownership among adults in sub-Saharan Africa rose from 27% in 2021 to 40% in 2024, the highest in the world.',
        source: 'findex2025',
      },
      {
        figure: '$2 trillion',
        text: 'More than $2 trillion moved through mobile money wallets worldwide in 2025, and most new registered and active accounts came from sub-Saharan Africa.',
        source: 'gsmaSotir2026',
      },
      {
        figure: '85.8%',
        text: 'The ILO estimated in 2018 that 85.8% of employment in Africa is informal, so many retailers formalise their records for the first time as they grow.',
        source: 'iloInformal',
      },
      {
        figure: 'eTIMS',
        text: 'Since 1 January 2024, Kenyan businesses generally need an electronic tax invoice issued through eTIMS to deduct an expense.',
        source: 'kraEtims',
      },
    ],
    chart: {
      title: 'Mobile money is now mainstream',
      kind: 'bars',
      unit: '% of adults, sub-Saharan Africa',
      items: [
        { label: 'Mobile money account, 2021', value: 27 },
        { label: 'Mobile money account, 2024', value: 40 },
        { label: 'Any account, 2024', value: 58 },
      ],
      source: 'findex2025',
      note: 'World Bank Global Findex 2025.',
    },
    approach: [
      { title: 'Count what exists', text: 'Establish an accurate opening stock and price list, because automation built on wrong numbers stays wrong.' },
      { title: 'Follow a sale', text: 'Trace a sale from the counter to the till, the mobile money statement, the tax invoice and the accounts.' },
      { title: 'Choose, then build', text: 'Compare ready-made point-of-sale systems with a custom build, on cost, tax integration and support.' },
      { title: 'Train the counter', text: 'Train staff on the actual devices they will use, during quiet hours, before switching over.' },
    ],
    solution: {
      intro: 'A connected point-of-sale and back-office setup, chosen or built to fit the business’s size and budget.',
      components: [
        { name: 'Point of sale', text: 'Fast checkout on a phone, tablet or till, working offline when the network drops.' },
        { name: 'Payments', text: 'Mobile money and card payments matched to each sale automatically.' },
        { name: 'Stock control', text: 'Live stock by outlet, low-stock alerts, transfers and supplier orders.' },
        { name: 'Tax invoicing', text: 'Invoices issued through Kenya’s eTIMS or Uganda’s EFRIS where the business is required to use them.' },
        { name: 'Owner’s view', text: 'Daily sales, margin by product and outlet, and cash position on the owner’s phone.' },
      ],
      phases: [
        { name: 'Assess', text: 'Stock count, process review and system selection.' },
        { name: 'Set up', text: 'Products, prices, devices and tax integration.' },
        { name: 'Go live', text: 'One outlet first, with staff support.' },
        { name: 'Grow', text: 'More outlets, supplier ordering and analytics.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Faster checkout and fewer stock-outs, with reorders based on actual sales.' },
      { area: 'Financial', text: 'Earlier detection of stock losses and payment mismatches, and margin visible by product.' },
      { area: 'Compliance', text: 'Electronic invoices issued at the point of sale rather than re-entered later.' },
    ],
    takeaways: [
      'Reconcile payments to sales automatically; mobile money makes this possible.',
      'Tax integration is now a requirement, not an extra.',
      'An accurate opening stock count is the foundation of everything else.',
    ],
    sources: ['findex2025', 'gsmaSotir2026', 'iloInformal', 'kraEtims'],
  },
  {
    id: 'business-intelligence',
    title: 'Turning daily operations into decisions',
    industry: 'Cross-sector',
    services: ['data-analytics', 'ai-automation', 'it-strategy'],
    region: 'East Africa',
    organisation: 'A mid-sized business or institution with data spread across several systems',
    photo: 'collaborators',
    summary: 'How an organisation could join its sales, finance and operations data into a small set of trusted measures that managers actually use.',
    keyFigure: { value: '59%', label: 'of organisations do not measure their data quality, according to Gartner', source: 'gartnerDataQuality' },
    overview: {
      industry: 'Any sector with operational data',
      context: 'Most organisations already collect plenty of data in accounting software, point-of-sale systems, spreadsheets and mobile money statements. The difficulty is joining it up and trusting it enough to act.',
    },
    challenge: [
      'Each department produces its own report from its own spreadsheet, with its own definition of sales, customers or cost. Management meetings start by arguing about whose numbers are right. By the time a monthly report is compiled, the decisions it should have informed have already been made.',
      'Regulators are moving in the opposite direction. Kenya’s revenue authority has said it will validate income and expenses in tax returns against electronic invoice data from 2026. Organisations whose own figures do not reconcile will find that out from the tax authority.',
    ],
    insights: [
      {
        figure: '59%',
        text: 'Gartner reports that 59% of organisations do not measure data quality, which makes it hard to know what poor data is costing them.',
        source: 'gartnerDataQuality',
      },
      {
        figure: '$12.9M',
        text: 'Gartner research from 2020 estimated that poor data quality costs organisations an average of $12.9 million a year. The figure comes from large, mostly non-African firms and is a guide to scale, not a local benchmark.',
        source: 'gartnerDataQuality',
      },
      {
        figure: '2026',
        text: 'Kenya Revenue Authority announced that, from 1 January 2026, income and expenses declared in income tax returns will be validated against eTIMS data.',
        source: 'eyEtimsValidation',
      },
      {
        figure: '37%',
        text: 'Only 37% of respondents in McKinsey’s 2026 survey attributed any EBIT impact to AI. Analytics and AI pay off when they are tied to specific decisions.',
        source: 'mckinseyAi2026',
      },
    ],
    chart: {
      title: 'Most organisations do not measure data quality',
      kind: 'share',
      unit: '% of organisations',
      items: [
        { label: 'Do not measure data quality', value: 59 },
        { label: 'Measure it', value: 41 },
      ],
      source: 'gartnerDataQuality',
      note: 'Gartner. The 41% is the remainder, not a separately reported figure.',
    },
    approach: [
      { title: 'Start from decisions', text: 'Ask managers which decisions they make each week and month, and which numbers would change them.' },
      { title: 'Define the measures', text: 'Write one agreed definition for each measure, with its source system and owner.' },
      { title: 'Profile the data', text: 'Test the source data for gaps, duplicates and mismatches before building anything on it.' },
      { title: 'Build small, then widen', text: 'Deliver one dashboard that a team uses every week, then add the next.' },
    ],
    solution: {
      intro: 'A lightweight data platform and a handful of dashboards built around real decisions, not a wall of charts.',
      components: [
        { name: 'Data connections', text: 'Automated extracts from accounting, sales, payments and operational systems.' },
        { name: 'Single data store', text: 'A cloud warehouse or database where data is cleaned and joined once.' },
        { name: 'Measure library', text: 'Agreed definitions for revenue, margin, customers and other key measures.' },
        { name: 'Dashboards', text: 'Role-based views for leadership, finance and operations, on desktop and phone.' },
        { name: 'Data quality checks', text: 'Automatic alerts when data is missing, late or out of range.' },
      ],
      phases: [
        { name: 'Define', text: 'Decisions, measures and data sources.' },
        { name: 'Connect', text: 'Pipelines and data quality checks.' },
        { name: 'Deliver', text: 'First dashboard in weekly use.' },
        { name: 'Extend', text: 'More teams, forecasting and automation.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Less time compiling reports and more time acting on them.' },
      { area: 'Financial', text: 'Earlier warning of margin, cash or cost problems.' },
      { area: 'Strategic', text: 'One agreed version of the numbers, ready for regulators, lenders and boards.' },
    ],
    takeaways: [
      'Begin with the decision, not the dashboard.',
      'Agreeing definitions is harder, and more valuable, than building charts.',
      'Measure data quality, or you cannot know what bad data costs.',
    ],
    sources: ['gartnerDataQuality', 'eyEtimsValidation', 'mckinseyAi2026'],
  },
  {
    id: 'ngo-digital-transformation',
    title: 'Doing more with less: NGO operations after the aid cuts',
    industry: 'Nonprofit',
    services: ['digital-transformation', 'data-analytics', 'ict-training'],
    region: 'Kenya and Uganda',
    organisation: 'A national or community-based NGO running several funded programmes',
    summary: 'How an NGO could strengthen programme management, donor reporting and resource tracking as international aid falls.',
    keyFigure: { value: '−23.1%', label: 'fall in official development assistance in 2025, the largest on record', source: 'oecdOda2025' },
    overview: {
      industry: 'Nonprofit and development sector',
      context: 'East African NGOs depend heavily on international funding, report to several donors in different formats, and collect field data on paper or in separate mobile forms. Funding cuts since 2025 have made efficiency and transparency a matter of survival.',
    },
    challenge: [
      'Each donor asks for different indicators, templates and timelines. Programme staff spend days before every deadline gathering figures from field reports, spreadsheets and finance, and the same beneficiary may be counted twice across projects.',
      'As funding shrinks, NGOs must show results more clearly to fewer, more demanding funders, while operating with smaller teams. Organisations that can evidence their impact and costs quickly are better placed to keep and win funding.',
    ],
    insights: [
      {
        figure: '−23.1%',
        text: 'OECD preliminary data show official development assistance fell by 23.1% in real terms in 2025, to USD 174.3 billion, the largest annual drop in its history.',
        source: 'oecdOda2025',
      },
      {
        figure: 'Three-quarters',
        text: 'The United States alone accounted for about three-quarters of the 2025 fall, as its development assistance dropped by 56.9%.',
        source: 'oecdOdaExplainer',
      },
      {
        figure: '2024',
        text: 'Aid had already fallen in 2024, for the first time in six years, before the much larger cut in 2025.',
        source: 'oecdOda2024',
      },
      {
        figure: 'IATI',
        text: 'The IATI Standard is a set of rules and guidance for publishing development and humanitarian data in a shared format.',
        source: 'iatiStandard',
      },
    ],
    chart: {
      title: 'Official development assistance',
      kind: 'bars',
      unit: 'USD billion, OECD DAC members',
      items: [
        { label: '2024', value: 215.1 },
        { label: '2025 (preliminary)', value: 174.3 },
      ],
      source: 'oecdOdaExplainer',
      note: 'OECD preliminary 2025 data, grant-equivalent basis, released April 2026.',
    },
    approach: [
      { title: 'Map the reporting load', text: 'List every donor requirement, indicator and deadline, and find where they overlap.' },
      { title: 'Design one results framework', text: 'Build a single indicator set that maps to each donor’s format.' },
      { title: 'Digitise the field', text: 'Replace paper forms with mobile data collection that works offline.' },
      { title: 'Build staff capacity', text: 'Train programme and finance staff to run the system themselves.' },
    ],
    solution: {
      intro: 'A programme and grants management system with mobile data collection, built on affordable and, where suitable, open-source tools.',
      components: [
        { name: 'Programme register', text: 'Projects, grants, budgets, activities and indicators in one structure.' },
        { name: 'Field data collection', text: 'Offline mobile forms with GPS and photos, synchronised when connected.' },
        { name: 'Beneficiary records', text: 'De-duplicated records with consent and access controls.' },
        { name: 'Donor reporting', text: 'Reports generated in each donor’s format, and IATI publishing where required.' },
        { name: 'Budget tracking', text: 'Spending against budget by grant and activity, shared with finance.' },
      ],
      phases: [
        { name: 'Assess', text: 'Reporting requirements and data flows.' },
        { name: 'Design', text: 'Results framework and forms.' },
        { name: 'Deploy', text: 'One programme first, with field training.' },
        { name: 'Sustain', text: 'Staff ownership and ongoing support.' },
      ],
    },
    impact: [
      { area: 'Operational', text: 'Less time compiling donor reports and fewer duplicated records.' },
      { area: 'Financial', text: 'Clearer cost-per-result figures to support funding proposals.' },
      { area: 'Strategic', text: 'Credible, timely evidence of impact for a smaller pool of funders.' },
    ],
    takeaways: [
      'One results framework can serve many donors.',
      'Field data quality is decided at the point of collection.',
      'Invest in staff capacity so the system outlives the project.',
    ],
    sources: ['oecdOda2025', 'oecdOdaExplainer', 'oecdOda2024', 'iatiStandard'],
  },
  {
    id: 'cybersecurity-data-protection',
    title: 'Closing the gaps attackers look for',
    industry: 'Cross-sector',
    services: ['cybersecurity', 'ict-training', 'cloud-infrastructure'],
    region: 'Kenya and Uganda',
    organisation: 'An SME, school, clinic or financial services provider holding personal data',
    photo: 'microchip',
    summary: 'How an organisation could find its real technology risks and build practical security and data protection habits, without an enterprise budget.',
    keyFigure: { value: '55%', label: 'of reported cybercrime in Africa is now AI-enabled, according to INTERPOL', source: 'interpol2026' },
    overview: {
      industry: 'Any organisation that handles personal or financial data',
      context: 'Kenya and Uganda both have data protection laws with active regulators. At the same time, phishing, business email compromise and mobile money fraud are rising, and AI makes these attacks cheaper to run.',
    },
    challenge: [
      'Most smaller organisations have no inventory of their data, shared passwords, no tested backups and no plan for an incident. Staff receive convincing fraudulent messages, and a single compromised email account can redirect a supplier payment.',
      'Regulators have shown they will act. Kenya’s Data Protection Commissioner has fined organisations, and Uganda’s Personal Data Protection Office has ruled against a global technology company. A breach is now a legal and reputational problem as well as a technical one.',
    ],
    insights: [
      {
        figure: '55%',
        text: 'INTERPOL’s 2026 African Cyberthreat Assessment, based on survey data from 36 African member countries, found artificial intelligence enabling 55% of reported cybercrimes.',
        source: 'interpol2026',
      },
      {
        figure: '2 in 3',
        text: 'In INTERPOL’s 2025 assessment, two-thirds of surveyed African member countries said cyber offences make up a medium-to-high share of all crime, with phishing-led scams the most reported.',
        source: 'interpol2025',
      },
      {
        figure: '$4.44M',
        text: 'IBM’s 2025 Cost of a Data Breach study put the global average cost of a breach at USD 4.44 million. 13% of organisations reported breaches of AI models or applications, and 97% of those had no AI access controls in place.',
        source: 'ibmBreach2025',
      },
      {
        figure: '2025',
        text: 'In July 2025, Uganda’s Personal Data Protection Office found Google had breached the law’s registration requirement and ordered it to register within 30 days.',
        source: 'ugandaPdpoGoogle',
      },
    ],
    chart: {
      title: 'AI-enabled cybercrime in Africa',
      kind: 'share',
      unit: '% of reported cybercrimes',
      items: [
        { label: 'AI-enabled', value: 55 },
        { label: 'Other', value: 45 },
      ],
      source: 'interpol2026',
      note: 'INTERPOL African Cyberthreat Assessment Report 2026, based on member-country survey data.',
    },
    approach: [
      { title: 'Inventory', text: 'List systems, accounts, devices and the personal data each one holds.' },
      { title: 'Assess', text: 'Check controls against a recognised baseline and the local data protection law.' },
      { title: 'Prioritise', text: 'Rank gaps by likelihood and impact, and fix the cheapest, most important ones first.' },
      { title: 'Practise', text: 'Train staff with realistic local examples and rehearse an incident response.' },
    ],
    solution: {
      intro: 'A practical security and data protection programme sized for the organisation.',
      components: [
        { name: 'Identity and access', text: 'Multi-factor authentication, a password manager and access reviews.' },
        { name: 'Email and payment controls', text: 'Phishing filtering and call-back checks for any change to payment details.' },
        { name: 'Backup and recovery', text: 'Encrypted, offsite backups that are restored and tested on a schedule.' },
        { name: 'Policies and records', text: 'Data protection policy, records of processing, consent and breach procedures.' },
        { name: 'Awareness', text: 'Short, regular training based on the scams staff actually receive.' },
      ],
      phases: [
        { name: 'Assess', text: 'Inventory and gap assessment.' },
        { name: 'Fix the basics', text: 'MFA, backups and payment controls.' },
        { name: 'Formalise', text: 'Policies, registration and records.' },
        { name: 'Practise', text: 'Training and incident rehearsal.' },
      ],
    },
    impact: [
      { area: 'Risk', text: 'Fewer easy routes for attackers, and faster recovery if an incident happens.' },
      { area: 'Compliance', text: 'Documented compliance with Kenyan or Ugandan data protection law.' },
      { area: 'Trust', text: 'Evidence of good practice for customers, partners and regulators.' },
    ],
    takeaways: [
      'Most attacks exploit basics: passwords, email and untested backups.',
      'Data protection compliance is a set of habits, not a document.',
      'AI is making scams more convincing; training must keep pace.',
    ],
    sources: ['interpol2026', 'interpol2025', 'ibmBreach2025', 'ugandaPdpoGoogle'],
  },
  {
    id: 'enterprise-technology-strategy',
    title: 'Choosing technology that the business will actually use',
    industry: 'Cross-sector',
    services: ['it-strategy', 'project-management', 'digital-transformation'],
    region: 'East Africa',
    organisation: 'A growing company or institution planning a major system investment',
    summary: 'How an organisation could plan its digital transformation, evaluate systems and vendors, and avoid the common reasons large technology projects fall short.',
    keyFigure: { value: '70%', label: 'of digital transformations fall short of their objectives, according to BCG', source: 'bcgTransformation' },
    overview: {
      industry: 'Any organisation making a significant technology decision',
      context: 'Organisations across East Africa are replacing spreadsheets and ageing systems with ERP, CRM and cloud platforms, often under pressure from vendors, regulators and competitors, and with limited in-house technology leadership.',
    },
    challenge: [
      'A vendor demonstration looks convincing, a system is bought, and a year later staff still work around it in spreadsheets. Requirements were never written down, the cost of integration and training was underestimated, and no one owned the change.',
      'AI adds new pressure. Leaders feel they must adopt it, but most organisations have not yet seen enterprise-level returns, and smaller organisations are scaling AI far less than large ones.',
    ],
    insights: [
      {
        figure: '70%',
        text: 'BCG found that 70% of digital transformations fall short of their objectives, and that organisations addressing six key factors raised their odds of success from 30% to 80%.',
        source: 'bcgTransformation',
      },
      {
        figure: '44% vs 1 in 3',
        text: 'In McKinsey’s 2026 survey, 44% of respondents reported AI scaling across their enterprise: 54% at organisations with at least $1 billion in revenue, but only one-third at smaller ones.',
        source: 'mckinseyAi2026',
      },
      {
        figure: '6%',
        text: 'Only about 6% of respondents were AI high performers, attributing at least 5% of EBIT to AI.',
        source: 'mckinseyAi2026',
      },
      {
        figure: '2025–2030',
        text: 'Kenya’s National AI Strategy sets a national direction for AI to 2030, which organisations can align their own plans with.',
        source: 'kenyaAiStrategy',
      },
    ],
    chart: {
      title: 'Why transformation needs a plan',
      kind: 'share',
      unit: '% of digital transformations',
      items: [
        { label: 'Fall short of objectives', value: 70 },
        { label: 'Meet or exceed them', value: 30 },
      ],
      source: 'bcgTransformation',
      note: 'BCG, 2020. Organisations that addressed all six of BCG’s success factors raised their odds to 80%.',
    },
    approach: [
      { title: 'Clarify the outcome', text: 'Agree what the business must be able to do in three years, and what success looks like.' },
      { title: 'Assess the current state', text: 'Review systems, data, skills, costs and contracts, and where they hold the business back.' },
      { title: 'Evaluate options', text: 'Compare build, buy and configure options and vendors against written requirements, with reference checks.' },
      { title: 'Plan the change', text: 'Sequence the work in phases with owners, budgets, risks and measures of progress.' },
    ],
    solution: {
      intro: 'An independent technology strategy and roadmap, with vendor-neutral selection and oversight through delivery.',
      components: [
        { name: 'Technology strategy', text: 'Target architecture, principles and priorities tied to business goals.' },
        { name: 'Requirements and selection', text: 'Written requirements, scored vendor evaluation and contract review.' },
        { name: 'Roadmap and budget', text: 'Phased plan with total cost of ownership, including integration and training.' },
        { name: 'AI readiness', text: 'Where AI fits, what data and governance it needs, and which use case to test first.' },
        { name: 'Delivery oversight', text: 'Independent project assurance, risk tracking and benefits review.' },
      ],
      phases: [
        { name: 'Diagnose', text: 'Current state and goals.' },
        { name: 'Decide', text: 'Options, vendors and roadmap.' },
        { name: 'Deliver', text: 'Implementation with oversight.' },
        { name: 'Review', text: 'Benefits and next priorities.' },
      ],
    },
    impact: [
      { area: 'Financial', text: 'Investment decisions based on total cost, not licence price alone.' },
      { area: 'Operational', text: 'Systems chosen for how the organisation really works, so staff use them.' },
      { area: 'Strategic', text: 'A roadmap that leadership, staff and the board can follow and fund.' },
    ],
    takeaways: [
      'Write requirements before watching vendor demonstrations.',
      'Budget for integration, data migration and training, not just licences.',
      'Test AI on one well-defined use case before scaling it.',
    ],
    sources: ['bcgTransformation', 'mckinseyAi2026', 'kenyaAiStrategy'],
  },
];

export const findIndustryCaseStudy = (id) => industryCaseStudies.find((study) => study.id === id);

export const caseStudyIndustries = [...new Set(industryCaseStudies.map((study) => study.industry))];
