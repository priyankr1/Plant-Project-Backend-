import QRCode from "qrcode";
import qrCodeModel from "../models/qrcode/qrCode.js";

export const generateQrForPlant = async (itemId, careDescription = "") => {
  try {
    const guideUrl = `http://localhost:5173/products/edit-item/${itemId}`;

    const qrCodeData = await QRCode.toDataURL(guideUrl);

    // Save to DB
    const qrCodeDoc = await qrCodeModel.create({
      careDescription,
      qrCode: qrCodeData
    });

    return qrCodeDoc;
  } catch (error) {
    console.error("QR generation error:", error.message);
    throw new Error("Failed to generate QR code");
  }
};
