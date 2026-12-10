export const PRICE = 1499;
export const SUPPORT_EMAIL = "hello@relytask.com";
export const TIME_OS = "20–30 min";
export const TIME_MANUAL = "2–3 hours";
export const DAILY = "10–15";

export type Reel = {
  slug: string;
  brand: string;
  industry: string;
  style: string;
  landscape?: boolean;
};

// Real client reels, all edited with this system (clients approved showing them).
export const reels: Reel[] = [
  { slug: "supplement-chai-vs-creatine", brand: "BRN", industry: "Supplements", style: "Kinetic UGC" },
  { slug: "ayurveda-breaking-news", brand: "Vedamrit", industry: "Ayurveda", style: "Breaking-news ad" },
  { slug: "fashion-3d-edit", brand: "B2B Store", industry: "Fashion", style: "3D type" },
  { slug: "supplement-ashwa", brand: "BRN", industry: "Supplements", style: "Motion graphics" },
  { slug: "network-architect", brand: "BNI Sangam", industry: "Business network", style: "Member film" },
  { slug: "skincare-facewash", brand: "FemZou", industry: "Skincare D2C", style: "Product hero" },
  { slug: "creator-story", brand: "Shivam Bhandari", industry: "Personal brand", style: "Story reel" },
  { slug: "supplement-multi24", brand: "BRN", industry: "Supplements", style: "UI graphics" },
  { slug: "ayurveda-glow-up", brand: "Vedamrit", industry: "Ayurveda", style: "Magazine edit" },
  { slug: "network-without-category", brand: "BNI Sangam", industry: "Business network", style: "Kinetic stickers" },
  { slug: "fashion-3d-type", brand: "B2B Store", industry: "Fashion", style: "3D type" },
  { slug: "haircare-serum", brand: "FemZou", industry: "Haircare D2C", style: "Before / after" },
  { slug: "travel-bali", brand: "Travel Bellz", industry: "Travel agency", style: "Destination titles" },
  { slug: "supplement-howto", brand: "BRN", industry: "Supplements", style: "Product motion" },
  { slug: "wellness-lifestyle", brand: "Happiness Centre", industry: "Wellness clinic", style: "Explainer" },
  { slug: "creator-ai-managers", brand: "Paarth", industry: "Coach / creator", style: "Talking head + UI" },
  { slug: "network-open-categories", brand: "BNI Sangam", industry: "Business network", style: "UI cards" },
  { slug: "fashion-brand-story", brand: "B2B Store", industry: "Wholesale fashion", style: "Founder story" },
  { slug: "supplement-12kg", brand: "BRN", industry: "Supplements", style: "Green-screen ad" },
  { slug: "ayurveda-sales-ad", brand: "Vedamrit", industry: "Ayurveda", style: "Premium serif ad" },
  { slug: "creator-casting", brand: "Shivam Bhandari", industry: "Personal brand", style: "Kinetic stickers" },
  { slug: "fashion-showroom", brand: "B2B Store", industry: "Wholesale fashion", style: "Founder hook" },
];

export const landscapeReels: Reel[] = [
  { slug: "franchise-3d-film", brand: "AdWheeler", industry: "Franchise", style: "3D brand film", landscape: true },
];

export const comparePairs = [
  { id: "haircare", label: "Haircare product", raw: "raw-haircare", final: "haircare-serum", note: "Phone clip → product demo with captions, callouts and music" },
  { id: "supplement", label: "Green screen ad", raw: "raw-supplement", final: "supplement-12kg", note: "Green-screen take → keyed onto a designed set with product graphics and captions" },
  { id: "wellness", label: "Clinic talking head", raw: "raw-wellness", final: "wellness-transformation", note: "Street interview take → story reel with stickers, highlights and SFX" },
];

