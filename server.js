const express = require("express");
const multer = require("multer");
const cors = require("cors");
const pdfParse = require("pdf-parse");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

function convertPDF(inputPath, outputDir) {
  return new Promise((resolve, reject) => {
    const command = `soffice --headless --infilter="writer_pdf_import" --convert-to docx --outdir "${outputDir}" "${inputPath}"`;

    exec(command, (error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}
app.post("/convert", upload.single("file"), async (req, res) => {
  try {
    const inputPath = path.resolve(req.file.path);
    const outputDir = path.resolve("output");

    const command = `"C:\\Program Files\\LibreOffice\\program\\soffice.exe" --headless --infilter="writer_pdf_import" --convert-to docx --outdir "${outputDir}" "${inputPath}"`;

    exec(command, (error) => {
      if (error) {
        console.log(error);
        return res.status(500).send("Conversion failed");
      }

      // Find the generated DOCX file
      const files = fs.readdirSync(outputDir);
      const docxFile = files.find((file) => file.endsWith(".docx"));

      if (!docxFile) {
        return res.status(500).send("DOCX not generated");
      }

      const fullPath = path.join(outputDir, docxFile);

      res.download(fullPath, "converted.docx");
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("Error occurred");
  }
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});