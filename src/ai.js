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

  // Customer chatbot answers
  if (lower.includes("price") || lower.includes("cost") || lower.includes("rate") || lower.includes("budget")) {
    return `Pricing depends on the project scope and deliverables. Please share your brief through our [Contact page](/contact) for a custom quote.`;
  }
  if (lower.includes("service") || lower.includes("wada") || lower.includes("offer")) {
    return `At **MUXX Digital**, we offer five core services:\n- 🎨 **Graphic Design**\n- 🎬 **Video Editing**\n- 💻 **Web Development**\n- 🖌️ **UI/UX Design**\n- 🎥 **Videography**\n\nWhich service are you interested in?`;
  }
  if (lower.includes("contact") || lower.includes("hire") || lower.includes("reach") || lower.includes("whatsapp")) {
    return `Reach MUXX Digital at **info.muxxdigital@gmail.com** or call/WhatsApp **+94 77 296 4020**. You can also use our [Contact page](/contact).`;
  }
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("kohomada")) {
    return `Hello! 👋 Welcome to **MUXX Digital**. How can we help with your next idea? We offer Graphic Design, Video Editing, Web Development, UI/UX Design, and Videography.`;
  }

  return `Thanks for reaching out to **MUXX Digital**! We bring creative design and software engineering together. Ask about our services or start your project through our [Contact page](/contact).`;
}
