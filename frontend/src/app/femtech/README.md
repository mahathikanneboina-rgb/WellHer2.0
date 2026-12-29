# FemTech Module (Owner: Developer 2)

This folder is reserved for **Developer 2** working on the `feature/femtech` branch.

## Integration Contract (Phase 11)

- Use the shared **MongoDB connection** (`@/lib/mongodb`) — do not create a second database client.
- Use the shared **Auth.js session** (`@/lib/auth`) — do not create a duplicate auth system or user collection.
- Always derive `userId` from the authenticated server session, never from request body/query params.
- Return standard JSON envelopes from API routes under `src/app/api/femtech/`:
  - Success: `{ "success": true, "data": {}, "message": "Operation completed" }`
  - Error: `{ "success": false, "message": "Something went wrong" }`
- Keep FemTech UI components inside `src/components/femtech/` and pages inside `src/app/femtech/`.
- Keep FemTech Mongoose models and types isolated in their own files (e.g. `src/models/femtech*` or `src/types/femtech.ts`) to avoid merge conflicts with NutriTech and Mental Wellbeing.
- Reuse shared WellHer design tokens, Navbar, and Footer; keep CyclHer's module navigation in its FemTech-owned shell without replacing the shared app navigation.

## CyclHer routes

- `/femtech` — CyclHer overview, quick links, educational discovery, and life-stage preview.
- `/femtech/calendar` — authenticated cycle calendar.
- `/femtech/symptoms` — authenticated symptom journal.
- `/femtech/hormones` — authenticated cycle, hormone, myth-versus-fact, and language learning space.
- `/femtech/insights` — authenticated monthly summaries.
- `/femtech/life-stages` — multilingual overview and connected journey across seven life stages.
- `/femtech/life-stages/[stage]` — interactive, sourced learning guide for an individual stage, including the pregnancy trimester timeline.

The FemTech-only responsive shell lives in `src/components/femtech/FemtechShell.tsx`. Life-stage content is educational and does not store personal health information. Its English, Telugu, and Hindi preference is stored locally under a Life Stages-specific key. Seven locally stored Pexels photographs provide realistic, distinct visuals for the stage cards and details; cards retain a subtle hover zoom.

### Life-stage photo sources

The photographs are downloaded from Pexels and served locally from `public/femtech/life-stages/` for reliable loading. Pexels photos are free to use under the [Pexels License](https://www.pexels.com/license/); attribution is not required. Source pages:

- Childhood — [Pexels photo 6437813](https://www.pexels.com/photo/focused-black-child-studying-colorful-pictures-in-book-at-home-6437813/)
- Puberty — [Pexels photo 19065782](https://www.pexels.com/photo/girl-with-a-handful-of-dried-reeds-19065782/)
- Young adulthood — [Pexels photo 34708232](https://www.pexels.com/photo/young-woman-in-nature-with-greenery-34708232/)
- Reproductive years — [Pexels photo 9385076](https://www.pexels.com/photo/woman-in-white-button-up-shirt-9385076/)
- Pregnancy — [Pexels photo 15112234](https://www.pexels.com/photo/beautiful-pregnant-woman-smiling-15112234/)
- Postpartum — [Pexels photo 27177525](https://www.pexels.com/photo/woman-with-baby-27177525/)
- Perimenopause and menopause — [Pexels photo 8560803](https://www.pexels.com/photo/woman-standing-and-thinking-8560803/)
