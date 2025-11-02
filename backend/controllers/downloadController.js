const Expense = require("../models/Expense");
const PDFDocument = require("pdfkit");
const createCsvWriter = require("csv-writer").createObjectCsvStringifier;

// Download expenses as CSV
exports.downloadCSV = async (req, res) => {
  try {
    const userId = req.user;
    const expenses = await Expense.find({ user: userId }).sort({ date: -1 });

    if (expenses.length === 0) {
      return res.status(404).json({ message: "No expenses found" });
    }

    // Create CSV header
    const csvWriter = createCsvWriter({
      header: [
        { id: "date", title: "Date" },
        { id: "title", title: "Title" },
        { id: "category", title: "Category" },
        { id: "amount", title: "Amount" },
      ],
    });

    // Format expenses for CSV
    const csvData = expenses.map((expense) => ({
      date: new Date(expense.date).toLocaleDateString("en-US"),
      title: expense.title,
      category: expense.category,
      amount: expense.amount.toFixed(2),
    }));

    // Generate CSV string
    const csvString = csvWriter.getHeaderString() + csvWriter.stringifyRecords(csvData);

    // Set response headers
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=expenses-${new Date().toISOString().split("T")[0]}.csv`
    );

    res.send(csvString);
  } catch (error) {
    console.error("CSV download error:", error);
    res.status(500).json({ message: "Server error generating CSV" });
  }
};

// Download expenses as PDF
exports.downloadPDF = async (req, res) => {
  try {
    const userId = req.user;
    const expenses = await Expense.find({ user: userId }).sort({ date: -1 });

    if (expenses.length === 0) {
      return res.status(404).json({ message: "No expenses found" });
    }

    // Calculate totals
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryTotals = {};
    expenses.forEach((exp) => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });
    
    // Set response headers
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=expenses-${new Date().toISOString().split("T")[0]}.pdf`
    );

    // Pipe PDF to response
    doc.pipe(res);

    // PDF Header
    doc
      .fontSize(24)
      .fillColor("#6366f1")
      .text("Expense Report", { align: "center" })
      .moveDown();

    doc
      .fontSize(12)
      .fillColor("#6b7280")
      .text(`Generated on: ${new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`, { align: "center" })
      .moveDown(2);

    // Summary Section
    doc
      .fontSize(18)
      .fillColor("#1f2937")
      .text("Summary", { underline: true })
      .moveDown();

    doc
      .fontSize(14)
      .fillColor("#1f2937")
      .text(`Total Expenses: ₹${totalAmount.toFixed(2)}`, { indent: 20 })
      .text(`Number of Expenses: ${expenses.length}`, { indent: 20 })
      .moveDown();

    // Category Breakdown
    doc
      .fontSize(16)
      .fillColor("#6366f1")
      .text("Category Breakdown", { underline: true })
      .moveDown();

    Object.entries(categoryTotals)
      .sort(([, a], [, b]) => b - a)
      .forEach(([category, amount]) => {
        doc
          .fontSize(12)
          .fillColor("#1f2937")
          .text(`${category}: ₹${amount.toFixed(2)}`, { indent: 20 });
      });

    doc.moveDown(2);

    // Expense Details
    doc
      .fontSize(18)
      .fillColor("#1f2937")
      .text("Expense Details", { underline: true })
      .moveDown();

    // Table Header
    doc
      .fontSize(10)
      .fillColor("#6366f1")
      .text("Date", 50, doc.y)
      .text("Title", 150, doc.y)
      .text("Category", 280, doc.y)
      .text("Amount", 400, doc.y, { width: 100, align: "right" })
      .moveDown();

    // Draw line
    doc
      .moveTo(50, doc.y)
      .lineTo(500, doc.y)
      .strokeColor("#e5e7eb")
      .lineWidth(1)
      .stroke()
      .moveDown(5);

    // Expense rows
    expenses.forEach((expense, index) => {
      const y = doc.y;
      
      doc
        .fontSize(10)
        .fillColor("#1f2937")
        .text(new Date(expense.date).toLocaleDateString("en-US"), 50, y)
        .text(expense.title, 150, y, { width: 120, ellipsis: true })
        .text(expense.category, 280, y, { width: 100 })
        .text(`₹${expense.amount.toFixed(2)}`, 400, y, { width: 100, align: "right" });

      // Alternate row background
      if (index % 2 === 0) {
        doc
          .rect(50, y - 2, 450, 15)
          .fillColor("#f9fafb")
          .fill()
          .fillColor("#1f2937"); // Reset color
      }

      doc.moveDown(15);

      // Add new page if needed
      if (doc.y > 700) {
        doc.addPage();
      }
    });

    // Footer
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(
        `Generated by Expense Tracker AI - Total: ₹${totalAmount.toFixed(2)}`,
        { align: "center" }
      );

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error("PDF download error:", error);
    res.status(500).json({ message: "Server error generating PDF" });
  }
};

