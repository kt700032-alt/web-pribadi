// Titik berdiri karakter di atas gambar island.jpg (dalam persen 0-100)
const LOCATIONS = {
  tentang: { x: 27, y: 62 },
  portofolio: { x: 55, y: 46 },
  kontak: { x: 72, y: 63 },
};

// Titik-titik jalur (mengikuti jalan tanah & jembatan di gambar island.jpg)
const ROUTES = {
  "tentang->portofolio": [
    { x: 27, y: 62 },
    { x: 35, y: 58 },
    { x: 41, y: 53 },
    { x: 46, y: 47 },
    { x: 55, y: 46 },
  ],
  "portofolio->tentang": [
    { x: 55, y: 46 },
    { x: 46, y: 47 },
    { x: 41, y: 53 },
    { x: 35, y: 58 },
    { x: 27, y: 62 },
  ],
  "tentang->kontak": [
    { x: 27, y: 62 },
    { x: 34, y: 65 },
    { x: 40, y: 68 },
    { x: 50, y: 71 },
    { x: 62, y: 68 },
    { x: 72, y: 63 },
  ],
  "kontak->tentang": [
    { x: 72, y: 63 },
    { x: 62, y: 68 },
    { x: 50, y: 71 },
    { x: 40, y: 68 },
    { x: 34, y: 65 },
    { x: 27, y: 62 },
  ],
  "portofolio->kontak": [
    { x: 55, y: 46 },
    { x: 59, y: 52 },
    { x: 60, y: 58 },
    { x: 66, y: 62 },
    { x: 72, y: 63 },
  ],
  "kontak->portofolio": [
    { x: 72, y: 63 },
    { x: 66, y: 62 },
    { x: 60, y: 58 },
    { x: 59, y: 52 },
    { x: 55, y: 46 },
  ],
};

// Elemen DOM
const traveler = document.getElementById("traveler");
const activeRouteEl = document.getElementById("active-route");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalClose = document.getElementById("modal-close");
const fabContact = document.getElementById("fab-contact");
const navHome = document.getElementById("nav-home");

const pins = document.querySelectorAll(".island-pin");
const navButtons = document.querySelectorAll(".nav-btn");
const panels = document.querySelectorAll(".modal-panel");

let currentLocation = "tentang";
let isMoving = false;
let stepTimers = [];

// Ubah array titik ke format path SVG
function pointsToSvgPath(points) {
  return points
    .map((p, index) => `${index === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
}

// Hentikan animasi perjalanan yang sedang berjalan
function clearWalkTimers() {
  stepTimers.forEach((id) => clearTimeout(id));
  stepTimers = [];
}

// Perbarui tombol navigasi & pin yang sedang aktif
function setActiveUI(target) {
  pins.forEach((pin) => {
    pin.classList.toggle("pin-active", pin.dataset.section === target);
  });

  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === target);
  });
}

// Tampilkan kartu popup sesuai bagian
function openModal(section) {
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.panel !== section;
  });
  modalBackdrop.hidden = false;
}

// Tutup kartu popup
function closeModal() {
  modalBackdrop.hidden = true;
}

// Gerakkan karakter mengikuti jalur menuju wilayah tujuan, lalu buka kartu
function goToSection(target) {
  if (!LOCATIONS[target]) return;

  setActiveUI(target);

  // Jika sudah di lokasi yang sama, langsung buka kartunya
  if (target === currentLocation && !isMoving) {
    openModal(target);
    return;
  }

  clearWalkTimers();
  closeModal();

  const routeKey = `${currentLocation}->${target}`;
  const path = ROUTES[routeKey] || [LOCATIONS[currentLocation], LOCATIONS[target]];

  // Nyalakan jalur titik-titik bercahaya
  activeRouteEl.setAttribute("d", pointsToSvgPath(path));
  activeRouteEl.classList.add("visible");

  // Mulai animasi berjalan
  isMoving = true;
  traveler.classList.add("walking");

  const stepDuration = 430; // ms per segmen

  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const next = path[i];

    const timerId = setTimeout(() => {
      // Hadap kiri jika bergerak ke kiri
      traveler.classList.toggle("facing-left", next.x < prev.x);
      traveler.style.left = `${next.x}%`;
      traveler.style.top = `${next.y}%`;
    }, (i - 1) * stepDuration);

    stepTimers.push(timerId);
  }

  // Selesai sampai tujuan -> matikan animasi & buka kartu popup
  const finishTimer = setTimeout(() => {
    currentLocation = target;
    isMoving = false;
    traveler.classList.remove("walking");
    activeRouteEl.classList.remove("visible");
    openModal(target);
  }, (path.length - 1) * stepDuration + 120);

  stepTimers.push(finishTimer);
}

// Event klik pada pin di atas pulau
pins.forEach((pin) => {
  pin.addEventListener("click", () => {
    goToSection(pin.dataset.section);
  });
});

// Event klik pada tombol navigasi atas
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    goToSection(btn.dataset.target);
  });
});

// Tombol kembali ke peta bersih
navHome.addEventListener("click", (e) => {
  e.preventDefault();
  closeModal();
});

// Tombol cepat kontak pojok kanan bawah
fabContact.addEventListener("click", () => {
  goToSection("kontak");
});

// Tutup modal lewat tombol X, klik luar kartu, atau tombol Escape
modalClose.addEventListener("click", closeModal);

modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) {
    closeModal();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modalBackdrop.hidden) {
    closeModal();
  }
});

// Form kontak sederhana (tanpa backend, menampilkan konfirmasi ramah)
const contactForm = document.getElementById("contact-form");
const formFeedback = document.getElementById("form-feedback");

contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("sender-name").value.trim();
  formFeedback.textContent = `Terima kasih, ${name}! Pesan kamu siap dikirim via email di samping.`;
  contactForm.reset();
});
