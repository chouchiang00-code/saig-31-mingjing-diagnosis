'use strict';
(() => {
  const M = globalThis.MJ;
  M.langData ??= {};
  M.langData.en = {
    catalog: {
      quote: {
        name: 'RFQ specification matching',
        role: 'Sales coordinator',
        trigger: 'A new request for quotation arrives.',
        input: 'RFQ lines, current prices and specification aliases',
        flow: 'Extract models and units → Match item codes and specs → Check price validity and cite source rows',
        output: 'Draft quote with a source for each line',
        review: 'The pricing lead approves specs and unit prices before sending.',
        exception: 'Lock lines with ambiguous specs, missing units or expired prices. Ask purchasing for evidence.',
        accept: 'Check codes on 10 lines, including 2 ambiguous ones. Both ambiguous lines must stay blank and appear in red.'
      },
      price: {
        name: 'Price list version checks',
        role: 'Purchasing specialist',
        trigger: 'A supplier updates its price list.',
        input: 'Old and new lists, unit conversions and validity dates',
        flow: 'Standardize units → Compare by code and version → Flag overlapping dates and missing prices',
        output: 'Change log with version numbers',
        review: 'The purchasing lead checks the original before activating new prices.',
        exception: 'If a code repeats or units cannot be converted, stop the update and keep the previous version.',
        accept: 'Test 1 duplicate code, 1 expired price and 1 missing unit. Verify the source row and reason for each.'
      },
      order: {
        name: 'Order fulfillment checks',
        role: 'Order coordinator',
        trigger: 'An order is confirmed or a dispatch note changes.',
        input: 'Order lines, available stock, promised dates and shipment details',
        flow: 'Link order lines → Check quantities and dates → Flag shortages, split shipments and delays',
        output: 'Delivery tasks grouped by order',
        review: 'The warehouse lead checks stock and signs off on dispatch.',
        exception: 'If the stock timestamp is missing, flag it for review and make no delivery commitment.',
        accept: 'Replay 10 orders. Check shortages, split orders and dates. Trace each order to its source row.'
      },
      listing: {
        name: 'Listing validity checks',
        role: 'Listing specialist',
        trigger: 'A property is listed or the register changes.',
        input: 'Anonymous listing IDs, status, permissions and update dates',
        flow: 'Standardize fields → Merge versions by listing ID → Flag expired or conflicting listings',
        output: 'Listings to review and changes by version',
        review: 'The branch manager verifies the listing agreement before deciding whether to publish.',
        exception: 'Withhold recommendations if permission is missing or statuses conflict. Ask an agent to verify.',
        accept: 'Use 10 records with 2 duplicate versions and 1 expired agreement. Locate all 3 issues without publishing.'
      },
      match: {
        name: 'Property shortlisting',
        role: 'Property advisor',
        trigger: 'New anonymous search criteria arrive.',
        input: 'De-identified requirements, available listings and permissions',
        flow: 'Extract budget and layout → Filter available properties → Show how each meets the requirements',
        output: 'Shortlist mapping each property to the criteria',
        review: 'An agent verifies status and permissions before contacting the client.',
        exception: 'If the budget is missing or nothing matches, leave the list empty and note follow-up questions.',
        accept: 'Check budget, area and layout for 5 searches. No results may fall outside the criteria or lack authorization.'
      },
      visit: {
        name: 'Viewing schedules',
        role: 'Branch assistant',
        trigger: 'A viewing is requested or rescheduled.',
        input: 'Property availability, anonymous booking IDs and staff shifts',
        flow: 'Find shared availability → Check overlaps → Propose 2 options',
        output: 'Draft viewing schedule and conflict notes',
        review: 'The agent checks each booking and sends notices manually.',
        exception: 'Exclude unauthorized slots and duplicate bookings. Refer them to the branch manager.',
        accept: 'Double-book a property and add a staff leave period. Verify that both conflicts are blocked.'
      },
      material: {
        name: 'Site materials checks',
        role: 'Event coordinator',
        trigger: 'A revised event setup list arrives.',
        input: 'Site plan location IDs, materials, specs and quantities',
        flow: 'Match location and item IDs → Standardize dimensions → Find missing items, duplicates and quantity gaps',
        output: 'Discrepancies grouped by location',
        review: 'The event manager verifies quantities before ordering.',
        exception: 'List missing IDs or incompatible measurements separately and return them to the design team.',
        accept: 'From 10 lines, remove 1, duplicate 1 and change 1 dimension. Verify all 3 discrepancies.'
      },
      schedule: {
        name: 'Schedule conflict checks',
        role: 'Project coordinator',
        trigger: 'The task list or resource calendar changes.',
        input: 'Task IDs, dependencies, effort hours and resource calendars',
        flow: 'Order tasks by dependency → Check availability and time windows → List conflicts to resolve',
        output: 'Draft schedule with responsible roles and due dates',
        review: 'The project lead approves the resources and task sequence.',
        exception: 'Pause scheduling if dependencies form a loop or resources are missing. List what needs fixing.',
        accept: 'Replay 6 tasks with a double-booked resource and an unfinished prerequisite. Verify both alerts.'
      },
      handover: {
        name: 'Handover evidence index',
        role: 'Field coordinator',
        trigger: 'Work at a location or on a work order is complete.',
        input: 'Task IDs, acceptance criteria, sign-off status and file index',
        flow: 'Group files by ID → Check the acceptance list → Flag missing files and version differences',
        output: 'Acceptance index linked to original files',
        review: 'The acceptance lead inspects the work and signs off.',
        exception: 'Keep the task under review if evidence is incomplete or IDs do not match.',
        accept: 'Misfile 1 document and omit 1. Trace both issues to their original tasks. Never approve automatically.'
      },
      receipt: {
        name: 'Proof of delivery checks',
        role: 'Logistics coordinator',
        trigger: 'A batch of signed delivery receipts arrives.',
        input: 'Waybills, receipt IDs, signing times and item counts',
        flow: 'Match waybill numbers → Check counts and times → Group missing and duplicate receipts',
        output: 'Receipts to review by waybill number',
        review: 'The settlement lead checks the originals before posting entries.',
        exception: 'Hold settlement for unclear IDs or mismatched counts and request manual verification.',
        accept: 'Check 10 shipments with 1 missing receipt, 1 duplicate and 1 shortage. Recalculate gaps and trace each row.'
      },
      dispatch: {
        name: 'Dispatch recommendations',
        role: 'Dispatcher',
        trigger: 'A work order arrives or shifts change.',
        input: 'Service areas, deadlines and available vehicles or crews',
        flow: 'Group by area and time → Exclude conflicting resources → Explain each option',
        output: 'Dispatch options and open coordination tasks',
        review: 'The shift lead verifies availability and assigns work manually.',
        exception: 'If no resource qualifies, queue the task for manual review. Never force an assignment.',
        accept: 'Test 8 jobs across area limits, full loads and overlapping slots. Verify that no ineligible resources appear.'
      },
      reconcile: {
        name: 'Statement reconciliation',
        role: 'Finance specialist',
        trigger: 'A statement arrives for a billing period.',
        input: 'Order or voucher IDs, line amounts, currencies and billing periods',
        flow: 'Match IDs and periods → Recalculate in minor currency units → Isolate many-to-one matches and rounding gaps',
        output: 'Discrepancies with original and recalculated amounts',
        review: 'The finance lead verifies source documents and signs off.',
        exception: 'Block automatic offsets if currencies differ or documents are missing.',
        accept: 'Use 10 entries with 1 duplicate and 1 cent-level discrepancy. Recalculate to the cent and trace each row.'
      },
      course: {
        name: 'Class timetable checks',
        role: 'Academic coordinator',
        trigger: 'Class or room availability changes.',
        input: 'Course codes, room capacities, instructor IDs and time slots',
        flow: 'Combine available slots → Detect resource conflicts → List capacity issues and alternatives',
        output: 'Conflict list and alternative timetables',
        review: 'The academic director approves the timetable before publication.',
        exception: 'Leave gaps open if an instructor is missing or a room is unavailable. Do not auto-reschedule.',
        accept: 'Test an instructor clash, insufficient capacity and a room conflict. Trace each to its original class.'
      },
      attendance: {
        name: 'Class hours review',
        role: 'Class administrator',
        trigger: 'A batch of class check-ins is complete.',
        input: 'Course codes, anonymous check-in IDs and session lists',
        flow: 'Group by session → Flag duplicate or missing entries → Check total hours',
        output: 'Class hours requiring review',
        review: 'The class supervisor verifies leave and make-up classes.',
        exception: 'If the reason for absence is unknown, leave it blank and do not deduct hours automatically.',
        accept: 'Recalculate hours for 10 simulated check-ins. Duplicate entries must never cause a double deduction.'
      },
      booking: {
        name: 'Appointment slot checks',
        role: 'Receptionist',
        trigger: 'A booking or change request arrives.',
        input: 'Anonymous booking IDs, capacity, resource codes and slots',
        flow: 'Extract service and time → Match available resources → Check duplicates and capacity',
        output: 'Alternative slots and conflicts',
        review: 'The front desk supervisor reviews and confirms bookings manually.',
        exception: 'Keep bookings pending if capacity is insufficient or availability is unknown. Collect no medical records.',
        accept: 'Replay 8 de-identified bookings with 2 conflicts. Check for overlapping slots and sensitive fields. Neither is allowed.'
      },
      faq: {
        name: 'Customer reply drafts',
        role: 'Customer service specialist',
        trigger: 'A de-identified inquiry arrives.',
        input: 'Anonymized question, approved service guidance and validity dates',
        flow: 'Identify intent → Retrieve current guidance → Draft a reply citing the relevant passages',
        output: 'Draft reply with source versions',
        review: 'The service lead approves the wording. A team member sends the reply.',
        exception: 'If sources are missing or conflict, or expert judgment is needed, refer the question to a person without answering.',
        accept: 'Test 10 inquiries, including 2 outside the knowledge base. Verify each citation and both handoffs.'
      },
      ticket: {
        name: 'Service ticket routing',
        role: 'Service desk specialist',
        trigger: 'A new service request arrives.',
        input: 'De-identified requests, service catalog, team duties and response deadlines',
        flow: 'Extract issue and location → Match the service catalog → Suggest an owner and response deadline',
        output: 'Unassigned ticket with a routing rationale',
        review: 'The shift lead decides urgency and assignment.',
        exception: 'Flag conflicting categories, potential hazards or missing details for immediate human review.',
        accept: 'Check 10 tickets with 1 cross-team case and 1 incomplete request. Verify routing sources and human handoffs.'
      },
      prep: {
        name: 'Ingredient shortage checks',
        role: 'Kitchen shift lead',
        trigger: 'Orders close for the next day or the menu changes.',
        input: 'Dish codes, standard quantities, portions ordered and inventory lots',
        flow: 'Total portions → Calculate recipe quantities → Compare with stock and list shortages',
        output: 'Prep list by ingredient and lot',
        review: 'The kitchen manager verifies actual stock and recipes.',
        exception: 'Flag missing quantities and expired lots for inspection. Do not include them automatically.',
        accept: 'Calculate ingredient needs for 5 dishes by hand. Check unit conversions and exclude all expired lots.'
      },
      stock: {
        name: 'Replenishment checks',
        role: 'Inventory specialist',
        trigger: 'A stock count finishes or inventory records change.',
        input: 'Item codes, available stock, stock in transit and reorder thresholds',
        flow: 'Standardize units → Sum on-hand and inbound stock by code → Flag items below threshold',
        output: 'Reorder recommendations with calculations',
        review: 'The purchasing lead checks recommendations before ordering.',
        exception: 'Request a manual count for negative stock, inconsistent units or missing thresholds.',
        accept: 'Check shortages for 10 items by hand. Count inbound stock once and make no recommendation without a threshold.'
      },
      return: {
        name: 'Return and exchange checks',
        role: 'After-sales specialist',
        trigger: 'A return or exchange is requested.',
        input: 'Anonymous order lines, request reasons, delivery dates and return policies',
        flow: 'Link the order → Check policy deadlines and documents → List missing items',
        output: 'Review sheet citing the policy version',
        review: 'The after-sales lead decides whether to accept each request.',
        exception: 'Refer late or undocumented claims to a person. Never issue an automatic denial or refund.',
        accept: 'Test 6 claims, including cutoff dates and missing evidence. Verify the applicable terms and human review log.'
      },
      invoice: {
        name: 'Expense document checks',
        role: 'Expense accountant',
        trigger: 'A batch of expense claims arrives.',
        input: 'Anonymous document IDs, expense categories, dates and claim checklist',
        flow: 'Total line items → Check required fields and duplicate IDs → Flag amount differences',
        output: 'Expense review sheet explaining missing documents',
        review: 'The accounting lead checks the originals before approval.',
        exception: 'Return unclear receipts or unknown policy versions for confirmation. Make no tax or accounting judgments.',
        accept: 'Check 10 sample documents with 1 duplicate ID, 1 missing attachment and 1 amount discrepancy.'
      },
      archive: {
        name: 'Document indexing',
        role: 'Records clerk',
        trigger: 'A new or revised document arrives.',
        input: 'Document IDs, cover fields, versions and permitted folders',
        flow: 'Extract title and version → Match the folder → Link previous versions and sources',
        output: 'Index with document IDs and page numbers',
        review: 'The records manager confirms access rights and filing location.',
        exception: 'Flag conflicting drafts under one ID or missing permission. Do not overwrite originals.',
        accept: 'Trace 10 samples to their source pages. Verify the duplicate version and permission conflict alerts.'
      },
      clause: {
        name: 'Contract clause comparison',
        role: 'Contract specialist',
        trigger: 'A revised contract arrives.',
        input: 'De-identified drafts, review checklist and section numbers',
        flow: 'Align sections → Identify additions, deletions and numeric changes → Flag clauses for review',
        output: 'Itemized changes quoting the source text',
        review: 'Authorized legal counsel reviews and signs off on each change.',
        exception: 'Flag page misalignment, missing pages and ambiguous terms for human review. Draw no legal conclusions.',
        accept: 'Introduce 3 numeric changes and 1 deletion. Verify all changes against their source sections.'
      },
      quality: {
        name: 'Batch inspection checks',
        role: 'Quality inspector',
        trigger: 'A batch of inspection records arrives.',
        input: 'Work order IDs, batches, measured values and current tolerances',
        flow: 'Link batches and specs → Standardize units → Flag outliers and missing checks',
        output: 'Deviations traceable to inspection rows',
        review: 'The quality lead checks the originals and decides whether to release the batch.',
        exception: 'Block automatic decisions if tolerances have expired, limits are unclear or units are missing.',
        accept: 'Recalculate 10 records covering both limits, out-of-range values and missing readings. Trace each to its source.'
      },
      collect: {
        name: 'Form prefilling',
        role: 'Case officer',
        trigger: 'New case documents arrive.',
        input: 'De-identified originals, required fields and a glossary',
        flow: 'Separate documents → Extract case IDs and key fields → Mark sources and missing values',
        output: 'Draft entry with source locations',
        review: 'The case officer checks each field against the original before entry.',
        exception: 'Leave fields blank and refer for review if IDs are missing, values conflict or formats are unknown.',
        accept: 'Check every field in 10 samples. All missing values must be flagged and traceable to the originals.'
      },
      audit: {
        name: 'Business rule checks',
        role: 'Review specialist',
        trigger: 'A batch of records is ready for submission.',
        input: 'Submission list, ID rules and current standards',
        flow: 'Align IDs → Check duplicates and required fields → List deviations from the standard',
        output: 'Review checklist with rule IDs',
        review: 'The department lead confirms exceptions and proposed corrections.',
        exception: 'Flag undefined rules for review. Never change values silently.',
        accept: 'Add 1 missing field, 1 duplicate and 1 format error. Check the reason and row number for each alert.'
      },
      follow: {
        name: 'Task tracking and handover',
        role: 'Operations coordinator',
        trigger: 'A status changes or a shift ends.',
        input: 'Task IDs, responsible roles, agreed deadlines and status',
        flow: 'Merge status updates → Calculate time outstanding → Group by deadline and responsible role',
        output: 'Open task summary and handover checklist',
        review: 'The shift lead verifies the list and sends notices manually.',
        exception: 'Separate unclear deadlines and conflicting statuses. Never close cases automatically.',
        accept: 'Replay 8 tasks with carryovers and duplicate IDs. Verify the open count and each task’s assignment.'
      }
    },
    profiles: {
      property: { label: 'Real estate brokerage', columns: 'listing ID, listing date, current status and permissions' },
      event: { label: 'Event operations', columns: 'event session, location, item ID, delivery time and sign-off status' },
      logistics: { label: 'Logistics fulfillment', columns: 'waybill number, route code, delivery time and signed receipt status' },
      school: { label: 'Education services', columns: 'course code, room capacity, available slots and check-in ID' },
      care: { label: 'Appointment services', columns: 'anonymous booking ID, resource code, available slots and service type' },
      repair: { label: 'Field service', columns: 'work order ID, area code, issue type and service status' },
      food: { label: 'Food service and retail', columns: 'item code, date, preorders, stock unit and expiry date' },
      stay: { label: 'On-site services', columns: 'anonymous order ID, service type, resource code and service slot' },
      retail: { label: 'Retail operations', columns: 'item code, inquiry category, order ID, policy version and effective date' },
      finance: { label: 'Finance support', columns: 'document ID, billing period, currency, pre-tax amount and voucher status' },
      factory: { label: 'Manufacturing', columns: 'work order ID, batch, process step, upper and lower limits, and sample inspection records' },
      legal: { label: 'Professional services', columns: 'contract ID, version, clause title and review status' },
      industry: { label: 'Industrial distribution', columns: 'item code, specifications, unit of measure, validity dates and price version' },
      admin: { label: 'Business services', columns: 'case ID, ticket category, document version and processing status' },
      general: { label: 'General operations', columns: 'case ID, required fields, responsible role and processing status' }
    },
    samples: [
      {
        name: 'Maodian Industrial Supplies',
        title: 'Industrial distribution',
        tag: 'Inquiries and quotes',
        text: 'We distribute industrial supplies. Our team of 26 handles about 70 RFQs a day. Sales receives each request and checks the specifications line by line. A manager approves the quote. We have a local Excel price list and can use a read-only ERP API. Data must stay on our internal network. Our budget is CNY 30,000 and we want a trial within 4 weeks.'
      },
      {
        name: 'Zhiqi Realty',
        title: 'Real estate brokerage',
        tag: 'Listings and viewings',
        text: 'Our real estate office has 18 staff and updates 90 listings a week. Agents copy listing details, verify the status manually and arrange viewings. We store listings in a CSV file on a shared drive. The CRM supports exports only. Client data cannot leave the company. We have CNY 16,000 for a pilot within 3 weeks.'
      },
      {
        name: 'Huichang Events',
        title: 'Event operations',
        tag: 'Materials and scheduling',
        text: 'Our team of 9 runs about 12 events a month. The project manager compiles the materials list, assigns setup work and checks delivery. We use paper forms and site photos with no business software. No data may go to the cloud. Our budget is CNY 10,000 and we want a trial within 2 weeks.'
      }
    ],
    sampleFields: [
      {
        industry: 'Industrial supplies distributor',
        team: '26 staff',
        job: 'Handling about 70 RFQs a day',
        volume: 'About 70 per day',
        steps: 'Sales receives RFQs → Checks specs line by line → Manager approves the quote',
        data: 'Local Excel price list',
        system: 'Read-only ERP API available',
        privacy: 'Internal network only',
        budget: 'CNY 30,000',
        deadline: 'Within 4 weeks'
      },
      {
        industry: 'Real estate brokerage office',
        team: '18 staff',
        job: 'Updating 90 listings per week',
        volume: '90 updates per week',
        steps: 'Agents copy listings → Verify status manually → Schedule viewings',
        data: 'CSV listing file on a shared drive',
        system: 'CRM exports only',
        privacy: 'No external sharing of client data',
        budget: 'CNY 16,000',
        deadline: 'Within 3 weeks'
      },
      {
        industry: 'Event operations',
        team: '9 staff',
        job: 'The project manager lists materials, assigns setup and checks delivery',
        volume: 'About 12 events per month',
        steps: 'Project manager compiles the materials list → Assigns setup → Checks delivery',
        data: 'Paper forms and site photos',
        system: 'No business software',
        privacy: 'No cloud uploads',
        budget: 'CNY 10,000',
        deadline: 'Within 2 weeks'
      }
    ]
  };
})();
