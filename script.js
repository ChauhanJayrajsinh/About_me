// Theme immediate check to prevent flash
(function () {
    const savedTheme =
        localStorage.getItem("theme") ||
        (window.matchMedia("(prefers-color-scheme: light)").matches
            ? "light"
            : "dark");
    if (savedTheme === "light")
        document.documentElement.setAttribute("data-theme", "light");
})();

  
/* ── Loading Screen Persistence ────────────────────────── */
window.addEventListener("load", () => {
    const loader = document.getElementById("loader");
    setTimeout(() => {
        loader.classList.add("hidden");
        document.body.style.overflow = "";
    }, 2200); // Allow time for animation
});
// Lock scroll during loading
document.body.style.overflow = "hidden";

/* ── Live clock ─────────────────────────────────────────── */
function updateClock() {
    const now = new Date();
    const h = String(now.getHours() % 12 || 12).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    const ampm = now.getHours() >= 12 ? "PM" : "AM";
    const tz = Intl.DateTimeFormat()
        .resolvedOptions()
        .timeZone.split("/")
        .pop();
    document.getElementById("clock").textContent =
        `${h}:${m} ${ampm} ${tz}`;
}
updateClock();
setInterval(updateClock, 30000);

/* ── Parallax orbs ──────────────────────────────────────── */
const orb1 = document.getElementById("orb1");
const orb2 = document.getElementById("orb2");
const orb3 = document.getElementById("orb3");

document.addEventListener("mousemove", (e) => {
    const xN = e.clientX / window.innerWidth - 0.5;
    const yN = e.clientY / window.innerHeight - 0.5;
    orb1.style.transform = `translate(${xN * 28}px, ${yN * 22}px)`;
    orb2.style.transform = `translate(${-xN * 20}px, ${-yN * 16}px)`;
    orb3.style.transform = `translate(${xN * 14}px, ${yN * 18}px)`;
});

/* ── Card mouse-shine (radial follow) ───────────────────── */
document.querySelectorAll(".shine-target").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x =
            (((e.clientX - rect.left) / rect.width) * 100).toFixed(1) + "%";
        const y =
            (((e.clientY - rect.top) / rect.height) * 100).toFixed(1) + "%";
        card.style.setProperty("--x", x);
        card.style.setProperty("--y", y);
    });
});

/* ── 3D Card Tilt ───────────────────────────────────────── */
document.querySelectorAll(".tilt-wrap").forEach((card) => {
    const MAX_TILT = 7; // degrees — subtle

    card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / (rect.width / 2); // -1 to 1
        const dy = (e.clientY - cy) / (rect.height / 2); // -1 to 1
        const rotateX = (-dy * MAX_TILT).toFixed(2);
        const rotateY = (dx * MAX_TILT).toFixed(2);
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale(1.012)`;
        card.style.transition = "transform 0.08s ease";
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform =
            "rotateX(0deg) rotateY(0deg) translateY(0) scale(1)";
        card.style.transition = "transform 0.45s cubic-bezier(.22,.87,.31,1)";
    });
});

/* ── Scroll Reveal (IntersectionObserver) ───────────────── */
const revealEls = document.querySelectorAll(".reveal");

// Stagger delays for elements in the same row
revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.08}s`;
});

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target); // animate once
            }
        });
    },
    { threshold: 0.12 },
);

revealEls.forEach((el) => observer.observe(el));

/* ── Animation Controller ───────────────────────────────── */
const navLogo = document.getElementById("navLogo");
let logoAnimationTimeout;
let isLogoHovered = false;
let isAnimating = false;

async function runLogoAnimation() {
    // Guard: Stop if hovered, on mobile, or already animating
    if (isLogoHovered || window.innerWidth <= 760 || isAnimating) return;

    isAnimating = true;

    // Sequence function for clarity
    const wait = (ms) => new Promise(resolve => {
        logoAnimationTimeout = setTimeout(resolve, ms);
    });

    while (!isLogoHovered && window.innerWidth > 760) {
        // Every 6 seconds expansion
        await wait(6000);
        if (isLogoHovered || window.innerWidth <= 760) break;

        // Expand
        navLogo.classList.add("active-expand");

        // Stay visible for 2.5 seconds
        await wait(2500);
        if (isLogoHovered) break;

        // Collapse
        navLogo.classList.remove("active-expand");
    }

    isAnimating = false;
}

if (navLogo) {
    // Start the premium loop
    runLogoAnimation();

    navLogo.addEventListener("mouseenter", () => {
        if (window.innerWidth > 760) {
            isLogoHovered = true;
            isAnimating = false;
            clearTimeout(logoAnimationTimeout);
            navLogo.classList.add("active-expand");
        }
    });

    navLogo.addEventListener("mouseleave", () => {
        if (window.innerWidth > 760) {
            isLogoHovered = false;
            // Delay restart so it doesn't snap back immediately
            clearTimeout(logoAnimationTimeout);
            logoAnimationTimeout = setTimeout(runLogoAnimation, 2000);
        }
    });

    navLogo.addEventListener("click", (e) => {
        if (window.innerWidth <= 760) {
            if (!navLogo.classList.contains("active-expand")) {
                e.preventDefault();
                navLogo.classList.add("active-expand");

                // Mobile: Auto-collapse after 2 seconds
                clearTimeout(logoAnimationTimeout);
                logoAnimationTimeout = setTimeout(() => {
                    navLogo.classList.remove("active-expand");
                }, 2000);
            }
        }
    });
}

