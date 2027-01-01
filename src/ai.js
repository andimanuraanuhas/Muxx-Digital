// Gemini AI Integration Service
// Can use Google Gemini API or intelligent context fallback for instant demonstration

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

const COMPANY_CONTEXT = `
You are the AI assistant for "MUXX Digital", a Sri Lanka-based creative and technology startup founded by Manura Anuhas.
Our services:
1. Graphic Design: Logo creation, brand identities, corporate guidelines, export packaging, social campaigns, and concert/event posters.
2. Video Editing: Promotional reels, commercial edits, color grading, motion graphics, LED screen visuals, and podcast post-production.
3. Web Development: Responsive business websites, multi-page platforms, full-stack applications, custom dashboards, REST APIs, and cloud deployment.
4. UI/UX Design: Web and mobile interfaces, wireframes, prototypes, design systems, and dark/light UI experiences.
5. Videography: On-location filming, multi-camera podcast shooting, live event and concert coverage, and commercial shoots.
Location: No. 26, Rividewgama, Panadura, Sri Lanka.
Official email: info.muxxdigital@gmail.com.
Phone/WhatsApp: +94 77 296 4020.

Tone: Friendly, professional, confident, modern, helpful.
Respond succinctly in clean markdown.
`;

const CUSTOMER_REPLY_STYLE = `
For customer replies, identify the language, script, formality, warmth, and level of detail from the customer's message.
Reply naturally in that same language and script: use Sinhala script for Sinhala-script messages, Latinized Sinhala (Singlish) for romanized Sinhala messages, Tamil script for Tamil messages, and English for English messages. For mixed-language messages, follow the dominant language and preserve natural code-switching.
Match the customer's level of formality and answer length without copying rude language. Stay friendly and professional, and never guess facts that are not in the company context.
Do not add a Contact page link to every reply. Recommend a website page only when it directly helps answer the customer's request: use /pricing for rates, packages, or custom quotation requests; /services for service details; and /contact only when they ask how to contact the team or need to send a project brief. For custom quotations, direct them to the Pricing & Packages page and explain that they can use its “Request Custom Quote” option; do not imply the website automatically calculates a final custom quote. Use a concise markdown link for a relevant page so the chat can show it as a button. Use only these public routes: /services, /pricing, /portfolio, /about, /contact, /privacy, /account, /client-dashboard, and /checkout.
`;

