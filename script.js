
// ==========================================
// MARTA — MY LITTLE CREATIVE WORLD
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    const desk = document.querySelector(".desk-world");
    const hotspots = document.querySelectorAll(".hotspot");

    if (!desk) return;


    // ==========================================
    // 01 — INTERACTIVE OBJECTS
    // ==========================================

    const objects = {

        plant: {
            message: "keep growing!",
            symbols: ["✿", "❀", "♡"],
            color: "#a4ad77"
        },

        flowers: {
            message: "little things make me happy",
            symbols: ["✿", "❀", "♡"],
            color: "#e87999"
        },

        crystals: {
            message: "a little bit of magic",
            symbols: ["✧", "✦", "⋆"],
            color: "#9474b5"
        },

        pencils: {
            message: "let's make something!",
            symbols: ["✎", "✷", "☆"],
            color: "#ed8c32"
        },

        chair: {
            message: "stay a little longer...",
            symbols: ["♡", "✿", "☆"],
            color: "#e5b638"
        }

    };


    // ==========================================
    // 02 — CLICK ON DRAWN OBJECTS
    // ==========================================

    hotspots.forEach(hotspot => {

        if (hotspot.tagName !== "BUTTON") return;

        hotspot.addEventListener("click", () => {

            const name = hotspot.dataset.object;
            const object = objects[name];

            if (!object) return;

            hotspots.forEach(item => {

                item.classList.remove("is-active");

            });

            hotspot.classList.add("is-active");

            createDoodles(hotspot, object);

            showMessage(hotspot, object.message);

            setTimeout(() => {

                hotspot.classList.remove("is-active");

            }, 2000);

        });

    });


    // ==========================================
    // 03 — FLOATING HAND-DRAWN SYMBOLS
    // ==========================================

    function createDoodles(hotspot, object) {

        const deskRect = desk.getBoundingClientRect();
        const objectRect = hotspot.getBoundingClientRect();

        const centerX =
            objectRect.left -
            deskRect.left +
            objectRect.width / 2;

        const centerY =
            objectRect.top -
            deskRect.top +
            objectRect.height / 2;

        for (let i = 0; i < 7; i++) {

            const doodle = document.createElement("span");

            doodle.className = "floating-doodle";

            doodle.setAttribute("aria-hidden", "true");

            doodle.textContent =
                object.symbols[
                    Math.floor(
                        Math.random() * object.symbols.length
                    )
                ];

            doodle.style.left = `${centerX}px`;
            doodle.style.top = `${centerY}px`;

            doodle.style.color = object.color;

            doodle.style.fontSize =
                `${18 + Math.random() * 22}px`;

            desk.appendChild(doodle);

            const x = (Math.random() - 0.5) * 150;
            const y = -40 - Math.random() * 100;
            const rotation = (Math.random() - 0.5) * 100;

            if (
                window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches
            ) {

                doodle.remove();
                continue;

            }

            const animation = doodle.animate(

                [
                    {
                        opacity: 0,
                        transform:
                            "translate(-50%, -50%) scale(0.3)"
                    },

                    {
                        opacity: 1,
                        offset: 0.25
                    },

                    {
                        opacity: 0,
                        transform:
                            `translate(${x}px, ${y}px)
                             rotate(${rotation}deg)
                             scale(1.2)`
                    }
                ],

                {
                    duration: 1000 + Math.random() * 700,
                    delay: i * 65,
                    easing: "ease-out",
                    fill: "both"
                }

            );

            animation.onfinish = () => {

                doodle.remove();

            };

        }

    }


    // ==========================================
    // 04 — LITTLE HANDWRITTEN MESSAGES
    // ==========================================

    let messageTimer;

    function showMessage(hotspot, message) {

        desk.querySelector(".little-message")?.remove();

        clearTimeout(messageTimer);

        const note = document.createElement("div");

        note.className = "little-message";

        note.textContent = message;

        note.setAttribute("role", "status");

        const deskRect = desk.getBoundingClientRect();
        const objectRect = hotspot.getBoundingClientRect();

        const x =
            objectRect.left -
            deskRect.left +
            objectRect.width / 2;

        const y =
            objectRect.top -
            deskRect.top;

        note.style.left =
            `${Math.max(15, Math.min(85,
                x / deskRect.width * 100))}%`;

        note.style.top =
            `${Math.max(0, y - 45)}px`;

        desk.appendChild(note);

        messageTimer = setTimeout(() => {

            note.remove();

        }, 2200);

    }


    // ==========================================
    // 05 — CLOSE NOTES WHEN CLICKING OUTSIDE
    // ==========================================

    document.addEventListener("click", event => {

        if (!event.target.closest(".hotspot")) {

            hotspots.forEach(hotspot => {

                hotspot.classList.remove("is-active");

            });

            desk.querySelector(".little-message")?.remove();

        }

    });


    // ==========================================
    // 06 — SMOOTH SCROLL
    // ==========================================

    document.querySelectorAll('a[href^="#"]')
        .forEach(link => {

            link.addEventListener("click", event => {

                const id = link.getAttribute("href");

                if (id === "#") return;

                const target = document.querySelector(id);

                if (!target) return;

                event.preventDefault();

                const reducedMotion = window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches;

                target.scrollIntoView({

                    behavior: reducedMotion
                        ? "auto"
                        : "smooth"

                });

            });

        });


    // ==========================================
    // 07 — ESCAPE KEY
    // ==========================================

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            hotspots.forEach(hotspot => {

                hotspot.classList.remove("is-active");

            });

            desk.querySelector(".little-message")?.remove();

        }

    });

});