export const styles = [
  { id: "kinetic", title: "Kinetic", video: "eos-kinetic", len: "20 s", made: "One prompt · Claude cut it on the beat", prompt: "Use the relytask-kinetic skill to turn {{FOOTAGE}} into a 20-second kinetic-typography promo for {{BRAND}}. Cut every word and shot on the beat of an energetic hip-hop track. Mix type styles: word-pop, a slam with camera shake, scale-punch, mask-wipe reveals, outline type, and one word placed behind me using a person cut-out. Show a split-flap counter for the \"3 hours vs 20 minutes\" line. Palette: black, off-white paper and one accent colour from brand.json. Add a pop, stamp or whoosh on every hit, end on my logo with {{CTA}}, and mix to -14 LUFS." },
  { id: "cinematic", title: "Cinematic", video: "eos-cinematic", len: "30 s", made: "One prompt · speed ramps, grade, letterbox", prompt: "Use the relytask-cinematic skill to turn {{FOOTAGE}} into a 30-second luxury brand film for {{BRAND}} called \"THE RITUAL\". Tell it as a slow morning: wake, light through the curtains, the product in the palm, the ritual, the final look in the mirror. Give it a film look: warm highlights, teal shadows, soft halation, fine grain and a vignette. Add slow push-ins on every shot, two gentle speed ramps, and letterbox bars that slide in for a thin serif title card. Cut on the phrases of a calm sitar track. Use soft whooshes, a riser into the title and quiet foley, with light leaks on only 2–3 transitions. End on {{CTA}} and mix to -14 LUFS." },
  { id: "documentary", title: "Documentary", video: "eos-documentary", len: "60 s", made: "One prompt · researched, sourced, narrated", prompt: "Use the relytask-documentary (cinematic-film) skill to make a 60-second documentary called \"1913: the film that started Indian cinema\", about Dadasaheb Phalke and Raja Harishchandra. Research every fact first and keep source notes; drop anything you can't confirm. Use only public-domain or free archive images from Wikimedia Commons and give me a credits file. Style: dark evidence wall, sepia grade, red string, stamps, big date numbers and a map route from Bombay to London. Calm documentary narration, clean burned-in captions plus an SRT, mixed to -14 LUFS. Deliver 16:9 and 9:16." },
];

export const box = [
  { title: "One-command Setup Kit", value: 2999, body: "Installer for Mac and Windows. Sets up ffmpeg, Node, Python, Remotion, Whisper captions, fonts and your workspace in one go.", tag: "Mac + Windows" },
  { title: "4 signature RelyTask skills", value: 2499, body: "Kinetic, Cinematic, Documentary and House Style. The rules we use on paid client work, written for Claude.", tag: "Our IP" },
  { title: "970-prompt library", value: 3999, body: "61 workflow prompts, 50 hooks, 12 style recipes, 600 industry briefs, 132 caption, effect and look prompts, plus music, repurposing, covers, fix-it and setup. Searchable, fills in your brand.", tag: "100 industries" },
  { title: "Effects, captions & looks", value: 1499, body: "66 effects, 42 caption styles, 24 colour looks and 158 sounds. Every one with a live preview and the exact prompt.", tag: "290 presets" },
  { title: "45+ editing skills & 15 scripts", value: 1999, body: "Captions, motion, colour, beat-sync, logo animation, maps, 3D, the cinematic-film engine, pro mix to −14 LUFS, cut-outs without green screen.", tag: "Vetted" },
  { title: "4 AI agents", value: 999, body: "Researcher → Script writer → Video editor → Publisher. A full content team that runs inside Claude.", tag: "Pipeline" },
  { title: "PDF handbook + dashboard", value: 999, body: "60+ page RelyTask handbook and a members' dashboard with one-click copy and auto-filled brand details.", tag: "Lifetime" },
];
export const boxTotal = box.reduce((a, b) => a + b.value, 0);

export const bonuses = [
  "Freelancer pricing guide: charge ₹3k–15k per reel",
  "30-day content calendar template",
  "Meta ad hook & angle pack (from our live campaigns)",
  "Carousel + thumbnail prompt pack",
  "Hinglish script & caption pack",
];

export const sections = [
  "Brief", "Footage prep", "Hook (0–3 s)", "Cutting & pacing", "Captions", "B-roll & overlays", "Motion graphics",
  "Transitions", "Colour & look", "Music", "Sound design", "CTA & outro", "Mix & export", "Revisions", "Repurpose",
];