const CUSTOMER_REPLIES = {
  en: {
    hello: "Hello! 👋 Welcome to **MUXX Digital**. How can we help with your next idea?",
    quote: "To request a custom quote, visit our [Pricing & Packages page](/pricing) and choose “Request Custom Quote.” You can also select a package or service there to start a request.",
    pricing: "You can compare our current rates and packages on the [Pricing & Packages page](/pricing).",
    services: "At **MUXX Digital**, we offer Graphic Design, Video Editing, Web Development, UI/UX Design, Videography, and Photography. See the details on our [Services page](/services). Which service are you interested in?",
    contact: "Reach MUXX Digital at **info.muxxdigital@gmail.com** or call/WhatsApp **+94 77 296 4020**. You can also use our [Contact page](/contact).",
    general: "Thanks for reaching out to **MUXX Digital**! Tell me a little more about what you need, and I'll point you in the right direction.",
  },
  si: {
    hello: "ආයුබෝවන්! 👋 **MUXX Digital** වෙත සාදරයෙන් පිළිගන්නවා. ඔබට උදව් කරන්න ඕනේ මොකක් ගැනද?",
    quote: "Custom quote එකක් ඉල්ලන්න [Pricing & Packages page](/pricing) එකට ගිහින් “Request Custom Quote” තෝරන්න. එතැනින් package එකක් හෝ service එකක් තෝරලා request එකක් දාන්නත් පුළුවන්.",
    pricing: "අපේ දැනට තියෙන rates සහ packages [Pricing & Packages page](/pricing) එකෙන් බලන්න පුළුවන්.",
    services: "**MUXX Digital** වෙතින් Graphic Design, Video Editing, Web Development, UI/UX Design, Videography සහ Photography සේවා ලබාගන්න පුළුවන්. විස්තර [Services page](/services) එකෙන් බලන්න. ඔබට අවශ්‍ය සේවාව මොකක්ද?",
    contact: "**info.muxxdigital@gmail.com** හරහා හෝ **+94 77 296 4020** අංකයට call/WhatsApp කරලා අපිව සම්බන්ධ කරගන්න. [Contact page](/contact) එකත් භාවිතා කරන්න පුළුවන්.",
    general: "**MUXX Digital** ගැන විමසුවාට ස්තුතියි! ඔබට අවශ්‍ය දේ ගැන තව ටිකක් කියන්න, මම සුදුසු විදිහට උදව් කරන්නම්.",
  },
  singlish: {
    hello: "Ayubowan! 👋 **MUXX Digital** walin oyata kohomada udaw karanna puluwan?",
    quote: "Custom quotation ekak request karanna [Pricing & Packages page](/pricing) ekata gihilla “Request Custom Quote” select karanna. Package/service ekak thoragena request ekakuth danna puluwan.",
    pricing: "Api denata offer karana rates saha packages [Pricing & Packages page](/pricing) eken balanna puluwan.",
    services: "**MUXX Digital** walin Graphic Design, Video Editing, Web Development, UI/UX Design, Videography saha Photography services karanawa. Details [Services page](/services) eken balanna. Oyata ona service eka mokakda?",
    contact: "**info.muxxdigital@gmail.com** eken hari **+94 77 296 4020** number ekata call/WhatsApp karala apita katha karanna. [Contact page](/contact) ekath use karanna puluwan.",
    general: "**MUXX Digital** ekata message kalata sthuthi! Oyata ona de gana thawath poddak kiyanna, mama hariyata udaw karannam.",
  },
  ta: {
    hello: "வணக்கம்! 👋 **MUXX Digital**-க்கு வரவேற்கிறோம். உங்களுக்கு எப்படி உதவலாம்?",
    quote: "தனிப்பயன் விலைப்புள்ளி கோர, [Pricing & Packages page](/pricing) பக்கத்திற்குச் சென்று “Request Custom Quote” என்பதைத் தேர்ந்தெடுக்கவும். அங்கே ஒரு package அல்லது service-ஐத் தேர்ந்தெடுத்து request செய்யலாம்.",
    pricing: "எங்கள் தற்போதைய rates மற்றும் packages-ஐ [Pricing & Packages page](/pricing) பக்கத்தில் பார்க்கலாம்.",
    services: "**MUXX Digital**-ல் Graphic Design, Video Editing, Web Development, UI/UX Design, Videography மற்றும் Photography சேவைகள் உள்ளன. விவரங்களை [Services page](/services) பக்கத்தில் பார்க்கலாம். உங்களுக்கு எந்தச் சேவை தேவை?",
    contact: "**info.muxxdigital@gmail.com**-க்கு மின்னஞ்சல் செய்யலாம் அல்லது **+94 77 296 4020** என்ற எண்ணிற்கு call/WhatsApp செய்யலாம். [Contact page](/contact)-யையும் பயன்படுத்தலாம்.",
    general: "**MUXX Digital**-ஐ தொடர்பு கொண்டதற்கு நன்றி! உங்களுக்கு என்ன தேவை என்பதை இன்னும் கொஞ்சம் சொல்லுங்கள்; அதற்கேற்ப உதவுகிறேன்.",
  },
};

function detectCustomerLanguage(prompt) {
  if (/[\u0D80-\u0DFF]/.test(prompt)) return "si";
  if (/[\u0B80-\u0BFF]/.test(prompt)) return "ta";
  if (/\b(kohomada|ayubowan|mokak|mokada|wada|wade|karanna|karanawada|puluwan|kiyada|ganna|denawada|oyata|oyage|mage|hari|nadda|thiyenawa|thiyenawada|eka|ekata|ekak|hadanna|ona|one)\b/i.test(prompt)) {
    return "singlish";
  }
  return "en";
}

