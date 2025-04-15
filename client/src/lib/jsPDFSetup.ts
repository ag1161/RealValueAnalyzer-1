import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

interface PropertyData {
  id: string | undefined;
  name: string;
  address: string;
  propertyType: string;
  purchasePrice: number;
  units: number;
  squareFootage: number;
  yearBuilt: number;
}

interface IncomeData {
  totalRentalIncome: number;
  otherIncome: number;
  vacancyLoss: number;
  effectiveGrossIncome: number;
}

interface ExpenseData {
  propertyTax: number;
  insurance: number;
  management: number;
  maintenance: number;
  utilities: number;
  administrative: number;
  totalOperatingExpenses: number;
}

interface ResultsData {
  effectiveGrossIncome: number;
  totalOperatingExpenses: number;
  netOperatingIncome: number;
  capRate: number;
  cashOnCashReturn: number;
}

interface FinancingData {
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  monthlyPayment: number;
  amortization: number;
}

export function generatePDF(
  property: PropertyData,
  income: IncomeData,
  expenses: ExpenseData,
  financing: FinancingData,
  results: ResultsData
) {
  // Create a new jsPDF instance
  const doc = new jsPDF();
  const dateGenerated = new Date().toLocaleDateString();
  
  // Add header
  doc.setFontSize(24);
  doc.setTextColor(46, 91, 255); // Primary color
  doc.text('REIAnalysis Report', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setTextColor(26, 43, 72); // Dark text color
  doc.text(`Generated on ${dateGenerated}`, 105, 28, { align: 'center' });
  
  // Property Details
  doc.setFontSize(18);
  doc.setTextColor(46, 91, 255);
  doc.text('Property Information', 14, 40);
  
  doc.setFontSize(11);
  doc.setTextColor(26, 43, 72);
  
  const propertyDetails = [
    [`Property Name:`, `${property.name}`],
    [`Address:`, `${property.address}`],
    [`Property Type:`, `${property.propertyType}`],
    [`Purchase Price:`, `$${property.purchasePrice.toLocaleString()}`],
    [`Number of Units:`, `${property.units}`],
    [`Square Footage:`, `${property.squareFootage.toLocaleString()} sf`],
    [`Year Built:`, `${property.yearBuilt}`],
  ];
  
  doc.autoTable({
    startY: 45,
    head: [['Property Details', 'Value']],
    body: propertyDetails,
    theme: 'plain',
    styles: { fontSize: 10 },
    columnStyles: { 0: { cellWidth: 80 } }
  });
  
  // Financial Summary
  doc.setFontSize(18);
  doc.setTextColor(46, 91, 255);
  doc.text('Financial Summary', 14, doc.autoTable.previous.finalY + 15);
  
  const financialSummary = [
    ['Effective Gross Income:', `$${income.effectiveGrossIncome.toLocaleString()}`],
    ['Operating Expenses:', `$${expenses.totalOperatingExpenses.toLocaleString()}`],
    ['Net Operating Income (NOI):', `$${results.netOperatingIncome.toLocaleString()}`],
    ['Cap Rate:', `${results.capRate.toFixed(2)}%`],
    ['Cash-on-Cash Return:', `${results.cashOnCashReturn.toFixed(2)}%`]
  ];
  
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 20,
    head: [['Financial Metric', 'Value']],
    body: financialSummary,
    theme: 'grid',
    headStyles: { fillColor: [46, 91, 255] },
    styles: { fontSize: 10 },
    columnStyles: { 0: { cellWidth: 100 } }
  });
  
  // Income Breakdown
  doc.setFontSize(18);
  doc.setTextColor(46, 91, 255);
  doc.text('Income Breakdown', 14, doc.autoTable.previous.finalY + 15);
  
  const incomeBreakdown = [
    ['Total Rental Income:', `$${income.totalRentalIncome.toLocaleString()}`],
    ['Other Income:', `$${income.otherIncome.toLocaleString()}`],
    ['Less: Vacancy & Credit Loss:', `$${income.vacancyLoss.toLocaleString()}`],
    ['Effective Gross Income:', `$${income.effectiveGrossIncome.toLocaleString()}`]
  ];
  
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 20,
    head: [['Income Source', 'Annual Amount']],
    body: incomeBreakdown,
    theme: 'striped',
    headStyles: { fillColor: [0, 196, 140] },
    styles: { fontSize: 10 }
  });
  
  // Expense Breakdown
  doc.setFontSize(18);
  doc.setTextColor(46, 91, 255);
  doc.text('Expense Breakdown', 14, doc.autoTable.previous.finalY + 15);
  
  const expenseBreakdown = [
    ['Property Taxes:', `$${expenses.propertyTax.toLocaleString()}`],
    ['Insurance:', `$${expenses.insurance.toLocaleString()}`],
    ['Management:', `$${expenses.management.toLocaleString()}`],
    ['Repairs & Maintenance:', `$${expenses.maintenance.toLocaleString()}`],
    ['Utilities:', `$${expenses.utilities.toLocaleString()}`],
    ['Administrative:', `$${expenses.administrative.toLocaleString()}`],
    ['Total Operating Expenses:', `$${expenses.totalOperatingExpenses.toLocaleString()}`]
  ];
  
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 20,
    head: [['Expense Category', 'Annual Amount']],
    body: expenseBreakdown,
    theme: 'striped',
    headStyles: { fillColor: [255, 100, 124] },
    styles: { fontSize: 10 }
  });
  
  // Financing Information
  doc.setFontSize(18);
  doc.setTextColor(46, 91, 255);
  doc.text('Financing Information', 14, doc.autoTable.previous.finalY + 15);
  
  const financingInfo = [
    ['Loan Amount:', `$${financing.loanAmount.toLocaleString()}`],
    ['Interest Rate:', `${financing.interestRate.toFixed(2)}%`],
    ['Loan Term:', `${financing.loanTerm} years`],
    ['Amortization:', `${financing.amortization} years`],
    ['Monthly Payment:', `$${financing.monthlyPayment.toLocaleString()}`]
  ];
  
  doc.autoTable({
    startY: doc.autoTable.previous.finalY + 20,
    head: [['Financing Details', 'Value']],
    body: financingInfo,
    theme: 'grid',
    headStyles: { fillColor: [100, 116, 139] },
    styles: { fontSize: 10 },
    columnStyles: { 0: { cellWidth: 100 } }
  });
  
  // Add footer
  const pageCount = doc.internal.getNumberOfPages();
  doc.setFontSize(10);
  doc.setTextColor(150, 150, 150);
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.text(`REIAnalysis - Professional Real Estate Investment Analysis | Page ${i} of ${pageCount}`, 105, 285, { align: 'center' });
  }
  
  return doc;
}
