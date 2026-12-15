const input = document.getElementById("qrText");
const imgBox = document.getElementById("imgBox");
const qrImage = document.getElementById("qrImage");
const loader = document.getElementById("loader");
const downloadBtn = document.getElementById("downloadBtn");
const status = document.getElementById("status");

let requestId = 0;

function setStatus(message) {
  status.textContent = message;
}

document.getElementById("pasteBtn").addEventListener("click", async () => {
  try {
    input.value = await navigator.clipboard.readText();
    input.dispatchEvent(new Event("input"));
    input.focus();
    setStatus("Text pasted from clipboard.");
  } catch {
    setStatus("Clipboard access is unavailable. Paste using Ctrl+V.");
  }
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  const value = input.value.trim();
  if (!value) {
    setStatus("Enter text or a URL before copying.");
    input.focus();
    return;
  }

  try {
    await navigator.clipboard.writeText(value);
    setStatus("Text copied to clipboard.");
  } catch {
    setStatus("Could not access the clipboard. Copy the text manually.");
  }
});

input.addEventListener("input", () => {
  requestId++;
  imgBox.classList.remove("show-img");
  downloadBtn.disabled = true;
  qrImage.removeAttribute("src");
  loader.style.display = "none";
  setStatus("");
});

function generateQR() {
  const value = input.value.trim();
  const size = document.getElementById("qrSize").value;
  const color = document.getElementById("qrColor").value.slice(1);

  if (!value) {
    input.classList.add("error");
    setTimeout(() => input.classList.remove("error"), 800);
    setStatus("Please enter text or a URL.");
    input.focus();
    return;
  }

  const currentRequest = ++requestId;
  const params = new URLSearchParams({
    size: `${size}x${size}`,
    data: value,
    color
  });

  imgBox.classList.remove("show-img");
  downloadBtn.disabled = true;
  loader.style.display = "block";
  setStatus("Generating QR code...");

  qrImage.onload = () => {
    if (currentRequest !== requestId) return;
    loader.style.display = "none";
    imgBox.classList.add("show-img");
    downloadBtn.disabled = false;
    setStatus("QR code generated successfully.");
  };

  qrImage.onerror = () => {
    if (currentRequest !== requestId) return;
    loader.style.display = "none";
    downloadBtn.disabled = true;
    setStatus("Could not generate the QR code. Check your connection and try again.");
  };

  qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?${params.toString()}`;
}

document.getElementById("generateBtn").addEventListener("click", generateQR);

downloadBtn.addEventListener("click", () => {
  if (downloadBtn.disabled || !qrImage.src) return;
  const link = document.createElement("a");
  link.href = qrImage.src;
  link.download = "qrcode.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
});

document.getElementById("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light");
});
