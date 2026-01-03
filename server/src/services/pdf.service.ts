import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { promisify } from 'util';
const pdfParse = require('pdf-parse');

const writeFileAsync = promisify(fs.writeFile);
const unlinkAsync = promisify(fs.unlink);

/**
 * Extract text from a PDF URL
 */
export async function extractPdfText(pdfUrl: string): Promise<string> {
  let tempFilePath = '';
  
  try {
    // Download the PDF
    const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
    const pdfBuffer = Buffer.from(response.data);
    
    // Save to temp file
    const tempDir = os.tmpdir();
    const fileName = `pdf-${Date.now()}.pdf`;
    tempFilePath = path.join(tempDir, fileName);
    
    await writeFileAsync(tempFilePath, pdfBuffer);
    
    // Extract text from PDF
    const pdfData = await pdfParse(pdfBuffer);
    return pdfData.text.replace(/\s+/g, ' ').trim();
    
  } catch (error) {
    console.error(`Error extracting text from PDF ${pdfUrl}:`, error);
    return '';
  } finally {
    // Clean up temp file
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        await unlinkAsync(tempFilePath);
      } catch (error) {
        console.error(`Error deleting temp file ${tempFilePath}:`, error);
      }
    }
  }
}
