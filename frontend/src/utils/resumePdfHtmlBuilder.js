export const buildResumePdfHtml = (cleanHtml) => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Resume</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 13mm 12mm 13mm;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff !important;
      color: #333333;
      font-family: Arial, Helvetica, "Segoe UI", Roboto, sans-serif;
      font-size: 10pt;
      line-height: 1.4;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .resume-pdf-container {
      width: 100%;
      max-width: 8.5in;
      margin: 0 auto;
      background: #ffffff;
      padding: 0;
    }
    /* Resume typography */
    h1, h2, h3, h4, h5, h6 {
      color: #000000;
      margin-top: 0;
      margin-bottom: 6px;
      page-break-after: avoid;
      break-after: avoid;
    }
    h1 { font-size: 18pt; font-weight: bold; }
    h2 { font-size: 12pt; font-weight: bold; }
    h3 { font-size: 11pt; font-weight: bold; }
    h4 { font-size: 10.5pt; font-weight: bold; }
    h5 { font-size: 10pt; font-weight: bold; }
    h6 { font-size: 10pt; font-weight: bold; }
    p {
      margin: 0 0 6px 0;
      line-height: 1.4;
    }
    ul {
      margin: 0 0 8px 0;
      padding-left: 20px;
      list-style-type: disc !important;
      list-style-position: outside !important;
    }
    ol {
      margin: 0 0 8px 0;
      padding-left: 20px;
      list-style-type: decimal !important;
      list-style-position: outside !important;
    }
    li {
      margin-bottom: 4px;
      line-height: 1.4;
      display: list-item !important;
    }
    ul ul {
      list-style-type: circle !important;
    }
    a {
      color: inherit;
      text-decoration: none;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 8px 0 0 0;
    }
    /* Multi-column skills styling */
    [style*="column-count"] {
      -webkit-column-break-inside: avoid;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    [data-suggestion] {
      background: transparent !important;
      color: inherit !important;
      padding: 0 !important;
      border: none !important;
    }
    @media print {
      html, body {
        width: 100% !important;
        background: #ffffff !important;
      }
      .resume-pdf-container {
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="resume-pdf-container">
    ${cleanHtml}
  </div>
</body>
</html>`;
};
