import Tesseract from 'tesseract.js';

export async function scanInvoice(imageFile: File | string) {
  try {
    const result = await Tesseract.recognize(
      imageFile,
      'por+eng',
      { logger: m => console.log(m) }
    );
    
    // Simple regex to find amounts
    const text = result.data.text;
    const amountMatch = text.match(/R\$\s?(\d+([.,]\d{2})?)/i) || text.match(/(\d+([.,]\d{2})?)/);
    const amount = amountMatch ? amountMatch[1].replace(',', '.') : "0.00";

    return {
      text,
      amount: parseFloat(amount),
    };
  } catch (error) {
    console.error("OCR Error:", error);
    throw error;
  }
}
