
// Select the lightbox

const dialog = document.querySelector("dialog");
const dialogImage = dialog.querySelector("img");
const closeButton = dialog.querySelector("button");


// Open image

function openImage(image) {

    dialogImage.src = image.src;
    dialogImage.alt = image.alt;

    dialog.showModal();

}


// Gallery interactions

const galleryImages = document.querySelectorAll(".gallery img");

galleryImages.forEach((image) => {

    image.addEventListener("click", () => {
        openImage(image);
    });

    image.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {
            openImage(image);
        }

    });

});


// Close lightbox

closeButton.addEventListener("click", () => {
    dialog.close();
});


// Close when clicking outside the image

dialog.addEventListener("click", (event) => {

    if (event.target === dialog) {
        dialog.close();
    }

});