function detectCustomerIntent(prompt) {
  if (/(quote|quotation|estimate|proposal|කෝටේෂන්|මිල\s*ගණන්|விலைப்புள்ளி|மேற்கோள்)/i.test(prompt)) return "quote";
  if (/(price|pricing|cost|rate|budget|kiyada|ganan|gaana|මිල|කීයද|ගණන්|ගාණ|මුදල්|விலை|செலவு|செலவாக|எவ்வளவு|கட்டணம்|பணம்)/i.test(prompt)) return "pricing";
  if (/(service|services|offer|wada|wade|karanawada|සේවා|සේවාව|කරන්නේ|කරනවද|මොනවද|சேவை|சேவைகள்|செய்கிறீர்கள்|செய்வீர்கள்)/i.test(prompt)) return "services";
  if (/(contact|hire|reach|whatsapp|email|call|phone|number|සම්බන්ධ|අමතන්න|දුරකථන|කතා කරන්න|தொடர்பு|அழைக்க|மின்னஞ்சல்|தொலைபேசி|வாட்ஸ்அப்)/i.test(prompt)) return "contact";
  if (/(hello|hi|hey|kohomada|ayubowan|vanakkam|ආයුබෝවන්|හෙලෝ|කොහොමද|வணக்கம்)/i.test(prompt)) return "hello";
  return "general";
}

export function getCustomerFallback(prompt) {
  const language = detectCustomerLanguage(prompt);
  const intent = detectCustomerIntent(prompt);
  return CUSTOMER_REPLIES[language][intent];
}

export async function askGemini(prompt, role = "customer") {
  if (GEMINI_API_KEY && GEMINI_API_KEY !== "demo-key") {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `${COMPANY_CONTEXT}\nRole mode: ${role}\n${role === "customer" ? CUSTOMER_REPLY_STYLE : ""}\nCustomer question/request: ${prompt}`,
                  }
                ]
              }
            ]
          })
        }
      );
      const data = await response.json();
      if (!response.ok) {
        console.warn("Gemini API request failed:", response.status, data.error?.message || response.statusText);
      }
      if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }
    } catch (err) {
      console.warn("Gemini API call failed, using intelligent built-in agent", err);
    }
  }

  // Built-in intelligent assistant simulation when API key not yet entered
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (role === "admin") {
    const lower = prompt.toLowerCase();
    if (lower.includes("idea") || lower.includes("suggest")) {
      return `### 💡 Creative Project Concept:
1. **Interactive Showcase**: Build a 3D glass-effect mockup section with live video preview hover states.
2. **Dynamic Client Portal**: Provide clients real-time progress sliders and asset download links.
3. **Instagram Grid Campaign**: 9-post seamless carousel promoting MUXX Digital's video editing portfolio with neon purple accents.`;
    }
    if (lower.includes("proposal") || lower.includes("quote")) {
      return `### 📄 Proposed Project Scope:
- **Phase 1 (Discovery & Moodboard)**: 3 Days
- **Phase 2 (Design & Prototyping)**: 5 Days
- **Phase 3 (Review & Iterations)**: 2 Rounds
- **Estimated Budget**: $450 - $850 depending on add-on motion assets.`;
    }
    if (lower.includes("task") || lower.includes("schedule")) {
      return `### 📅 Smart Schedule Breakdown:
- **Priority 1**: Finalize Brand Guideline export for TechVision (Due tomorrow)
- **Priority 2**: Send rough cut video draft to Urban Fashion client
- **Reminder**: Client check-in call booked for 3:30 PM.`;
    }
    return `### 🤖 Muxx Admin AI Insight:
I've analyzed your workflow. Your design turnaround average is **2.4 days**, and video pipeline is currently at 80% capacity. Would you like me to draft a quick project roadmap or client follow-up email?`;
  }

  return getCustomerFallback(prompt);
}