const themeToggle = document.getElementById("themeToggle");
const htmlEl = document.documentElement;
const moonIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
const sunIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;

function setTheme(theme) {
    if (theme === "light") {
        htmlEl.setAttribute("data-theme", "light");
        themeToggle.innerHTML = moonIcon;
        localStorage.setItem("theme", "light");
    } else {
        htmlEl.removeAttribute("data-theme");
        themeToggle.innerHTML = sunIcon;
        localStorage.setItem("theme", "dark");
    }
}

// Initialize theme button state
const currentTheme =
    htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
themeToggle.innerHTML = currentTheme === "light" ? moonIcon : sunIcon;

themeToggle.addEventListener("click", () => {
    const currentTheme =
        htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
    setTheme(currentTheme === "light" ? "dark" : "light");
});

/* ── Modal System Logic ─────────────────────────────────── */
const projectDetails = {
    medinsight: {
        title: "MedInsight",
        desc: "Developed an AI system that analyzes symptoms and history to suggest potential health risks. Built with Python and TensorFlow to help users understand complex diagnostic data.",
        tech: ["Python", "TensorFlow", "FastAPI"],
        github: "https://github.com/ChauhanJayrajsinh/MedInsight",
        demo: "#",
    },
    "future-ai": {
        title: "Future of AI",
        desc: "An interactive platform showcasing the evolution of AI. Built with Next.js to visualize neural network growth and quantum computing trends.",
        tech: ["Next.js", "D3.js", "Web Dev"],
        github: "https://github.com/ChauhanJayrajsinh/Future-of-AI",
        demo: "#",
    },
    notes: {
        title: "Web Dev Notes",
        desc: "A personal learning repository documenting modern web patterns and ES6+ JavaScript behaviors for quick reference and modular building.",
        tech: ["HTML5", "CSS3", "JavaScript"],
        github: "https://github.com/ChauhanJayrajsinh/web-dev-notes",
        demo: "#",
    },
    restaurant: {
        title: "Restaurant Checker",
        desc: "A tool that scrapes local dining reviews and safety data to provide real-time quality scores. Built using Node.js and Puppeteer for automated reporting.",
        tech: ["Node.js", "Puppeteer", "Data Parsing"],
        github: "https://github.com/ChauhanJayrajsinh/restaurant-checker",
        demo: "#",
    },
};

const modal = document.getElementById("projectModal");
const modalTitle = document.getElementById("modalTitle");
const modalDesc = document.getElementById("modalDesc");
const modalTech = document.getElementById("modalTech");
const modalGithub = document.getElementById("modalGithub");
const modalDemo = document.getElementById("modalDemo");
const closeModalBtn = document.getElementById("closeModal");

function openModal(projectId) {
    const data = projectDetails[projectId];
    if (!data) return;

    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalGithub.href = data.github;

    if (data.demo && data.demo !== "#") {
        modalDemo.href = data.demo;
        modalDemo.style.display = "inline-flex";
    } else {
        modalDemo.style.display = "none";
    }

    // Clear and fill tech tags with stagger
    modalTech.innerHTML = "";
    data.tech.forEach((t, i) => {
        const span = document.createElement("span");
        span.className = "modal-tech-tag";
        span.textContent = t;
        span.style.transitionDelay = `${0.1 + i * 0.05}s`;
        modalTech.appendChild(span);
    });

    modal.classList.add("active");
    document.body.style.overflow = "hidden"; // Prevent scroll
}

function closeModal() {
    modal.classList.remove("active");
    document.body.style.overflow = "";
}

// Attach listeners to cards
document.querySelectorAll(".card-project").forEach((card) => {
    card.addEventListener("click", () => {
        const id = card.getAttribute("data-project");
        openModal(id);
    });
});

closeModalBtn.addEventListener("click", closeModal);

// Close on click outside container
modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
});

// Close on ESC key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active"))
        closeModal();
});

/* ── Navigation Scroll System (Scroll Spy) ──────────────── */
const navLinksItems = document.querySelectorAll(".nav-item");
const scrollSections = document.querySelectorAll(
    "#home, #projects, #contact",
);

window.addEventListener("scroll", () => {
    let currentSection = "";

    scrollSections.forEach((section) => {
        const sectionTop = section.offsetTop;
        if (window.scrollY >= sectionTop - 150) {
            currentSection = section.getAttribute("id");
        }
    });

    navLinksItems.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href").includes(currentSection)) {
            link.classList.add("active");
        }
    });
});

/* ── Premium Smooth Scroll & Transition ─────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        const href = this.getAttribute("href");
        if (href === "#" || !href.startsWith("#")) return;

        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();

            // Fade transition start
            document.body.classList.add("nav-transitioning");

            // Calculate offset (nav height + padding)
            const nav = document.querySelector("nav");
            const offset = nav ? nav.offsetHeight + 20 : 100;
            const targetPos =
                target.getBoundingClientRect().top + window.pageYOffset - offset;

            // Short delay to allow fade to start
            setTimeout(() => {
                window.scrollTo({
                    top: targetPos,
                    behavior: "smooth",
                });

                // Restore opacity after scroll starts
                setTimeout(() => {
                    document.body.classList.remove("nav-transitioning");
                }, 400);
            }, 100);
        }
    });
});