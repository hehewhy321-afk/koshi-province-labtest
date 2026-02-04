import { useRef } from 'react';
import { format } from 'date-fns';
import { Printer, X, Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface PrintableOrder {
  id: string;
  patient_name: string;
  patient_phone?: string;
  patient_email?: string;
  patient_address?: string;
  patient_province?: string;
  patient_district?: string;
  patient_ward?: string;
  patient_id_image_url?: string;
  discount_type: string;
  discount_percentage: number;
  subtotal: number;
  discount_amount: number;
  total: number;
  created_at: string;
  items: Array<{
    test_name: string;
    rate: number;
  }>;
}

interface PrintPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: PrintableOrder | null;
}

export function PrintPreview({ open, onOpenChange, order }: PrintPreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);

  if (!order) return null;

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Lab Test Invoice - ${order.patient_name}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: system-ui, -apple-system, sans-serif; 
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header { text-align: center; margin-bottom: 24px; }
            .header h1 { font-size: 24px; color: #1f7a5c; margin-bottom: 4px; }
            .header p { color: #666; font-size: 14px; }
            .header .subtitle { font-size: 12px; }
            .invoice-info { display: flex; justify-content: space-between; margin-bottom: 20px; }
            .invoice-info div { font-size: 14px; }
            .patient-info { background: #f5f5f5; padding: 16px; border-radius: 8px; margin-bottom: 20px; }
            .patient-info h3 { font-size: 14px; color: #666; margin-bottom: 8px; }
            .patient-info p { margin: 4px 0; }
            .patient-name { font-weight: bold; font-size: 16px; color: #1f7a5c; }
            .patient-phone { font-weight: bold; color: #1f7a5c; }
            .patient-address { margin-top: 8px; padding-top: 8px; border-top: 1px solid #ddd; }
            .id-image { width: 200px; height: 120px; border: 2px solid #1f7a5c; border-radius: 8px; object-fit: cover; }
            .large-id-image { width: 320px; height: 192px; border: 4px solid #1f7a5c; border-radius: 12px; object-fit: cover; margin: 0 auto; display: block; }
            .id-section-large { text-align: center; margin-top: 32px; }
            .id-section-large h3 { font-size: 18px; font-weight: bold; color: #1f7a5c; margin-bottom: 16px; }
            .id-section-large p { font-size: 12px; color: #666; margin-top: 8px; }
            .patient-details { display: flex; gap: 20px; align-items: flex-start; }
            .patient-info-content { flex: 1; }
            .id-section { flex-shrink: 0; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
            th { background: #f9f9f9; font-weight: 600; }
            .text-right { text-align: right; }
            .summary { margin-left: auto; width: 280px; }
            .summary-row { display: flex; justify-content: space-between; padding: 8px 0; }
            .summary-row.total { border-top: 2px solid #1f7a5c; font-weight: bold; font-size: 18px; }
            .discount-badge { background: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 4px; font-size: 12px; }
            .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const discountLabels: Record<string, string> = {
    general: 'General',
    student: 'Student',
    senior_citizen: 'Senior Citizen',
    staff: 'Staff',
    other: 'Special',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Printer className="h-5 w-5 text-primary" />
              Invoice Preview
            </span>
          </DialogTitle>
        </DialogHeader>

        {/* Printable Content */}
        <div ref={printRef} className="bg-white text-foreground p-6 rounded-lg">
          {/* Header */}
          <div className="header text-center mb-6">
            <h1 className="text-2xl font-bold text-primary">LabTest Koshi Province</h1>
            <p className="text-muted-foreground text-sm">Laboratory Test Management System</p>
            <p className="text-muted-foreground text-xs">Serving Koshi Province, Nepal</p>
          </div>

          {/* Invoice Info */}
          <div className="flex justify-between text-sm mb-6">
            <div>
              <p className="text-muted-foreground">Invoice #</p>
              <p className="font-mono">{order.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground">Date</p>
              <p>{format(new Date(order.created_at), 'PPP')}</p>
            </div>
          </div>

          {/* Patient Info */}
          <div className="bg-muted/30 p-4 rounded-lg mb-6">
            <h3 className="text-sm text-muted-foreground mb-3">Patient Details</h3>
            
            <div className="patient-details">
              <div className="patient-info-content">
                <p className="font-bold text-lg text-primary patient-name">{order.patient_name}</p>
                {order.patient_phone && (
                  <p className="text-sm font-bold text-primary patient-phone">
                    Phone: {order.patient_phone}
                  </p>
                )}
                
                {/* Address Section */}
                {(order.patient_address || order.patient_district || order.patient_province || order.patient_ward) && (
                  <div className="mt-3 pt-3 border-t border-border/50 patient-address">
                    <p className="text-sm font-medium text-muted-foreground mb-1">Address:</p>
                    {order.patient_address && <p className="text-sm">{order.patient_address}</p>}
                    <p className="text-sm">
                      {[
                        order.patient_ward ? `Ward ${order.patient_ward}` : null,
                        order.patient_district,
                        order.patient_province
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>
                )}

                {order.discount_type !== 'general' && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs bg-success/10 text-success px-2 py-1 rounded">
                      {discountLabels[order.discount_type]} Discount ({order.discount_percentage}%)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tests Table */}
          <table className="w-full mb-6">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 text-sm font-semibold">#</th>
                <th className="text-left py-3 text-sm font-semibold">Test Name</th>
                <th className="text-right py-3 text-sm font-semibold">Rate</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => (
                <tr key={index} className="border-b border-border/50">
                  <td className="py-3 text-sm text-muted-foreground">{index + 1}</td>
                  <td className="py-3 text-sm">{item.test_name}</td>
                  <td className="py-3 text-sm text-right">Rs. {item.rate.toLocaleString()}/-</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Summary */}
          <div className="ml-auto w-72">
            <div className="flex justify-between py-2 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>Rs. {order.subtotal.toLocaleString()}/-</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between py-2 text-sm text-success">
                <span>Discount ({order.discount_percentage}%)</span>
                <span>- Rs. {order.discount_amount.toLocaleString()}/-</span>
              </div>
            )}
            <Separator className="my-2" />
            <div className="flex justify-between py-2 text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">Rs. {order.total.toLocaleString()}/-</span>
            </div>
          </div>

          {/* ID Card Image - Large Display for Reception */}
          {order.patient_id_image_url && (
            <div className="mt-8 text-center">
              <h3 className="text-lg font-semibold mb-4 text-primary">Patient ID Card</h3>
              <div className="flex justify-center">
                <img
                  src={order.patient_id_image_url}
                  alt="Patient ID Card"
                  className="w-[400px] h-[260px] object-cover border-4 border-primary rounded-lg shadow-lg"
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Please verify patient identity with this ID card
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="text-center mt-8 pt-6 border-t border-border text-xs text-muted-foreground">
            <p>Thank you for choosing LabTest Koshi Province</p>
            <p>This is a computer-generated invoice</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4">
          <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" />
            Close
          </Button>
          <Button className="flex-1" onClick={handlePrint}>
            <Printer className="mr-2 h-4 w-4" />
            Print Invoice
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
