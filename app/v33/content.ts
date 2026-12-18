export const SITE = "https://www.neatr.ai";
export const SIGNUP = "https://book.neatr.ai/auth/signup";
export const UPLOAD_DATE = "2026-07-05";

/* One source of truth: the visible page and the JSON-LD must say the same thing. */
export const FAQ = [
  {
    q: "What is neatr?",
    a: "neatr is online booking software for cleaning and home-service businesses. It gives you a customer booking page, a dispatch board for your team, automated notifications, and payments — in one system.",
  },
  {
    q: "How long does it take to set up neatr?",
    a: "The core setup — categories, spaces, services, pricing, and branding — takes minutes, not weeks. The unedited setup recording on this page runs 1 minute 45 seconds from empty account to a configured business.",
  },
  {
    q: "Can customers book without creating an account?",
    a: "Yes. Customers book as guests: they enter a ZIP code, pick a service and an arrival window, and pay — no account required. The full guest booking in the recording takes 1 minute 7 seconds.",
  },
  {
    q: "How do arrival windows work?",
    a: "Instead of exact times, customers pick a two-hour arrival window. neatr only opens windows your team can actually make, based on each provider's real availability, travel buffers, and existing jobs.",
  },
  {
    q: "Does neatr charge my customers when they book?",
    a: 'No. The card is verified and saved at booking with no charge — you charge after the job is done. Customers see "No payment due today" at checkout.',
  },
  {
    q: "How do I get started with neatr?",
    a: "Sign up at book.neatr.ai/auth/signup and verify your email with a one-time code (no password needed). Then you name your business — that name becomes your own booking address, like sparkle-cleaning.neatr.ai, checked for availability as you type — and your booking page goes live. The core setup takes about two minutes.",
  },
  {
    q: "How much does neatr cost?",
    a: "Plans are based on completed bookings: Starter is $99/month with 100 bookings included ($1.20 per extra booking), Growth is $199/month with 250 included ($0.75 each after), and Pro is $399/month with 500 included ($0.50 each after). A booking counts once it's marked completed, however many cleaners worked it; pending, canceled and no-show bookings don't count. There's no percentage fee on your customer payments. Prices are in USD, billed monthly.",
  },
  {
    q: "Do I need a credit card to start?",
    a: "Not to create your account. You sign up with just your email and a one-time code, then set up your services and your booking page at your own address. Plans are billed monthly, in advance.",
  },
];

export const VIDEOS = [
  {
    key: "setup",
    label: "Control Center",
    time: "0:48",
    name: "See every job, crew and request in the neatr Control Center in 48 seconds",
    description: "Screen recording on a demo company: the Control Center shows who needs you now, who is on site, and every request with its full record, on a timeline, a map and a table.",
    webm: "https://cdn.neatr.ai/assets/videos/05-control-center.webm",
    src: "https://cdn.neatr.ai/assets/videos/05-control-center.mp4",
    poster: "https://cdn.neatr.ai/assets/videos/poster-05.jpg",
    duration: "PT48S",
  },
  {
    key: "form-builder",
    label: "Customize your form",
    time: "1:10",
    name: "Customize your booking form on neatr in 1:10",
    description: "Screen recording on a demo company: an owner adds a custom question to the booking form, drags it into place, and publishes — then a customer answers it on the live form and the quote updates.",
    webm: "https://cdn.neatr.ai/assets/videos/06-form-builder-demo.webm",
    src: "https://cdn.neatr.ai/assets/videos/06-form-builder-demo.mp4",
    poster: "https://cdn.neatr.ai/assets/videos/poster-06.jpg",
    duration: "PT1M10S",
  },
  {
    key: "booking",
    label: "Customer books",
    time: "1:03",
    name: "A customer books a cleaning on neatr in 1:03",
    description: "Screen recording on a demo company: a guest customer checks their ZIP, picks a service and arrival window, and gets a confirmed booking.",
    webm: "https://cdn.neatr.ai/assets/videos/07-customer-booking-demo.webm",
    src: "https://cdn.neatr.ai/assets/videos/07-customer-booking-demo.mp4",
    poster: "https://cdn.neatr.ai/assets/videos/poster-07.jpg",
    duration: "PT1M3S",
  },
];
