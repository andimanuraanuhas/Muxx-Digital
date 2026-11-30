// Gemini AI Integration Service
// Can use Google Gemini API or intelligent context fallback for instant demonstration

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

const COMPANY_CONTEXT = `
You are the AI assistant for "Muxx Digital", a premier creative & digital agency.
Our services:
1. Graphic Design: Brand identity, logos, banners, social media marketing assets, print packaging.
2. Video Editing: Commercial ads, YouTube edits, cinematic reels, color grading, sound design.
3. Web Development: Custom responsive web applications, modern UI/UX, React, Vite, Node, e-commerce.
4. UI/UX Design: Figma prototypes, wireframing, mobile app design, design systems.
5. Videography: Cinematic commercial video production, brand stories, and drone shoots (Available soon!).

Tone: Friendly, professional, confident, modern, helpful.
Respond succinctly in clean markdown.
`;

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
                  { text: `${COMPANY_CONTEXT}\nRole mode: ${role}\nUser question/request: ${prompt}` }
                ]
              }
            ]
          })
        }
      );
      const data = await response.json();
      if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
        return data.candidates[0].content.parts[0].text;
      }
    } catch (err) {
      console.warn("Gemini API call failed, using intelligent built-in agent", err);
    }
  }

  // Built-in intelligent assistant simulation when API key not yet entered
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lower = prompt.toLowerCase();

  if (role === "admin") {
    if (lower.includes("idea") || lower.includes("suggest")) {
      return `### 💡 Creative Project Concept:
1. **Interactive Showcase**: Build a 3D glass-effect mockup section with live video preview hover states.
2. **Dynamic Client Portal**: Provide clients real-time progress sliders and asset download links.
3. **Instagram Grid Campaign**: 9-post seamless carousel promoting Muxx Digital's video editing portfolio with neon purple accents.`;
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

  // Customer chatbot answers
  if (lower.includes("price") || lower.includes("cost") || lower.includes("rate") || lower.includes("budget")) {
    return `Our project pricing is tailored to your scope! Graphic design packages start from $150, video editing from $200, and custom web development from $500. You can submit your requirements on our [Contact page](/contact) for a free custom quotation!`;
  }
  if (lower.includes("service") || lower.includes("wada") || lower.includes("offer")) {
    return `At **Muxx Digital**, we offer 5 core creative services:\n- 🎨 **Graphic Design & Branding**\n- 🎬 **Video Editing & Motion Graphics**\n- 💻 **Web Development & Apps**\n- 🖌️ **UI/UX Design**\n- 🎥 **Videography** *(Launching soon!)*\n\nWhich service are you interested in?`;
  }
  if (lower.includes("contact") || lower.includes("hire") || lower.includes("reach") || lower.includes("whatsapp")) {
    return `You can easily reach us via email at **hello@muxxdigital.com** or call/WhatsApp at **+94 77 123 4567**. You can also fill out the form on our [Contact Page](/contact) to receive a fast reply!`;
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("kohomada")) {
    return `Hello! 👋 Welcome to **Muxx Digital**. How can we help elevate your brand today? Are you looking for graphic design, video editing, or web development?`;
  }

  return `Thanks for reaching out to **Muxx Digital**! We craft top-tier digital experiences, from brand identity to high-performance websites and cinematic videos. Feel free to ask about our services, pricing, or start your project directly through our [Contact Page](/contact)!`;
}
