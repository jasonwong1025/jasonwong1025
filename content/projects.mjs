// Add one record to the appropriate group. Only the curated IDs below enter
// the 3D scroll. The rest remain searchable and get their own URLs.
export const selected = ['gammashield', 'quora-chat', 'grocerly'];

export const categories = [
  { id: 'client-work', name: 'In Production', plate: 'delphinus', sign: 'Delphinus' },
  { id: 'hackathons', name: 'Hackathons', plate: 'leo', sign: 'Leo' },
  { id: 'university-projects', name: 'University', plate: 'ursa-major', sign: 'Ursa Major' },
  { id: 'side-projects', name: 'Side & mini projects', plate: 'cygnus', sign: 'Cygnus' },
  { id: 'minigames', name: 'Minigames', plate: 'pegasus', sign: 'Pegasus' },
];

function image(src, width, height, alt, title) {
  return { src, width, height, alt, title };
}
const scanner = (file, alt, title) =>
  image('work/document-scanner/' + file + '.webp', 1080, 2337, alt, title);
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
    youtube: 'eoeE9Dvcnls',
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
    youtube: 'V8LL5Kc8StU',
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
    images: [
      image(
        'work/screenblur/shared.webp',
        1536,
        960,
        'ScreenBlur demo on GammaShield with the price and trade fields blurred',
        'Shared view · Blur',
      ),
      image(
        'work/gammashield.webp',
        1536,
        960,
        'The same GammaShield dashboard without masking',
        'Local view · Original',
      ),
      image(
        'work/screenblur/hidden.webp',
        1536,
        960,
        'Solid masks covering both regions on GammaShield',
        'Shared view · Solid cover',
      ),
    ],
    notes: [
      [
        'Draw a region',
        'Control + Shift + N lets me mark a region within a window. Moving the window keeps the blur aligned with the content.',
      ],
      [
        'Choose who sees it',
        'Control + Shift + V switches to viewer-only mode. The demo above uses GammaShield to show what I see locally and what the audience sees with blur or solid masking.',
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
    images: [
      image(
        'work/nextgen-fitness/meals.webp',
        824,
        1784,
        'Ingredient matches for broccoli, chicken breast and brown rice',
        'Meal recommendations',
      ),
      image(
        'work/nextgen-fitness/exercise.webp',
        824,
        1784,
        'Exercise library with difficulty levels and training categories',
        'Choosing an exercise',
      ),
      image(
        'work/nextgen-fitness/coach.webp',
        824,
        1784,
        'AI Coach welcomes questions about workouts and diet by text or voice',
        'AI Coach',
      ),
      image(
        'work/nextgen-fitness/recipe.webp',
        824,
        1784,
        'Grilled Chicken Bowl ingredients, cooking instructions and nutrition breakdown',
        'Recipe and nutrition',
      ),
      image(
        'work/nextgen-fitness/training.webp',
        824,
        1784,
        'Workout planner with equipment, muscle group and duration controls',
        'Building a workout plan',
      ),
      image(
        'work/nextgen-fitness/diet.webp',
        824,
        1784,
        'Dietary goals, allergy settings and ingredient preferences',
        'Personalising a diet plan',
      ),
      image(
        'work/nextgen-fitness/logging.webp',
        824,
        1784,
        'Meal log form for breakfast with calories and notes',
        'Logging a meal',
      ),
    ],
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
    images: [
      image(
        'work/apu-asc/dashboard.webp',
        1792,
        1225,
        'Manager dashboard with sample bookings and technician assignments',
        'Workshop dashboard',
      ),
      image(
        'work/apu-asc/services.webp',
        1792,
        896,
        'Service list with prices in ringgit and category filters',
        'Service catalogue',
      ),
      image(
        'work/apu-asc/categories.webp',
        1792,
        714,
        'Manager view of service categories',
        'Service categories',
      ),
    ],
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
    name: 'CodeSpace OCR Scanner',
    type: 'iOS & Android',
    role: 'Mobile developer · CodeSpace AI Technology',
    summary:
      'I built and shipped CodeSpace’s document scanner for iOS and Android. It turns phone photos into scans and sends them to CodeSpace OCR Cloud for text recognition.',
    tools: 'React Native, Expo',
    stores: {
      android: 'https://play.google.com/store/apps/details?id=com.codespace.ai.ocrmobileapp&hl=en',
      ios: 'https://apps.apple.com/us/app/codespace-ai-ocr-scanner/id6760249536',
    },
    images: [
      scanner(
        'capture',
        'The camera highlights the edges of a receipt on a table',
        'Detecting the receipt',
      ),
      scanner(
        'filters',
        'Receipt preview with colour, grayscale, black and white, and photo options',
        'Choosing a filter',
      ),
      scanner(
        'claim',
        'A scanned receipt in the claim folder with the option to add another scan',
        'Building a batch',
      ),
      scanner('review', 'Full-page view of the saved receipt', 'Reviewing the saved scan'),
      scanner('folders', 'CodeSpace file browser with a folder and a search field', 'Finding a document'),
    ],
    notes: [
      [
        'From camera to scan',
        'The camera highlights the receipt before capture. You can crop, rotate or change the contrast, then check the result before saving.',
      ],
      [
        'Keeping receipts together',
        'Choose a folder for a claim and add receipts to the same batch. Search across folders and files when you need to find a scan later.',
      ],
    ],
  },
  {
    id: 'lumo',
    category: 'minigames',
    name: 'LUMO',
    type: 'The Christmas Railway',
    label: 'The Christmas Railway · Chapter I',
    summary:
      'It’s Christmas Eve, 1987. The mountain line has reopened after twenty years. Stoke the fire, drive Engine No. 25 across Frostwater Bridge and bring the lights back to Pinewood.',
    tools: 'Three.js, Blender, Web Audio',
    role: 'Desktop browser · Keyboard and mouse · WebGL 2',
    repo: 'LUMO',
    demo: ['Play game', 'https://lumo.jasonwong.top/'],
    images: [
      image(
        'work/lumo/bridge.webp',
        1600,
        900,
        'Engine No. 25 crossing Frostwater Bridge under a full moon',
        'Frostwater Bridge',
      ),
      image(
        'work/lumo/title.jpg',
        1280,
        720,
        'LUMO title screen with the green locomotive at the departure station',
        'The First Departure',
      ),
      image(
        'work/lumo/cab.webp',
        1600,
        900,
        'Brass gauges, red valves and the glow of the firebox inside the cab',
        'At the controls',
      ),
      image(
        'work/lumo/bell.webp',
        1600,
        900,
        'View over the locomotive towards an echo bell above the frozen lake',
        'The second echo bell',
      ),
      image(
        'work/lumo/pinewood.webp',
        1600,
        900,
        'The Christmas tree and station windows lit up beside the train at Pinewood',
        'Pinewood lights up',
      ),
    ],
    notes: [
      [
        'Driving the train',
        'I built a 1.2 km railway in Three.js. Press F to add coal, W and S to adjust the throttle, and Space to brake. Watch the stopping distance as you approach the platform.',
      ],
      [
        'Three ways to ride',
        'I modelled the locomotive and village in Blender. Press C to switch between the cab, chase and trackside cameras. Drag to look around as the train moves.',
      ],
      [
        'Listen for the bells',
        'Sound the whistle with H to clear the red signal. There are three optional echo bells along the route. Answer all three to unlock a message from Grandpa.',
      ],
      [
        'A score in two parts',
        'I wrote The Midnight Line for the journey and Pinewood Lights for the finale. The game uses Web Audio for the railway sounds and bundles both tracks, the models and the fonts in one HTML file.',
      ],
    ],
  },
];
