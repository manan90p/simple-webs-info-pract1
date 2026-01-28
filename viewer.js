import * as pdfjsLib from "./assets/pdfjs/pdf.min.mjs";

const params = new URLSearchParams(window.location.search);
const pdfFile = params.get("file") || "econpaper.pdf";

const container = document.getElementById("pdfContainer");
const zoomOutButton = document.getElementById("zoomOut");
const zoomInButton = document.getElementById("zoomIn");
const zoomLabel = document.getElementById("zoomLabel");

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.2;
const ZOOM_STEP = 0.1;

let pdfDoc = null;
let zoom = 1;
let renderToken = 0;

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "./assets/pdfjs/pdf.worker.min.mjs",
  import.meta.url
).toString();

const setZoomLabel = () => {
  zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
};

const renderAllPages = async () => {
  if (!pdfDoc) {
    return;
  }

  const token = ++renderToken;
  container.innerHTML = "";

  const containerWidth = container.clientWidth || 800;

  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });
    const baseScale = (containerWidth - 24) / viewport.width;
    const scale = baseScale * zoom;
    const scaledViewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.className = "pdf-page";
    canvas.width = Math.floor(scaledViewport.width);
    canvas.height = Math.floor(scaledViewport.height);

    const wrapper = document.createElement("div");
    wrapper.className = "pdf-page-wrap";
    wrapper.appendChild(canvas);
    container.appendChild(wrapper);

    const context = canvas.getContext("2d", { alpha: false });
    const renderTask = page.render({ canvasContext: context, viewport: scaledViewport });
    await renderTask.promise;

    if (token !== renderToken) {
      return;
    }
  }

  setZoomLabel();
};

const loadPdf = async () => {
  try {
    const loadingTask = pdfjsLib.getDocument(pdfFile);
    pdfDoc = await loadingTask.promise;
    await renderAllPages();
  } catch (error) {
    container.innerHTML =
      "<p class=\"pdf-error\">Could not load the PDF. Check the file name.</p>";
    console.error(error);
  }
};

const setZoom = (nextZoom) => {
  const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
  if (clampedZoom === zoom) {
    return;
  }
  zoom = clampedZoom;
  setZoomLabel();
  renderAllPages();
};

zoomInButton.addEventListener("click", () => setZoom(zoom + ZOOM_STEP));
zoomOutButton.addEventListener("click", () => setZoom(zoom - ZOOM_STEP));

window.addEventListener(
  "resize",
  debounce(() => {
    renderAllPages();
  }, 160)
);

document.addEventListener("keydown", (event) => {
  if (event.key === "+" || event.key === "=") {
    setZoom(zoom + ZOOM_STEP);
  }
  if (event.key === "-") {
    setZoom(zoom - ZOOM_STEP);
  }
});

function debounce(fn, delay) {
  let timeout = null;
  return (...args) => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => fn(...args), delay);
  };
}

setZoomLabel();
loadPdf();
