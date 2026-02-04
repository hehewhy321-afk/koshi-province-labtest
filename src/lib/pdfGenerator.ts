import { format } from 'date-fns';

interface OrderData {
  id: string;
  patient_name: string;
  patient_phone?: string;
  patient_address?: string;
  patient_ward?: string;
  patient_district?: string;
  patient_province?: string;
  patient_id_image_url?: string;
  created_at: string;
  subtotal: number;
  discount_amount: number;
  discount_percentage: number;
  discount_type: string;
  total: number;
  status: string;
}

interface OrderItem {
  id: string;
  test_name: string;
  rate: number;
}

export async function generateOrderPDF(order: OrderData, orderItems: OrderItem[]) {
  // Create a new window for the PDF content
  const printWindow = window.open('', '_blank');
  
  if (!printWindow) {
    throw new Error('Unable to open print window. Please allow popups.');
  }

  const discountLabels: Record<string, string> = {
    general: 'General',
    student: 'Student',
    senior_citizen: 'Senior Citizen',
    staff: 'Staff',
    other: 'Special',
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Lab Test Order - ${order.id.slice(0, 8).toUpperCase()}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.3;
          color: #333;
          background: white;
          padding: 10mm;
          font-size: 11px;
        }
        
        .invoice-container {
          max-width: 190mm;
          margin: 0 auto;
          background: white;
          border: 1px solid #ddd;
          border-radius: 6px;
          overflow: hidden;
        }
        
        .header {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          padding: 12px 15px;
          text-align: center;
        }
        
        .header h1 {
          font-size: 20px;
          margin-bottom: 2px;
          font-weight: bold;
        }
        
        .header p {
          font-size: 11px;
          opacity: 0.9;
        }
        
        .content {
          padding: 15px;
        }
        
        .patient-info {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          padding: 10px;
          margin-bottom: 12px;
        }
        
        .patient-info h3 {
          color: #6366f1;
          font-size: 12px;
          margin-bottom: 6px;
          border-bottom: 1px solid #6366f1;
          padding-bottom: 2px;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }
        
        .info-item {
          margin-bottom: 4px;
          font-size: 10px;
        }
        
        .info-label {
          font-weight: 600;
          color: #555;
          display: inline-block;
          min-width: 60px;
        }
        
        .info-value {
          color: #333;
        }
        
        .tests-section {
          margin: 12px 0;
        }
        
        .tests-section h3 {
          color: #6366f1;
          font-size: 12px;
          margin-bottom: 6px;
          border-bottom: 1px solid #6366f1;
          padding-bottom: 2px;
        }
        
        .tests-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 6px;
          border: 1px solid #e5e7eb;
          font-size: 10px;
        }
        
        .tests-table th {
          background: #f3f4f6;
          padding: 6px 8px;
          text-align: left;
          font-weight: 600;
          color: #555;
          border: 1px solid #e5e7eb;
        }
        
        .tests-table td {
          padding: 5px 8px;
          border: 1px solid #e5e7eb;
        }
        
        .tests-table .number {
          text-align: center;
          width: 25px;
        }
        
        .tests-table .amount {
          text-align: right;
          font-weight: 500;
          width: 70px;
        }
        
        .summary-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-top: 12px;
        }
        
        .summary {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          padding: 10px;
        }
        
        .summary h3 {
          color: #6366f1;
          font-size: 12px;
          margin-bottom: 6px;
          border-bottom: 1px solid #6366f1;
          padding-bottom: 2px;
        }
        
        .summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 3px;
          font-size: 10px;
        }
        
        .summary-row.total {
          border-top: 1px solid #cbd5e1;
          padding-top: 6px;
          margin-top: 6px;
          font-size: 11px;
          font-weight: bold;
          color: #6366f1;
        }
        
        .discount {
          color: #10b981;
        }
        
        .id-card-section {
          text-align: center;
        }
        
        .id-card-section h3 {
          color: #6366f1;
          font-size: 12px;
          margin-bottom: 6px;
          border-bottom: 1px solid #6366f1;
          padding-bottom: 2px;
        }
        
        .id-card-container {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 4px;
          padding: 15px;
          display: inline-block;
        }
        
        .id-card-image {
          max-width: 280px;
          max-height: 280px;
          border-radius: 1px;
          border: 1px solid #cbd5e1;
        }
        
        .contact-info {
          font-size: 10px;
          line-height: 1.4;
        }
        
        .footer {
          margin-top: 15px;
          text-align: center;
          padding: 10px;
          background: #f8fafc;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 9px;
        }
        
        .status-badge {
          display: inline-block;
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 9px;
          font-weight: 600;
          text-transform: uppercase;
          background: #10b981;
          color: white;
        }
        
        @media print {
          body {
            padding: 5mm;
          }
          
          .invoice-container {
            border: none;
            box-shadow: none;
          }
          
          .no-print {
            display: none !important;
          }
          
          @page {
            size: A4;
            margin: 10mm;
          }
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="header">
          <h1>LabTest Koshi</h1>
          <p>Laboratory Test Order Invoice</p>
        </div>
        
        <div class="content">
          <!-- Patient & Order Info -->
          <div class="info-grid">
            <div class="patient-info">
              <h3>Patient Information</h3>
              <div class="info-item">
                <span class="info-label">Name:</span>
                <span class="info-value">${order.patient_name}</span>
              </div>
              ${order.patient_phone ? `
                <div class="info-item">
                  <span class="info-label">Phone:</span>
                  <span class="info-value">${order.patient_phone}</span>
                </div>
              ` : ''}
              ${order.patient_address ? `
                <div class="info-item">
                  <span class="info-label">Address:</span>
                  <span class="info-value">${order.patient_address}</span>
                </div>
              ` : ''}
              ${(order.patient_ward || order.patient_district || order.patient_province) ? `
                <div class="info-item">
                  <span class="info-label">Location:</span>
                  <span class="info-value">
                    ${[
                      order.patient_ward ? `Ward ${order.patient_ward}` : null,
                      order.patient_district,
                      order.patient_province
                    ].filter(Boolean).join(', ')}
                  </span>
                </div>
              ` : ''}
            </div>
            
            <div class="patient-info">
              <h3>Order Information</h3>
              <div class="info-item">
                <span class="info-label">Order ID:</span>
                <span class="info-value">${order.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Date:</span>
                <span class="info-value">${format(new Date(order.created_at), 'MMM dd, yyyy')}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Status:</span>
                <span class="info-value">
                  <span class="status-badge">${order.status}</span>
                </span>
              </div>
              ${order.discount_type !== 'general' ? `
                <div class="info-item">
                  <span class="info-label">Discount:</span>
                  <span class="info-value">${discountLabels[order.discount_type]} (${order.discount_percentage}%)</span>
                </div>
              ` : ''}
            </div>
          </div>
          
          <!-- Tests Table -->
          <div class="tests-section">
            <h3>Tests Ordered (${orderItems.length})</h3>
            <table class="tests-table">
              <thead>
                <tr>
                  <th class="number">#</th>
                  <th>Test Name</th>
                  <th class="amount">Rate (Rs.)</th>
                </tr>
              </thead>
              <tbody>
                ${orderItems.map((item, index) => `
                  <tr>
                    <td class="number">${index + 1}</td>
                    <td>${item.test_name}</td>
                    <td class="amount">Rs. ${item.rate.toLocaleString()}/-</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <!-- Summary & ID Card -->
          <div class="summary-grid">
            <div class="summary">
              <h3>Payment Summary</h3>
              <div class="summary-row">
                <span>Subtotal:</span>
                <span>Rs. ${order.subtotal.toLocaleString()}/-</span>
              </div>
              ${order.discount_amount > 0 ? `
                <div class="summary-row discount">
                  <span>Discount (${order.discount_percentage}%):</span>
                  <span>- Rs. ${order.discount_amount.toLocaleString()}/-</span>
                </div>
              ` : ''}
              <div class="summary-row total">
                <span>Total Amount:</span>
                <span>Rs. ${order.total.toLocaleString()}/-</span>
              </div>
            </div>
            
            ${order.patient_id_image_url ? `
              <div class="id-card-section">
                <h3>Patient ID Card</h3>
                <div class="id-card-container">
                  <img src="${order.patient_id_image_url}" alt="Patient ID" class="id-card-image" />
                </div>
              </div>
            ` : `
              <div class="summary">
                <h3>Contact Information</h3>
                <div class="contact-info">
                  <p><strong>Lab Address:</strong> Koshi Province, Nepal</p>
                  <p><strong>Phone:</strong> +977-98XXXXXXXX</p>
                  <p><strong>Email:</strong> info@labtestkoshi.com</p>
                </div>
              </div>
            `}
          </div>
        </div>
        
        <div class="footer">
          <p>Thank you for choosing LabTest Koshi</p>
          <p>Generated on ${format(new Date(), 'MMM dd, yyyy')} at ${format(new Date(), 'HH:mm')}</p>
          <p>For queries, contact us at info@labtestkoshi.com</p>
        </div>
      </div>
      
      <div class="no-print" style="text-align: center; margin: 15px; padding: 10px;">
        <button onclick="window.print()" style="
          background: #6366f1;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          margin-right: 8px;
          font-weight: 500;
        ">📄 Download PDF</button>
        <button onclick="window.close()" style="
          background: #6b7280;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          font-size: 14px;
          cursor: pointer;
          font-weight: 500;
        ">✕ Close</button>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  
  // Focus the print window
  printWindow.focus();
  
  return printWindow;
}

export async function downloadOrderPDF(order: OrderData, orderItems: OrderItem[]) {
  try {
    const printWindow = await generateOrderPDF(order, orderItems);
    
    // Auto-trigger print dialog after a short delay
    setTimeout(() => {
      printWindow.print();
    }, 500);
    
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}