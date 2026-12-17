// Add one record to the appropriate group. Only the curated IDs below enter
// the 3D scroll. The rest remain searchable and get their own URLs.
export const selected = ['gammashield', 'quora-chat', 'grocerly'];

export const categories = [
  { id: 'side-projects', name: 'Side & mini projects', plate: 'cygnus', sign: 'Cygnus' },
  { id: 'hackathons', name: 'Hackathons', plate: 'leo', sign: 'Leo' },
  { id: 'university-projects', name: 'University', plate: 'ursa-major', sign: 'Ursa Major' },
  { id: 'client-work', name: 'Client work', plate: 'delphinus', sign: 'Delphinus' },
];

function image(src, width, height, alt, title) {
  return { src, width, height, alt, title };
}
const grocery = (file, alt, title) => image('work/grocerly/' + file + '.webp', 576, 1080, alt, title);

export const projects = [
  {
    id: 'gammashield',
    category: 'hackathons',
    name: 'GammaShield',
    type: 'MUBA 2026',
    label: 'MUBA Blockchain Hackathon 2026',
    role: 'Tech lead · Team HTL',
    summary:
      'As tech lead for our four-person team, I built a dashboard that lets traders see how a change in Bitcoin’s price could affect their options before they sign a trade.',
    tools: 'Next.js, TypeScript, React, Base',
    repo: 'GammaShield',
    demo: ['View demo', 'https://gamma-shield.vercel.app/'],
    images: [
      image(
        'work/gammashield.webp',
        1536,
        960,
        'GammaShield options terminal showing market risk and dealer exposure',
        'The options dashboard',
      ),
      image(
        'events/team-htl.webp',
        1280,
        853,
        'Team HTL on stage at the MUBA Blockchain Hackathon',
        'Team HTL on stage',
      ),
      image(
        'events/muba-result.webp',
        1755,
        1241,
        'Thetanuts prize slide naming Team HTL as third place in AI × Options',
        'Third place · AI × Options',
      ),
      image(
        'events/muba.webp',
        1800,
        1274,
        'Wong Jia Sen’s MUBA certificate of appreciation',
        'MUBA certificate',
      ),
    ],
    notes: [
      [
        'Reading risk',
        'I worked on the architecture and the live charts. The dashboard puts dealer exposure alongside options data, so a trader can look at both before placing an order.',
      ],
      [
        'Reviewing the trade',
        'The final step runs through the trader’s wallet. I integrated the on-chain flow on Base so each transaction can be reviewed before it is signed.',
      ],
      [
        'The result',
        'Team HTL took third place in the AI × Options track and earned a US$200 team prize.',
      ],
    ],
  },
  {
    id: 'quora-chat',
    category: 'hackathons',
    name: 'Quora Chat',
    type: 'SDC 2026',
    label: 'SDC Hackathon 2026',
    role: 'Tech lead · Team HTL',
    summary:
      'I was tech lead for a five-person team at APU. Our multilingual assistant turns a WhatsApp enquiry into a draft quote, using the firm’s pricing rules and asking staff for approval.',
    tools: 'TanStack Start, TypeScript, Hono, PostgreSQL',
    repo: 'quora-chat',
    demo: ['Watch demo', 'https://youtu.be/V8LL5Kc8StU'],
    images: [
      image(
        'work/quora-chat.webp',
        1728,
        972,
        'Quora Chat demo with a simulated WhatsApp conversation beside the firm’s quotation inbox',
        'Customer and staff views',
      ),
      image(
        'events/sdc.webp',
        2000,
        1414,
        'Wong Jia Sen’s SDC Hackathon 2026 certificate of participation',
        'SDC · Preliminary round',
      ),
    ],
    notes: [
      [
        'From enquiry to quote',
        'A customer can describe the job in a message. The assistant uses the business’s pricing rules to draft a quote for the staff inbox.',
      ],
      [
        'The handover',
        'Staff review the draft before it goes out. PostgreSQL keeps the enquiry and approval connected to the quote. The recorded demo uses a simulated WhatsApp interface and sample businesses.',
      ],
    ],
  },
  {
    id: 'grocerly',
    category: 'university-projects',
    name: 'Grocerly',
    type: 'Grocery delivery',
    label: 'University · Mobile app',
    summary:
      'What happens when a grocery order reaches an empty shelf? In Grocerly, the packer can offer a substitute and the shopper can approve the price change before packing continues.',
    tools: 'Flutter, Dart, Firebase, Cloud Firestore',
    repo: 'mae_assignment',
    demo: [
      'Watch walkthrough',
      'https://github.com/jasonwong1025/mae_assignment/blob/main/docs/e2e/01_customer_journey.mp4',
    ],
    images: [
      grocery(
        'welcome',
        'Grocerly’s welcome screen offering delivery or collection',
        'Shopping close to home',
      ),
      grocery(
        'checkout',
        'Delivery and self-pickup choices with a delivery fee and order total',
        'Choosing delivery or pickup',
      ),
      grocery(
        'replacement',
        'Customer receipt with a replacement item and the remaining balance',
        'A change to the order',
      ),
      grocery(
        'packing',
        'Packer’s checklist showing the accepted replacement before marking the order ready',
        'The packer’s checklist',
      ),
    ],
    notes: [
      [
        'A basket that survives a restart',
        'Customers can leave the app and return to a saved basket. At checkout, the order total reflects their choice of delivery or collection.',
      ],
      [
        'One order, two views',
        'An administrator assigns the order to a packer. The staff view and the customer app use the same Firestore data, so a change on the shop floor can reach the shopper.',
      ],
      [
        'When an item runs out',
        'The packer proposes a replacement. The shopper sees the price difference and can accept it or remove the item. The packer then checks off the updated list and marks it ready.',
      ],
      [
        'Testing the handover',
        'The screens here come from separate Android test runs covering checkout, staff assignment and substitutions with the Firebase emulators.',
      ],
    ],
  },
  {
    id: 'beacon',
    category: 'side-projects',
    name: 'Beacon',
    type: 'Chrome extension',
    summary:
      'I built Beacon to keep YouTube tutorials within reach during a focus session. I can search and watch videos, but opening Shorts triggers a warning. Browsing reports stay in Chrome.',
    tools: 'TypeScript, React, Tailwind CSS',
    repo: 'beacon',
    images: [
      image(
        'work/beacon.jpg',
        1024,
        579,
        'Beacon’s focus settings for YouTube and Reddit',
        'Rules for individual sites',
      ),
      image(
        'work/beacon/session.webp',
        1024,
        575,
        'Goal, session type and timer controls in the Beacon popup',
        'Starting a 50-minute session',
      ),
    ],
    notes: [
      [
        'Starting a session',
        'I set a goal and duration directly in the Chrome popup. The timer and site rules work together during the session.',
      ],
      [
        'Keeping the useful parts',
        'The rules distinguish between pages on the same site. I can look up a tutorial while keeping the Shorts feed behind a warning.',
      ],
    ],
  },
  {
    id: 'screenblur',
    category: 'side-projects',
    name: 'ScreenBlur',
    type: 'macOS app',
    summary:
      'When I share my screen, I can hide part of a window from the audience and still read it myself. The blur follows the window when I move it and disappears when I switch tabs.',
    tools: 'Swift, AppKit, ScreenCaptureKit, Vision',
    repo: 'screen-blur',
    notes: [
      [
        'Draw a region',
        'Control + Shift + N lets me mark a region within a window. Moving the window keeps the blur aligned with the content.',
      ],
      [
        'Choose who sees it',
        'Control + Shift + V switches to viewer-only mode. I keep a clear local view while the audience sees a masked region.',
      ],
      [
        'During a demo',
        'Holding Control + Option lets me peek. Control + Shift + F applies a full-screen blur.',
      ],
    ],
  },
  {
    id: 'nextgen-fitness',
    category: 'university-projects',
    name: 'NextGen Fitness',
    type: 'Diploma capstone',
    summary:
      'Our fitness app recognises meals from photos, suggests workouts and finds nearby grocery shops. I worked on the Flutter app and Flask backend, including the recommendation tools and local storage.',
    tools: 'Flutter, Flask, SQLite, Gemini, Google Maps',
    repo: 'capstone',
    notes: [
      [
        'Logging a meal',
        'A user can photograph a meal or describe it by voice. The app keeps a history so they can revisit earlier entries.',
      ],
      [
        'Planning the next step',
        'I integrated Gemini for personalised suggestions and chatbot guidance, and Google Maps for finding nearby grocery shops.',
      ],
      [
        'Behind the app',
        'The Flutter client connects to a Flask API. I worked on SQLite persistence, authentication and an admin dashboard for monitoring the system.',
      ],
    ],
  },
  {
    id: 'apu-asc',
    category: 'university-projects',
    name: 'APU Auto Centre',
    type: 'Desktop app',
    summary:
      'This desktop app models the APU Automotive Service Centre. Customers can book a service and check their vehicle’s history. Staff see different tools depending on their role.',
    tools: 'Java, Swing, JavaMail',
    repo: 'oodj-apuasc',
    notes: [
      [
        'Making a booking',
        'Customers register a vehicle, choose a service and book a visit. Previous jobs are available in their vehicle history.',
      ],
      [
        'At the service centre',
        'Counter staff handle appointments and payments. Technicians open their assigned jobs and leave feedback on the work.',
      ],
      [
        'Managing the workshop',
        'The manager’s dashboard brings service prices and reporting together, separate from the day-to-day queue.',
      ],
    ],
  },
  {
    id: 'print-signage',
    category: 'client-work',
    name: 'Print & signage',
    type: 'Production software',
    role: 'System architect & full-stack developer · Private client',
    summary:
      'A worker scans a barcode and the next team sees the job on their board. I designed and built the twelve-stage workflow behind those handoffs, with an audit trail across three warehouses and one office.',
    tools: 'Laravel, MySQL, React, WebSockets',
    notes: [
      [
        'Following a job',
        'I modelled each job as a sequence of twelve states, from production through printing, finishing, quality control and packing.',
      ],
      [
        'One scan on the floor',
        'Workers move items forward by scanning a barcode. A WebSocket update puts the new status on the next team’s Kanban board.',
      ],
      [
        'Across four locations',
        'Each handover leaves a record so teams in three warehouses and one office can follow a job across locations.',
      ],
    ],
  },
  {
    id: 'document-scanner',
    category: 'client-work',
    name: 'Document scanner',
    type: 'iOS & Android',
    role: 'Mobile developer · CodeSpace AI Technology',
    summary:
      'I built a mobile document scanner for CodeSpace and took it through release on both the App Store and Google Play.',
    tools: 'React Native, Expo',
    notes: [
      [
        'The mobile build',
        'I used React Native and Expo to build the document scanner for iOS and Android.',
      ],
      [
        'Publishing',
        'My work continued through deployment. I shipped the iOS build to the App Store and the Android build to Google Play.',
      ],
    ],
  },
];
