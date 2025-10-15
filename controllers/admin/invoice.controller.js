import InvoiceModel from "../../models/admin/invoice.model.js";
import pdf from "html-pdf";
import ItemModel from "../../models/product/item.product.js";
import mongoose from "mongoose";

// Create a new Invoice
export const createInvoice = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { vendorId, items, totalAmount, invoiceId, invoiceDate, dueDate, paymentStatus, paymentMethod, transactionId, notes } = req?.body  || {};
    const createdBy = req?.user?.id;

    if (!vendorId || !items || !totalAmount || !invoiceId) {
      return res.status(400).json({ message: "vendorId, items, totalAmount, and invoiceId are required" });
    }

    for (const item of items) {
      const productExists = await ItemModel.findById(item?.productId).session(session);
      if (!productExists) {
        await session.abortTransaction();
        return res.status(404).json({ message: `Item with ID ${item?.productId} not found` });
      }
    }

    const newInvoice = await InvoiceModel.create(
      [
        {
          vendorId,
          items,
          totalAmount,
          invoiceId,
          invoiceDate,
          dueDate,
          paymentStatus,
          paymentMethod,
          transactionId,
          notes,
          createdBy,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({ success: true, invoice: newInvoice[0] });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Get all Invoices
export const getInvoices = async (req, res) => {
  try {
    const invoices = await InvoiceModel.find()
      .populate("vendorId", "name email") // populate vendor details
      .populate("items.productId", "name sellingPrice") // populate product details
      .populate("createdBy updatedBy", "name email")
      .sort({ createdAt: -1 }); // latest first

    res.status(200).json({ success: true, invoices });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Get Invoice by ID
export const getInvoiceById = async (req, res) => {
  try {
    const { id } = req?.params;

    const invoice = await InvoiceModel.findById(id)
      ?.populate("vendorId", "name email")
      ?.populate("items.productId", "name sellingPrice")
      ?.populate("createdBy updatedBy", "name email");

    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    res.status(200).json({ success: true, invoice });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Update Invoice
export const updateInvoice = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req?.params;
    const updatedBy = req?.user?.id;

    const updatedInvoice = await InvoiceModel.findByIdAndUpdate(
      id,
      { ...req.body, updatedBy },
      { new: true, runValidators: true, session }
    );

    if (!updatedInvoice) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ success: true, invoice: updatedInvoice });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Delete Invoice
export const deleteInvoice = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req?.params;

    const deletedInvoice = await InvoiceModel.findByIdAndDelete(id, { session });

    if (!deletedInvoice) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Invoice not found" });
    }

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({ success: true, message: "Invoice deleted successfully" });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// Download Invoice PDF
export const downloadInvoice = async (req, res) => {
  try {
    const { id } = req?.params;
    
    const invoice = await InvoiceModel.findById(id)
      ?.populate("vendorId", "vendorName vendorEmail GSTNumber")
      ?.populate("items.productId", "name sellingPrice");

    if (!invoice) {
      return res.status(404).json({ success: false, message: "Invoice not found." });
    }

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { text-align: center; }
            p { margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            tfoot td { font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>GloomShine pvt limited</h1>
          <h1>Invoice - ${invoice?.invoiceId || "-"}</h1>
          <p><strong>Vendor:</strong> ${invoice?.vendorId?.vendorName || "-"}</p>
          <p><strong>Vendor GST:</strong> ${invoice?.vendorId?.GSTNumber || "-"}</p>
          <p><strong>Date:</strong> ${invoice?.invoiceDate?.toDateString() || "-"}</p>
          <p><strong>Due Date:</strong> ${invoice?.dueDate?.toDateString() || "-"}</p>
          <p><strong>Payment Status:</strong> ${invoice?.paymentStatus || "-"}</p>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Size</th>
                <th>Color</th>
                <th>Quantity</th>
                <th>Price (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${
                invoice?.items?.length
                  ? invoice?.items
                      .map(
                        (item, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${item?.productId?.name || "-"}</td>
                    <td>${item?.size || "-"}</td>
                    <td>${item?.color || "-"}</td>
                    <td>${item?.quantity || 0}</td>
                    <td>₹${item?.buy_price || 0}</td>
                  </tr>`
                      )
                      .join("")
                  : `<tr><td colspan="6" style="text-align:center;">No items found</td></tr>`
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="5">Total Amount</td>
                <td>₹${invoice?.totalAmount || 0}</td>
              </tr>
            </tfoot>
          </table>

          ${invoice?.notes ? `<p><strong>Notes:</strong> ${invoice?.notes}</p>` : ""}
        </body>
      </html>
    `;

    pdf.create(html).toStream((err, stream) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: "Failed to generate PDF", error: err?.message });
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=invoice-${invoice?.invoiceId || "unknown"}.pdf`
      );

      stream?.pipe(res);
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err?.message || "Server Error" });
  }
};
