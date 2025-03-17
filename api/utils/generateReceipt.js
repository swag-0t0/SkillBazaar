import PDFDocument from 'pdfkit';
import { uploadPDF } from '../../client/src/pages/utils/upload.js';
import axios from 'axios';

// Helper functions to fetch data
const fetchUserInfo = async (userId) => {
  try {
    const response = await axios.get(`http://localhost:8800/api/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user info for ${userId}:`, error);
    return null;
  }
};

const fetchGigInfo = async (gigId) => {
  try {
    const response = await axios.get(`http://localhost:8800/api/gigs/${gigId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching gig info for ${gigId}:`, error);
    return null;
  }
};

export const generateReceipt = async (orderData) => {
  try {
    // Fetch all required data
    const [buyerInfo, sellerInfo, gigInfo] = await Promise.all([
      fetchUserInfo(orderData.buyerId),
      fetchUserInfo(orderData.sellerId),
      fetchGigInfo(orderData.gigId)
    ]);

    // console.log('Data fetched:', {
    //   buyer: buyerInfo,
    //   seller: sellerInfo,
    //   gig: gigInfo
    // });

    const doc = new PDFDocument({
      size: [500, 600],
      margin: 30,
      font: 'Courier' // Courier is a built-in monospace font similar to Consolas
    });

    // Enhanced color palette
    const colors = {
      primary: '#1a5f7a',    // Deep blue
      secondary: '#159895',   // Teal
      accent: '#57c5b6',      // Light teal
      highlight: '#002B5B',   // Dark blue
      text: '#1B2430',        // Dark gray for text
      success: '#159895'      // Green for success status
    };

    const chunks = [];
    doc.on('data', chunk => chunks.push(chunk));
    const pdfFinished = new Promise((resolve, reject) => {
      doc.on('end', () => resolve());
      doc.on('error', reject);
    });

    // Colorful header with gradient-like effect
    doc
      .fontSize(24)
      .fillColor(colors.primary)
      .text('SkillBazaar', { align: 'center' })
      .fontSize(14)
      .fillColor(colors.secondary)
      .text('Payment Receipt', { align: 'center' })
      .moveDown(2); // Increased spacing after header

    // Two-column layout
    const startX = 40;
    const startY = 140; // Increased starting Y position
    const columnGap = 250;

    // Left column - Gig Details with accent colors
    doc
      .fontSize(12)
      .fillColor(colors.primary)
      .text('Gig Details', startX, startY, { underline: true })
      .moveDown(1) // Added extra space after heading
      .fontSize(10)
      .fillColor(colors.text)
      .moveDown(0.3)
      .text(`Title: `, { continued: true })
      .fillColor(colors.secondary)
      .text(orderData.title)
      .fillColor(colors.text)
      .moveDown(0.2)
      .text(`Category: `, { continued: true })
      .fillColor(colors.secondary)
      .text(gigInfo?.catagory || 'N/A')
      .fillColor(colors.text)
      .moveDown(0.2)
      .text(`Price: `, { continued: true })
      .fillColor(colors.accent)
      .text(`$${orderData.price.toFixed(2)}`);

    // Right column - User Details with accent colors
    doc
      .fontSize(12)
      .fillColor(colors.primary)
      .text('User Details', startX + columnGap, startY, { underline: true })
      .moveDown(1) // Added extra space after heading
      .fontSize(10)
      .fillColor(colors.text)
      .text(`Buyer: `, { continued: true })
      .fillColor(colors.secondary)
      .text(buyerInfo?.username || 'N/A')
      .moveDown(0.2)
      .fillColor(colors.text)
      .text(`Buyer Email: `, { continued: true })
      .fillColor(colors.secondary)
      .text(buyerInfo?.email || 'N/A')
      .moveDown(0.2)
      .fillColor(colors.text)
      .text(`Seller: `, { continued: true })
      .fillColor(colors.secondary)
      .text(sellerInfo?.username || 'N/A')
      .moveDown(0.2)
      .fillColor(colors.text)
      .text(`Seller Email: `, { continued: true })
      .fillColor(colors.secondary)
      .text(sellerInfo?.email || 'N/A');

    // Receipt Details with colored sections
    doc
      .moveDown(4) // Increased spacing before receipt details
      .fontSize(12)
      .fillColor(colors.primary)
      .text('Receipt Details', startX, doc.y, { underline: true })
      .moveDown(1); // Added extra space after heading

    // Transaction details with colored values
    const details = [
      ['Transaction ID:', orderData.payment_intent],
      ['Date:', new Date().toLocaleDateString()],
      ['Payment Status:', 'Completed'],
      ['Transaction Amount:', `$${orderData.price.toFixed(2)}`]
    ];

    details.forEach(([label, value]) => {
      doc
        .fontSize(10)
        .fillColor(colors.text)
        .text(label, startX, doc.y, {
          continued: true,
          width: 120
        })
        .fillColor(colors.accent)
        .text(`: ${value}`)
        .moveDown(0.3);
    });

    // Stylish footer with gradient-like effect
    doc
      .moveDown(3)
      .fontSize(9)
      .fillColor(colors.primary)
      .text('Thank you for choosing SkillBazaar!', { align: 'center' })
      .moveDown(0.3)
      .fillColor(colors.secondary)
      .text(`Receipt Generated: ${new Date().toLocaleString()}`, { align: 'center' })
      .moveDown(0.3)
      .fillColor(colors.accent)
      .text('For any questions, please contact support@skillbazaar.com', { align: 'center' });

    // Decorative lines with gradient effect
    doc
      .strokeColor(colors.primary)
      .lineWidth(1)
      .moveTo(30, 110)
      .lineTo(470, 110)
      .stroke()
      .strokeColor(colors.accent)
      .lineWidth(0.5)
      .moveTo(30, 112)
      .lineTo(470, 112)
      .stroke();

    doc.end();
    await pdfFinished;

    // Create and upload PDF
    const pdfBuffer = Buffer.concat(chunks);
    const pdfFile = new File(
      [pdfBuffer],
      `${orderData.payment_intent}.pdf`,
      { type: 'application/pdf' }
    );

    const uploadedUrl = await uploadPDF(pdfFile);
    console.log('PDF uploaded successfully:');
    
    return uploadedUrl;

  } catch (error) {
    console.error('Error generating receipt:', error);
    throw error;
  }
};