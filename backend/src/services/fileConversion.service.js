import mammoth from "mammoth";
import WordExtractor from "word-extractor";
import pdfParse from "pdf-parse";
import path from "path";
import * as cheerio from "cheerio";

export async function convertFileToText(file) {
  if (!file || !file.buffer) {
    throw new Error("No file buffer provided");
  }

  const { originalname, buffer } = file;
  const extension = path.extname(originalname).toLowerCase().replace(".", "");
  let textResponse = "";
  let pageCount = 1;

  try {
    switch (extension) {
      case "pdf": {
        const data = await pdfParse(buffer);
        textResponse = data.text || "";
        pageCount = data.numpages || 1;
        break;
      }
      case "docx": {
        const result = await mammoth.extractRawText({ buffer });
        textResponse = result.value || "";
        break;
      }
      case "doc": {
        // Some systems export Word documents as HTML with a .doc extension
        const content = buffer.toString("utf8").replace(/^\uFEFF/, "").trimStart();

        if (/<html[\s>]/i.test(content) || /<body[\s>]/i.test(content)) {
          const $ = cheerio.load(content);
          $("script, style, head").remove();
          textResponse = $("body").text().trim();
        } else {
          const extractor = new WordExtractor();
          const doc = await extractor.extract(buffer);
          textResponse = doc.getBody() || "";
        }
        break;
      }
      case "txt": {
        textResponse = buffer.toString("utf-8");
        break;
      }
      default: {
        throw new Error(`Unsupported file extension: .${extension}`);
      }
    }
  } catch (error) {
    console.error(`Error parsing ${extension} file:`, error);
    throw new Error(`Failed to extract text from ${originalname}: ${error.message}`);
  }

  // Sanitize text
  textResponse = textResponse.replace(/\r\n/g, "\n").replace(/\u0000/g, "").trim();

  // Validate extracted content
  if (!textResponse || textResponse.length < 30) {
    throw new Error(
      "Unable to extract text from document. The file may be empty, corrupted, or an image-only scanned PDF without an OCR text layer."
    );
  }

  const wordCount = textResponse.split(/\s+/).filter(Boolean).length;

  return {
    rawText: textResponse,
    pageCount,
    wordCount,
    extension,
    fileName: originalname,
  };
}

export async function convertBufferToHtml(file) {
  const { originalname, buffer } = file;
  const extension = path.extname(originalname).toLowerCase().replace(".", "");
  let htmlResume = "";

  try {
    switch (extension) {
      case "pdf": {
        const data = await pdfParse(buffer);
        htmlResume = `<div style="white-space: pre-wrap; font-family: sans-serif; line-height: 1.6;">${data.text}</div>`;
        break;
      }
      case "docx": {
        const result = await mammoth.convertToHtml({ buffer });
        htmlResume = `<div style="font-family: sans-serif; line-height: 1.6;">${result.value}</div>`;
        break;
      }
      case "doc": {
        const extractor = new WordExtractor();
        const doc = await extractor.extract(buffer);
        htmlResume = `<div style="white-space: pre-wrap; font-family: sans-serif; line-height: 1.6;">${doc.getBody()}</div>`;
        break;
      }
      case "txt": {
        htmlResume = `<div style="white-space: pre-wrap; font-family: monospace;">${buffer.toString("utf-8")}</div>`;
        break;
      }
      default: {
        htmlResume = "";
      }
    }
  } catch (error) {
    console.error("Error in convertBufferToHtml:", error);
    htmlResume = "";
  }
  return htmlResume;
}
