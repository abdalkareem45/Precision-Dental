// Updated lecture counts and added Prosthodontics and Preventive Dentistry
const subjects = [
  {
    name: "Crown & Bridge Fundamentals",
    lectures: 12,
    overview: "Twelve learning modules covering foundations, abutments, biomechanics, retainers, pontics, tissue management, impressions, provisionals, bite registration, shade selection, and cementation.",
    launchCode: "f367df11cf62a3147e0a171e3f35c4a0333a68f9"
  },
  {
    name: "Endodontics",
    lectures: 13,
    overview: "Thirteen lectures covering diagnosis, pain control, working length, radiography, instrumentation, obturation, restoration, endo-perio relations, microbiology, and bleaching, with interactive labs and source PDFs.",
    launchCode: "endo-1-main"
  },
  {
    name: "Oral Surgery",
    lectures: 22,
    overview: "Twenty-two lectures across foundational and interactive Oral Surgery, advanced Oral Surgery (Lectures 10–16), and Oral & Maxillofacial Surgery (Lectures 17–22), with source PDFs, 2D labs, 3D models, and quizzes.",
    launchCode: "fe3afe4e5c5b6834c6eebbbcda33fefa5ca06160"
  },
  {
    name: "Oral Medicine — Original Lectures",
    lectures: 10,
    overview: "The original ten-lecture Oral Medicine collection, preserved alongside the new interactive explorer.",
    launchCode: "oral-med-12-main"
  },
  {
    name: "Oral Medicine Explorer",
    lectures: 10,
    overview: "A complementary ten-lecture track with 3D clinical sandboxes, interactive 2D labs, virtual cases, histopathology learning, and assessments.",
    launchCode: "oral-med-explorer"
  },
  {
    name: "Orthodontics",
    lectures: 29,
    overview: "29 integrated lectures covering clinical examination, imaging, treatment planning, malocclusion, digital orthodontics, interactive sandboxes, and knowledge checks.",
    launchCode: "8666a648e8a3f5a983a00b19e5cc39db2ef0d29c"
  },
  {
    name: "Pediatric Dentistry",
    lectures: 10,
    overview: "Behavior management, dental trauma timers (luxation/avulsion), root fractures, and vital pulp therapy for immature teeth.",
    launchCode: "40b5e7081aa8886e9b639e3dff92927c51b00497"
  },
  {
    name: "Periodontics",
    lectures: 23,
    overview: "Twenty-three lecture tabs combining the original periodontology curriculum, seven added lectures, and eight interactive modules on wound healing, occlusal trauma, regeneration, surgery, and peri-implant tissues.",
    launchCode: "perio-1-2-3-4-5-6-7-8--main"
  },
  {
    name: "Preventive Dentistry",
    lectures: 25,
    overview: "Twenty-five individual lecture tabs covering the original preventive dentistry curriculum plus interactive labs, quizzes, clinical concepts, and source PDFs.",
    launchCode: "prevention-main"
  },
  {
    name: "Prosthodontics",
    lectures: 22,
    overview: "Twenty-two individual lecture tabs covering foundational prosthodontics, complete dentures, occlusion, implants, overdentures, geriatric dentistry, and neutral zone concepts with interactive labs, quizzes, clinical cases, and source PDFs.",
    launchCode: "pros-main"
  }
];

// Navigation trigger
function navigateToSubject(launchCode) {
  if (!subjects.some(subject => subject.launchCode === launchCode)) return;
  window.location.href = `./subject.html?id=${encodeURIComponent(launchCode)}`;
}

// Render Cards Grid
const gridContainer = document.getElementById('subjects-grid');

gridContainer.innerHTML = subjects.map(subject => `
  <a
    href="./subject.html?id=${encodeURIComponent(subject.launchCode)}"
    class="group relative bg-white border border-marbleGrey rounded-2xl p-6 hover:border-precisionGold transition-all duration-300 cursor-pointer flex flex-col justify-between hover:shadow-xl hover:-translate-y-0.5"
  >
    <div>
      <!-- Badge Header -->
      <div class="flex justify-between items-center mb-4">
        <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-marbleGrey/80 text-royalBlue border border-marbleGrey">
          ${subject.lectures} ${subject.lectures === 1 ? 'Lecture' : 'Lectures'}
        </span>
        <i class="fa-solid fa-arrow-up-right-from-square text-slate-400 group-hover:text-precisionGold transition-colors text-sm"></i>
      </div>

      <!-- Subject Title -->
      <h3 class="text-xl font-extrabold text-deepNavy mb-2 group-hover:text-royalBlue transition-colors">
        ${subject.name}
      </h3>

      <!-- Overview -->
      <p class="text-slate-600 text-sm leading-relaxed mb-6 font-normal">
        ${subject.overview}
      </p>
    </div>

    <!-- Action Button -->
    <div class="flex items-center text-sm font-bold text-royalBlue group-hover:text-precisionGold group-hover:translate-x-1 transition-all duration-200">
      <span>Explore Subject</span>
      <i class="fa-solid fa-chevron-right ml-2 text-xs"></i>
    </div>
  </a>
`).join('');