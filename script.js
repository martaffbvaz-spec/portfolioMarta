
// ========================================
// MARTA — INTERACTIVE PORTFOLIO
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    const enterButton = document.querySelector(".enter-button");
    const deskSection = document.querySelector(".desk-section");

    const viewer = document.getElementById("object-viewer");
    const viewerTitle = document.getElementById("viewer-title");
    const viewerContent = document.getElementById("viewer-content");
    const viewerLink = document.getElementById("viewer-link");
    const closeViewer = document.getElementById("close-viewer");


    // ========================================
    // ENTER MY WORLD
    // ========================================

    if (enterButton && deskSection) {

        enterButton.addEventListener("click", (event) => {

            event.preventDefault();

            deskSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        });

    }


    // ========================================
    // SMOOTH NAVIGATION
    // ========================================

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const href = link.getAttribute("href");

            if (href === "#") return;

            const target = document.querySelector(href);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth"
                });

            }

        });

    });


    // ========================================
    // OPEN OBJECT / PROJECT
    // ========================================

    window.openProject = function(project) {

        if (!viewer || !viewerTitle || !viewerContent) return;

        viewerTitle.textContent = project.title || "";

        viewerContent.replaceChildren();

        if (project.type === "image") {

            const image = document.createElement("img");

            image.src = project.src;
            image.alt = project.title || "";

            viewerContent.appendChild(image);

        }

        else if (project.type === "website") {

            const iframe = document.createElement("iframe");

            iframe.src = project.src;
            iframe.title = project.title || "Website";
            iframe.loading = "lazy";

            viewerContent.appendChild(iframe);

        }

        else if (project.type === "video") {

            const video = document.createElement("video");

            video.src = project.src;
            video.controls = true;
            video.playsInline = true;

            viewerContent.appendChild(video);

        }

        else if (project.type === "gallery") {

            (project.images || []).forEach(src => {

                const image = document.createElement("img");

                image.src = src;
                image.alt = project.title || "";
                image.loading = "lazy";
                image.style.marginBottom = "20px";

                viewerContent.appendChild(image);

            });

        }

        else if (project.type === "text") {

            const paragraph = document.createElement("p");

            paragraph.textContent = project.text || "";
            paragraph.style.lineHeight = "1.7";

            viewerContent.appendChild(paragraph);

        }


        // EXTERNAL LINK

        if (viewerLink) {

            if (project.link) {

                viewerLink.href = project.link;
                viewerLink.textContent = "Visit project ↗";
                viewerLink.target = "_blank";
                viewerLink.rel = "noopener noreferrer";
                viewerLink.hidden = false;

            } else {

                viewerLink.hidden = true;

            }

        }


        if (!viewer.open) {

            viewer.showModal();

        }

        document.body.style.overflow = "hidden";

    };


    // ========================================
    // CLOSE PROJECT
    // ========================================

    if (viewer) {

        if (closeViewer) {

            closeViewer.addEventListener("click", () => {

                viewer.close();

            });

        }

        viewer.addEventListener("click", event => {

            if (event.target === viewer) {

                viewer.close();

            }

        });

        viewer.addEventListener("close", () => {

            document.body.style.overflow = "";

            if (viewerContent) {

                viewerContent.replaceChildren();

            }

        });

    }


    // ========================================
    // OBJECT HOVER LABEL
    // ========================================

    window.showObjectLabel = function(text, x, y) {

        const label = document.getElementById("object-label");

        if (!label) return;

        label.textContent = text;
        label.style.left = `${x + 15}px`;
        label.style.top = `${y + 15}px`;
        label.hidden = false;

    };


    window.hideObjectLabel = function() {

        const label = document.getElementById("object-label");

        if (label) {

            label.hidden = true;

        }

    };


    // ========================================
    // LIGHT COLOR BUTTONS
    // ========================================

    const colorButtons = document.querySelectorAll(".color-button");

    colorButtons.forEach(button => {

        button.addEventListener("click", () => {

            colorButtons.forEach(item => {

                item.classList.remove("active");

            });

            button.classList.add("active");

        });

    });

});
