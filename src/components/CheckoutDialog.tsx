import { useState, useEffect, useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Printer, User, CreditCard, Percent, MapPin, IdCard, Download, UserCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/ImageUpload';
import { PatientPresetSelector } from '@/components/PatientPresetSelector';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateOrder } from '@/hooks/useOrders';
import { useGuestOrders, guestStorage } from '@/hooks/useGuestOrders';
import { useToast } from '@/hooks/use-toast';
import { nepalProvinces, getDistrictsByProvince, getWardsByDistrict } from '@/data/nepalAddress';

const discountTypes = [
  { value: 'general', label: 'General', discount: 0 },
  { value: 'student', label: 'Student (50% off)', discount: 50 },
  { value: 'senior_citizen', label: 'Senior Citizen (30% off)', discount: 30 },
  { value: 'staff', label: 'Staff (40% off)', discount: 40 },
  { value: 'other', label: 'Other (Custom)', discount: 0 },
] as const;

const checkoutSchema = z.object({
  patient_name: z.string().min(2, 'Name must be at least 2 characters'),
  patient_phone: z.string().optional(),
  patient_address: z.string().min(5, 'Address is required'),
  patient_province: z.string().min(1, 'Province is required'),
  patient_district: z.string().min(1, 'District is required'),
  patient_ward: z.string().min(1, 'Ward is required'),
  patient_id_image: z.string().optional(),
  discount_type: z.enum(['general', 'student', 'senior_citizen', 'staff', 'other']),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (order: any) => void;
}

export function CheckoutDialog({ open, onOpenChange, onSuccess }: CheckoutDialogProps) {
  const { items, getSubtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  const createOrder = useCreateOrder();
  const { createGuestOrder } = useGuestOrders();
  const [selectedDiscountType, setSelectedDiscountType] = useState<string>('general');
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [isGuestCheckout, setIsGuestCheckout] = useState(!user);
  const [currentStep, setCurrentStep] = useState(1); // 1 = Patient Details, 2 = Discount & Payment
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      patient_name: '',
      patient_phone: '',
      patient_address: '',
      patient_province: '',
      patient_district: '',
      patient_ward: '',
      patient_id_image: '',
      discount_type: 'general',
    },
  });

  useEffect(() => {
    if (!open) {
      // Reset states when dialog is closed
      setCurrentStep(1);
      setSelectedPresetId('');
      setSelectedProvince('');
      setSelectedDistrict('');
      form.reset({
        patient_name: '',
        patient_phone: '',
        patient_address: '',
        patient_province: '',
        patient_district: '',
        patient_ward: '',
        patient_id_image: '',
        discount_type: 'general',
      });
    }
  }, [open, form]);

  const availableDistricts = selectedProvince ? getDistrictsByProvince(parseInt(selectedProvince)) : [];
  const availableWards = selectedProvince && selectedDistrict 
    ? getWardsByDistrict(parseInt(selectedProvince), parseInt(selectedDistrict)) 
    : [];

  const handlePresetSelect = useCallback((preset: any) => {
    if (preset) {
      setSelectedPresetId(preset.id);
      
      // Find province and district IDs first
      const province = nepalProvinces.find(p => p.name === preset.patient_province);
      let provinceId = '';
      let districtId = '';
      
      if (province) {
        provinceId = province.id.toString();
        const district = province.districts.find(d => d.name === preset.patient_district);
        if (district) {
          districtId = district.id.toString();
        }
      }
      
      // Update states first
      setSelectedProvince(provinceId);
      setSelectedDistrict(districtId);
      
      // Then update form fields in batch
      const updates = {
        patient_name: preset.patient_name,
        patient_phone: preset.patient_phone || '',
        patient_address: preset.patient_address || '',
        patient_id_image: preset.patient_id_image || '',
        patient_province: provinceId,
        patient_district: districtId,
        patient_ward: preset.patient_ward || '',
      };
      
      // Apply all field updates at once
      Object.entries(updates).forEach(([key, value]) => {
        form.setValue(key as keyof CheckoutFormData, value);
      });
      
      // Trigger form validation to clear any errors
      form.trigger();
      
      toast({
        title: 'Profile loaded',
        description: `${preset.preset_name || preset.patient_name} details have been filled.`,
      });
    } else {
      setSelectedPresetId('');
      
      // Clear form for new patient
      form.reset({
        patient_name: '',
        patient_phone: '',
        patient_address: '',
        patient_province: '',
        patient_district: '',
        patient_ward: '',
        patient_id_image: '',
        discount_type: 'general',
      });
      setSelectedProvince('');
      setSelectedDistrict('');
    }
  }, [form, toast]);

  const getDiscountPercentage = (type: string) => {
    const found = discountTypes.find((d) => d.value === type);
    return found?.discount || 0;
  };

  const subtotal = getSubtotal();
  const discountPercentage = getDiscountPercentage(selectedDiscountType);
  const discountAmount = Math.round(subtotal * (discountPercentage / 100));
  const total = subtotal - discountAmount;

  const requiresIdImage = selectedDiscountType !== 'general';

  const handleContinueToDiscount = () => {
    // Validate first step fields
    const firstStepFields = ['patient_name', 'patient_address', 'patient_province', 'patient_district', 'patient_ward'];
    let hasErrors = false;
    
    firstStepFields.forEach(field => {
      const value = form.getValues(field as keyof CheckoutFormData);
      if (!value) {
        form.setError(field as keyof CheckoutFormData, { message: 'This field is required' });
        hasErrors = true;
      }
    });
    
    if (!hasErrors) {
      setCurrentStep(2);
    }
  };

  const handleBackToDetails = () => {
    setCurrentStep(1);
  };

  const onSubmit = async (data: CheckoutFormData) => {
    if (requiresIdImage && !data.patient_id_image) {
      form.setError('patient_id_image', { message: 'ID card image is required for this discount' });
      return;
    }

    try {
      let order;
      
      if (isGuestCheckout || !user) {
        // Guest checkout
        const guestOrderData = {
          patient_name: data.patient_name,
          patient_phone: data.patient_phone || '',
          patient_address: data.patient_address,
          patient_province: nepalProvinces.find(p => p.id === parseInt(data.patient_province))?.name || '',
          patient_district: availableDistricts.find(d => d.id === parseInt(data.patient_district))?.name || '',
          patient_ward: data.patient_ward,
          patient_id_image_url: data.patient_id_image || undefined,
          discount_type: data.discount_type,
          discount_percentage: discountPercentage,
          subtotal,
          discount_amount: discountAmount,
          total,
          items: items.map((item) => ({
            test_id: item.id,
            test_name: item.test_name,
            rate: item.rate,
          })),
        };
        
        console.log('Creating guest order with data:', guestOrderData);
        const result = await createGuestOrder(guestOrderData);
        
        if (result.error) {
          console.error('Guest order creation error:', result.error);
          throw result.error;
        }
        
        order = result.order;
        
        // Save order to localStorage for guest
        guestStorage.saveOrder({
          ...order,
          items: guestOrderData.items,
        });
        
      } else {
        // Authenticated user checkout
        order = await createOrder.mutateAsync({
          patient_name: data.patient_name,
          patient_phone: data.patient_phone || undefined,
          patient_address: data.patient_address,
          patient_province: nepalProvinces.find(p => p.id === parseInt(data.patient_province))?.name || '',
          patient_district: availableDistricts.find(d => d.id === parseInt(data.patient_district))?.name || '',
          patient_ward: data.patient_ward,
          patient_id_image_url: data.patient_id_image || undefined,
          discount_type: data.discount_type,
          discount_percentage: discountPercentage,
          subtotal,
          discount_amount: discountAmount,
          total,
          items: items.map((item) => ({
            test_id: item.id,
            test_name: item.test_name,
            rate: item.rate,
          })),
        });
      }

      toast({ 
        title: isGuestCheckout ? 'Order created successfully!' : 'Order created successfully!',
        description: isGuestCheckout ? 'Your order has been saved. You can download the receipt now.' : undefined
      });
      clearCart();
      onOpenChange(false);
      onSuccess({ ...order, items, discountPercentage });
    } catch (error) {
      console.error('Order creation error:', error);
      toast({
        title: 'Failed to create order',
        description: error instanceof Error ? error.message : 'Please try again',
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            {currentStep === 1 ? 'Patient Details' : 'Discount & Payment'}
          </DialogTitle>
          <DialogDescription>
            {currentStep === 1 
              ? 'Enter patient information and address details'
              : 'Select discount type and complete your order'
            }
          </DialogDescription>
          
          {/* Guest Checkout Toggle */}
          {user && (
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Guest Checkout</span>
              </div>
              <Switch
                checked={isGuestCheckout}
                onCheckedChange={setIsGuestCheckout}
              />
            </div>
          )}
          
          {isGuestCheckout && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-sm text-blue-700 dark:text-blue-200">
                <strong>Guest Mode:</strong> Your order will be saved in our system, but patient profiles and images will be stored locally on your device.
              </p>
            </div>
          )}
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {currentStep === 1 ? (
              // Step 1: Patient Details
              <>
                {/* Patient Preset Selector */}
                <PatientPresetSelector
                  onPresetSelect={handlePresetSelect}
                  currentFormData={form.getValues()}
                  provinces={nepalProvinces}
                  getDistrictsByProvince={getDistrictsByProvince}
                  getWardsByDistrict={getWardsByDistrict}
                  selectedPresetId={selectedPresetId}
                />

                <Separator />

                {/* Patient Details */}
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Patient Details
                  </h3>

                  <FormField
                    control={form.control}
                    name="patient_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter patient name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 gap-4">
                    <FormField
                      control={form.control}
                      name="patient_phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="98XXXXXXXX" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="patient_address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          Street Address *
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Tole, Street name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="patient_province"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Province *</FormLabel>
                          <Select 
                            value={field.value} 
                            onValueChange={(value) => {
                              field.onChange(value);
                              setSelectedProvince(value);
                              setSelectedDistrict('');
                              form.setValue('patient_district', '');
                              form.setValue('patient_ward', '');
                            }}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {nepalProvinces.map((province) => (
                                <SelectItem key={province.id} value={province.id.toString()}>
                                  {province.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="patient_district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>District *</FormLabel>
                          <Select 
                            value={field.value} 
                            onValueChange={(value) => {
                              field.onChange(value);
                              setSelectedDistrict(value);
                              form.setValue('patient_ward', '');
                            }}
                            disabled={!selectedProvince}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {availableDistricts.map((district) => (
                                <SelectItem key={district.id} value={district.id.toString()}>
                                  {district.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="patient_ward"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Ward *</FormLabel>
                          <Select 
                            value={field.value} 
                            onValueChange={field.onChange}
                            disabled={!selectedDistrict}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {availableWards.map((ward) => (
                                <SelectItem key={ward} value={ward.toString()}>
                                  Ward {ward}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  className="w-full"
                  size="lg"
                  onClick={handleContinueToDiscount}
                >
                  Continue to Discount & Payment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </>
            ) : (
              // Step 2: Discount & Payment
              <>
                <div className="flex items-center gap-2 mb-4">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleBackToDetails}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Details
                  </Button>
                </div>

                {/* Discount Selection */}
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <Percent className="h-4 w-4" />
                    Discount Type
                  </h3>

                  <FormField
                    control={form.control}
                    name="discount_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              setSelectedDiscountType(value);
                            }}
                            className="grid grid-cols-2 gap-3"
                          >
                            {discountTypes.map((type) => (
                              <div key={type.value}>
                                <RadioGroupItem
                                  value={type.value}
                                  id={type.value}
                                  className="peer sr-only"
                                />
                                <Label
                                  htmlFor={type.value}
                                  className="flex items-center justify-between p-3 border rounded-xl cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-accent/50 transition-colors"
                                >
                                  <span className="text-sm font-medium">{type.label}</span>
                                  {type.discount > 0 && (
                                    <span className="text-xs bg-success/10 text-success px-2 py-0.5 rounded-full">
                                      -{type.discount}%
                                    </span>
                                  )}
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {requiresIdImage && (
                    <FormField
                      control={form.control}
                      name="patient_id_image"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <IdCard className="h-4 w-4" />
                            ID Card Image *
                          </FormLabel>
                          <FormControl>
                            <ImageUpload
                              value={field.value}
                              onChange={field.onChange}
                              placeholder={`Upload ${selectedDiscountType.replace('_', ' ')} ID card`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                <Separator />

                {/* Price Summary */}
                <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({items.length} tests)</span>
                    <span>Rs. {subtotal.toLocaleString()}/-</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-success">
                      <span>Discount ({discountPercentage}%)</span>
                      <span>- Rs. {discountAmount.toLocaleString()}/-</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">Rs. {total.toLocaleString()}/-</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  size="lg"
                  disabled={createOrder.isPending}
                >
                  <Download className="mr-2 h-5 w-5" />
                  {createOrder.isPending ? 'Processing...' : 'Confirm & Download Receipt'}
                </Button>
              </>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
