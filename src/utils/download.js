export function downloadFile(content, fileName, contentType) {
  const link = document.createElement("a");
  const file = new Blob([content], { type: contentType });
  const objectUrl = URL.createObjectURL(file);
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