export const industryGroups: { group: string; items: string[] }[] = [
  { group: "Real estate & home", items: ["Real estate broker", "Builder / new project", "Interior designer", "Architect", "Home décor store", "Modular kitchen", "Furniture", "Property rentals / PG", "Construction materials", "Home cleaning"] },
  { group: "Health & fitness", items: ["Gym", "Yoga studio", "Personal trainer", "Dietitian", "Physiotherapist", "Dentist", "Skin clinic", "Ayurveda clinic", "Diagnostic lab", "Hospital"] },
  { group: "Beauty & fashion", items: ["Salon", "Bridal makeup artist", "Nail studio", "Skincare D2C", "Haircare D2C", "Clothing boutique", "Ethnic wear", "Streetwear", "Jewellery", "Footwear"] },
  { group: "Food & hospitality", items: ["Restaurant", "Café", "Cloud kitchen", "Bakery / cakes", "Sweet shop", "Hotel", "Resort / homestay", "Banquet hall", "Caterer", "Bar / lounge"] },
  { group: "Education & coaching", items: ["Coaching institute", "School", "Preschool", "Online course creator", "IELTS / study abroad", "Skill institute", "Music academy", "Dance academy", "Driving school", "Tuition teacher"] },
  { group: "Finance & legal", items: ["CA / tax consultant", "Insurance agent", "Mutual fund distributor", "Loan agent", "Stock-market educator", "Lawyer", "Company registration", "Real-estate investment", "Fintech app", "Wealth manager"] },
  { group: "Travel & events", items: ["Travel agency", "Tour operator", "Visa consultant", "Wedding planner", "Event organiser", "Photographer", "DJ", "Decorator", "Car rental", "Adventure sports"] },
  { group: "Retail & products", items: ["Electronics store", "Mobile shop", "Gift shop", "Toy store", "Pet store", "Optician", "Supermarket", "Organic store", "Stationery", "Ayurvedic products"] },
  { group: "B2B & industry", items: ["Manufacturer", "Private-label manufacturer", "Wholesaler", "Exporter", "Logistics", "Packaging", "Industrial equipment", "Solar installer", "IT services", "SaaS"] },
  { group: "Services & creators", items: ["Marketing agency", "Freelancer", "Personal brand / coach", "Doctor's personal brand", "Influencer", "Podcaster", "Car detailing", "Auto dealer", "Business networking chapter", "NGO"] },
];

export const briefTypes = ["Hook reel", "Sales ad", "Testimonial", "Behind the scenes", "Educational tip", "Festival / seasonal"];

export const faqs = [
  { q: "Do I need to know editing or coding?", a: "No. You type what you want in plain English or Hinglish. Claude writes and runs the edit. The handbook walks you through your first reel step by step, with screenshots." },
  { q: "Does it work on Windows?", a: "Yes. The Setup Kit has a Mac installer (Apple Silicon) and a Windows 10/11 installer. On Windows, person cut-outs use a cross-platform AI model instead of Apple's Vision tools; everything else is the same." },
  { q: "Does it work with ChatGPT or other AI tools?", a: "No. Editing OS is built only for Claude. The skills, agents and prompts are written for Claude Code, which can run tools on your computer: ffmpeg, Remotion, Whisper. That is what lets it actually edit the video instead of just describing the edit." },
  { q: "Which Claude plan do I need?", a: "Claude Pro (about $20/month) is enough to start. Heavy users editing many long videos a day may prefer Max. The Claude subscription is paid to Anthropic, not to us." },
  { q: "How many videos can I edit in a day?", a: `${DAILY} finished videos a day is normal for one person once you know the flow. Claude does the cutting, captions, graphics and mix; you review and give notes.` },
  { q: "How long does one reel really take?", a: `Most 20–60 s reels take ${TIME_OS} from raw footage to export, including your revision notes. The same edit by hand takes a skilled editor ${TIME_MANUAL}. Long documentary pieces take longer on both sides.` },
  { q: "What computer do I need?", a: "Mac with Apple Silicon (M1 or newer) or a Windows 10/11 PC. 8 GB RAM minimum, 16 GB recommended. About 10 GB free disk space." },
  { q: "Can I use it for client work?", a: "Yes. Edit for your own brand or for paying clients. The bonus pricing guide shows how freelancers charge ₹3k–15k per reel. You may not resell or share the kit itself." },
  { q: "Does it work in Hindi and other Indian languages?", a: "Yes. Whisper transcribes Hindi, Hinglish and most Indian languages, and the prompts include Hinglish caption rules." },
  { q: "How do I get access after paying?", a: "Instantly. You get a login to the members' dashboard with every prompt ready to copy, plus downloads for the Setup Kit, the PDF handbook and the music & SFX pack." },
  { q: "Do I get updates?", a: "Yes, free for life of the product: new prompts, new industries, new effects and skill updates appear in your dashboard." },
  { q: "Is there a refund?", a: "No. Because the full kit and all prompts are delivered instantly as downloads, all sales are final. If anything doesn't install, email hello@relytask.com and we will help you get it running." },
  { q: "Is this made by Anthropic?", a: "No. RelyTask Editing OS is an independent product by RelyTask. Claude is a product of Anthropic; we are not affiliated with Anthropic." },
  { q: "What if I get stuck?", a: "Email hello@relytask.com. Every request gets a written reply, and the dashboard has fix-it prompts for the 25 most common problems." },
];
