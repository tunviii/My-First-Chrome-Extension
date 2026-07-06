let isReplacing = false;

async function getCatImages(count) {
  try {
    const response = await fetch(
      `https://api.thecatapi.com/v1/images/search?limit=${count}`
    );

    const data = await response.json();
    return data.map(cat => cat.url);
  } catch (error) {
    console.error("Cat API failed:", error);
    return [];
  }
}

async function replaceNewImages() {
  if (isReplacing) return;
  isReplacing = true;

  const images = [...document.querySelectorAll("img")]
    .filter(img => !img.dataset.catified);

  if (images.length === 0) {
    isReplacing = false;
    return;
  }

  const catUrls = await getCatImages(Math.min(images.length, 10));

  images.forEach((img, index) => {
    if (catUrls.length === 0) return;

    img.src = catUrls[index % catUrls.length];
    img.srcset = "";
    img.dataset.catified = "true";
  });

  isReplacing = false;
}

// Initial replacement
replaceNewImages();

// Watch for newly added images
const observer = new MutationObserver(() => {
  replaceNewImages();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Backup: check again when user scrolls
let scrollTimer;

window.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);

  scrollTimer = setTimeout(() => {
    replaceNewImages();
  }, 300);
});