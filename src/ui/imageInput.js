const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export function createImageInputController({
  dropZone,
  imageUploadInput,
  uploadPrompt,
  imagePreviewContainer,
  imagePreview,
  imageName,
  removeImageBtn,
  onError,
}) {
  let imageBase64 = null;
  let imageMimeType = null;

  const guessMimeType = (base64) => {
    if (!base64 || typeof base64 !== "string") return "image/png";
    if (base64.startsWith("/9j/")) return "image/jpeg";
    if (base64.startsWith("iVBOR")) return "image/png";
    if (base64.startsWith("R0lG")) return "image/gif";
    if (base64.startsWith("UklGR")) return "image/webp";
    return "image/png";
  };

  const emitError = (message) => {
    if (typeof onError === "function") {
      onError(message);
    }
  };

  const setImageFromBase64 = (value, name = "Imported image") => {
    if (!value || typeof value !== "string") return;
    const trimmed = value.trim();
    if (!trimmed) return;

    let base64 = trimmed;
    let previewSrc = trimmed;
    let mimeType = guessMimeType(trimmed);

    if (trimmed.startsWith("data:image/")) {
      const match = trimmed.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const splitIndex = trimmed.indexOf(",");
      if (splitIndex !== -1) {
        base64 = trimmed.slice(splitIndex + 1);
        mimeType = match ? match[1] : guessMimeType(base64);
        previewSrc = trimmed;
      }
    } else {
      previewSrc = `data:${mimeType};base64,${trimmed}`;
    }

    imageBase64 = base64;
    imageMimeType = mimeType;
    imagePreview.src = previewSrc;
    imageName.textContent = name;
    uploadPrompt.classList.add("hidden");
    imagePreviewContainer.classList.remove("hidden");
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      emitError("Please select a PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      emitError("Image exceeds the 10 MB limit. Upload a smaller screenshot.");
      return;
    }

    emitError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      if (typeof dataUrl !== "string") return;
      const splitIndex = dataUrl.indexOf(",");
      imageBase64 = splitIndex !== -1 ? dataUrl.slice(splitIndex + 1) : dataUrl;
      imageMimeType = file.type || guessMimeType(imageBase64);
      imagePreview.src = dataUrl;
      imageName.textContent = file.name;
      uploadPrompt.classList.add("hidden");
      imagePreviewContainer.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    imageBase64 = null;
    imageMimeType = null;
    imageUploadInput.value = "";
    imagePreview.src = "";
    imageName.textContent = "";
    uploadPrompt.classList.remove("hidden");
    imagePreviewContainer.classList.add("hidden");
  };

  dropZone.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropZone.classList.add("drag-over");
  });

  dropZone.addEventListener("dragleave", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropZone.classList.remove("drag-over");
  });

  dropZone.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropZone.classList.remove("drag-over");
    const files = event.dataTransfer.files;
    if (files.length) {
      try {
        imageUploadInput.files = files;
      } catch {
        // Some browsers disallow programmatic assignment of FileList.
      }
      handleFile(files[0]);
    }
  });

  dropZone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      imageUploadInput.click();
    }
  });

  imageUploadInput.addEventListener("change", (event) =>
    handleFile(event.target.files[0])
  );

  dropZone.addEventListener("click", (event) => {
    if (event.target.closest("#remove-image-btn")) return;
    imageUploadInput.click();
  });

  removeImageBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    clearImage();
  });

  return {
    getImageBase64: () => imageBase64,
    getImageMimeType: () => imageMimeType,
    setImageFromBase64,
    clearImage,
  };
}
