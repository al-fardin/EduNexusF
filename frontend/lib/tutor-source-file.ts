const maxSourceBytes = 60_000;
const maxPdfBytes = 8 * 1024 * 1024;
const encoder = new TextEncoder();

export async function readTutorSourceFile(file: File) {
  const title = file.name.trim();
  if (file.size === 0) {
    throw new Error("This file is empty (0 bytes). Download a complete copy and select it again.");
  }
  if (encoder.encode(title).length > 200) {
    throw new Error("Rename the file to a shorter title and try again.");
  }

  let content: string;
  if (/\.pdf$/i.test(title)) {
    if (file.size > maxPdfBytes) throw new Error("PDFs must be 8 MB or smaller.");
    content = await readPdfText(file);
  } else if (/\.(txt|md)$/i.test(title)) {
    if (file.size > maxSourceBytes) throw new Error("Text files must be 60 KB or smaller.");
    try {
      content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()).trim();
    } catch {
      throw new Error("Save the file as UTF-8 text and try again.");
    }
  } else {
    throw new Error("Choose a PDF, TXT or Markdown file.");
  }

  const size = encoder.encode(content).length;
  if (size < 20) throw new Error("The file must contain at least 20 bytes of readable text.");
  if (size > maxSourceBytes) throw new Error("The extracted text exceeds 60 KB. Split the file into smaller sources.");
  return { title, content };
}

async function readPdfText(file: File) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({
    data: await file.arrayBuffer(),
    isEvalSupported: false,
    useWorkerFetch: false,
  });
  try {
    const document = await task.promise;
    if (document.numPages > 20) throw new Error("Direct PDF upload supports up to 20 pages.");
    const pages: string[] = [];
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const text = await page.getTextContent();
      pages.push(text.items.map(item => "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "").join("").trim());
    }
    const content = pages.join("\n\n").trim();
    if (!content) throw new Error("This PDF contains no selectable text. Use OCR to create a text file first.");
    return content;
  } finally {
    await task.destroy();
  }
}
