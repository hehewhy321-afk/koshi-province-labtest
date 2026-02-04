import React, { useState, useCallback } from 'react';
import { Plus, User, Star, Trash2, IdCard, Check } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ImageUpload } from '@/components/ImageUpload';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { usePatientPresets, useCreatePatientPreset, useDeletePatientPreset } from '@/hooks/usePatientPresets';
import { guestStorage } from '@/hooks/useGuestOrders';
import { useToast } from '@/hooks/use-toast';
import type { PatientPreset } from '@/hooks/usePatientPresets';

const presetSchema = z.object({
  preset_name: z.string().min(2, 'Profile name must be at least 2 characters'),
  patient_name: z.string().min(2, 'Name must be at least 2 characters'),
  patient_phone: z.string().optional(),
  patient_address: z.string().min(5, 'Address is required'),
  patient_province: z.string().min(1, 'Province is required'),
  patient_district: z.string().min(1, 'District is required'),
  patient_ward: z.string().min(1, 'Ward is required'),
  patient_id_image: z.string().optional(),
  is_default: z.boolean().default(false),
});

type PresetFormData = z.infer<typeof presetSchema>;

interface PatientPresetSelectorProps {
  onPresetSelect: (preset: PatientPreset | null) => void;
  currentFormData?: any;
  provinces?: any[];
  getDistrictsByProvince?: (provinceId: number) => any[];
  getWardsByDistrict?: (provinceId: number, districtId: number) => number[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  editingPreset?: any;
  selectedPresetId?: string; // Add this to track which preset is currently selected
}

export function PatientPresetSelector({ 
  onPresetSelect, 
  currentFormData,
  provinces = [],
  getDistrictsByProvince = () => [],
  getWardsByDistrict = () => [],
  open,
  onOpenChange,
  editingPreset,
  selectedPresetId
}: PatientPresetSelectorProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [isApplyingPreset, setIsApplyingPreset] = useState(false);
  
  const { user } = useAuth();
  const { data: presets = [] } = usePatientPresets();
  const createPreset = useCreatePatientPreset();
  const deletePreset = useDeletePatientPreset();
  const { toast } = useToast();

  // Get profiles based on user status
  const getProfiles = () => {
    if (user) {
      return presets;
    } else {
      return guestStorage.getProfiles();
    }
  };

  const profiles = getProfiles();

  const form = useForm<PresetFormData>({
    resolver: zodResolver(presetSchema),
    defaultValues: {
      preset_name: '',
      patient_name: '',
      patient_phone: '',
      patient_address: '',
      patient_province: '',
      patient_district: '',
      patient_ward: '',
      patient_id_image: '',
      is_default: false,
    },
  });

  // Load editing preset data
  React.useEffect(() => {
    if (editingPreset && open) {
      form.setValue('preset_name', editingPreset.preset_name || '');
      form.setValue('patient_name', editingPreset.patient_name || '');
      form.setValue('patient_phone', editingPreset.patient_phone || '');
      form.setValue('patient_address', editingPreset.patient_address || '');
      form.setValue('patient_id_image', editingPreset.patient_id_image || '');
      form.setValue('is_default', editingPreset.is_default || false);
      
      // Find province and district IDs
      if (provinces.length > 0) {
        const province = provinces.find(p => p.name === editingPreset.patient_province);
        if (province) {
          form.setValue('patient_province', province.id.toString());
          setSelectedProvince(province.id.toString());
          
          const districts = getDistrictsByProvince(province.id);
          const district = districts.find(d => d.name === editingPreset.patient_district);
          if (district) {
            form.setValue('patient_district', district.id.toString());
            setSelectedDistrict(district.id.toString());
            
            if (editingPreset.patient_ward) {
              form.setValue('patient_ward', editingPreset.patient_ward);
            }
          }
        }
      }
    }
  }, [editingPreset, open, provinces, getDistrictsByProvince, form]);

  const availableDistricts = selectedProvince ? getDistrictsByProvince(parseInt(selectedProvince)) : [];
  const availableWards = selectedProvince && selectedDistrict 
    ? getWardsByDistrict(parseInt(selectedProvince), parseInt(selectedDistrict)) 
    : [];

  const handlePresetSelect = useCallback((presetId: string) => {
    if (presetId === 'new') {
      onPresetSelect(null);
      return;
    }
    
    const preset = profiles.find(p => p.id === presetId);
    if (preset) {
      setIsApplyingPreset(true);
      // Add a small delay to ensure the form is ready and provide visual feedback
      setTimeout(() => {
        onPresetSelect(preset);
        setIsApplyingPreset(false);
      }, 100);
    }
  }, [profiles, onPresetSelect]);

  const handleBadgeClick = useCallback((preset: any) => {
    setIsApplyingPreset(true);
    // Immediate visual feedback and ensure proper selection
    setTimeout(() => {
      onPresetSelect(preset);
      setIsApplyingPreset(false);
    }, 100);
  }, [onPresetSelect]);

  const handleCreatePreset = async (data: PresetFormData) => {
    try {
      if (user) {
        // Authenticated user - save to database
        await createPreset.mutateAsync({
          preset_name: data.preset_name,
          patient_name: data.patient_name,
          patient_phone: data.patient_phone,
          patient_address: data.patient_address,
          patient_province: provinces.find(p => p.id === parseInt(data.patient_province))?.name || '',
          patient_district: availableDistricts.find(d => d.id === parseInt(data.patient_district))?.name || '',
          patient_ward: data.patient_ward,
          patient_id_image: data.patient_id_image,
          is_default: data.is_default,
        });
      } else {
        // Guest user - save to localStorage
        const profile = {
          id: editingPreset?.id || Date.now().toString(),
          preset_name: data.preset_name,
          patient_name: data.patient_name,
          patient_phone: data.patient_phone || '',
          patient_address: data.patient_address,
          patient_province: provinces.find(p => p.id === parseInt(data.patient_province))?.name || '',
          patient_district: availableDistricts.find(d => d.id === parseInt(data.patient_district))?.name || '',
          patient_ward: data.patient_ward,
          patient_id_image: data.patient_id_image || '',
          is_default: data.is_default,
        };
        guestStorage.saveProfile(profile);
      }
      
      toast({
        title: editingPreset ? 'Profile updated!' : 'Profile saved!',
        description: 'Patient details have been saved for future use.',
      });
      
      if (onOpenChange) {
        onOpenChange(false);
      } else {
        setShowCreateDialog(false);
      }
      form.reset();
    } catch (error) {
      toast({
        title: editingPreset ? 'Failed to update profile' : 'Failed to save profile',
        description: 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDeletePreset = async (presetId: string) => {
    try {
      if (user) {
        await deletePreset.mutateAsync(presetId);
      } else {
        guestStorage.deleteProfile(presetId);
      }
      toast({
        title: 'Profile deleted',
        description: 'Patient profile has been removed.',
      });
    } catch (error) {
      toast({
        title: 'Failed to delete profile',
        description: 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  const saveCurrentAsPreset = () => {
    if (currentFormData) {
      form.setValue('preset_name', `${currentFormData.patient_name || 'Patient'} - ${new Date().toLocaleDateString()}`);
      form.setValue('patient_name', currentFormData.patient_name || '');
      form.setValue('patient_phone', currentFormData.patient_phone || '');
      form.setValue('patient_address', currentFormData.patient_address || '');
      form.setValue('patient_province', currentFormData.patient_province || '');
      form.setValue('patient_district', currentFormData.patient_district || '');
      form.setValue('patient_ward', currentFormData.patient_ward || '');
      form.setValue('patient_id_image', currentFormData.patient_id_image || '');
      setSelectedProvince(currentFormData.patient_province || '');
      setSelectedDistrict(currentFormData.patient_district || '');
      setShowCreateDialog(true);
    }
  };

  // If used as a dialog (for editing)
  if (open !== undefined && onOpenChange) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPreset ? 'Edit Patient Profile' : 'Create Patient Profile'}
            </DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleCreatePreset)} className="space-y-4">
              <FormField
                control={form.control}
                name="preset_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., John Doe - Regular" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="patient_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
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
              
              <FormField
                control={form.control}
                name="patient_address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Street address" {...field} />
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
                      <FormLabel>Province</FormLabel>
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
                          {provinces.map((province) => (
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
                      <FormLabel>District</FormLabel>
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
                      <FormLabel>Ward</FormLabel>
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
              
              <FormField
                control={form.control}
                name="patient_id_image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <IdCard className="h-4 w-4" />
                      ID Card Image (Optional)
                    </FormLabel>
                    <FormControl>
                      <ImageUpload
                        value={field.value}
                        onChange={field.onChange}
                        placeholder="Upload ID card for future use"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="is_default"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Set as Default</FormLabel>
                      <div className="text-xs text-muted-foreground">
                        Use this profile by default for new orders
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={createPreset.isPending}>
                  {createPreset.isPending ? 'Saving...' : editingPreset ? 'Update Profile' : 'Save Profile'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    );
  }

  // Regular inline selector
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium">Patient Details</label>
        <div className="flex gap-2">
          {currentFormData?.patient_name && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={saveCurrentAsPreset}
            >
              <Plus className="h-4 w-4 mr-1" />
              Save Profile
            </Button>
          )}
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-1" />
                New Profile
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create Patient Profile</DialogTitle>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCreatePreset)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="preset_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Profile Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Doe - Regular" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="patient_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Patient Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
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
                  
                  <FormField
                    control={form.control}
                    name="patient_address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Street address" {...field} />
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
                          <FormLabel>Province</FormLabel>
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
                              {provinces.map((province) => (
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
                          <FormLabel>District</FormLabel>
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
                          <FormLabel>Ward</FormLabel>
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
                  
                  <FormField
                    control={form.control}
                    name="patient_id_image"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <IdCard className="h-4 w-4" />
                          ID Card Image (Optional)
                        </FormLabel>
                        <FormControl>
                          <ImageUpload
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Upload ID card for future use"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="is_default"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Set as Default</FormLabel>
                          <div className="text-xs text-muted-foreground">
                            Use this profile by default for new orders
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex gap-2">
                    <Button type="submit" className="flex-1" disabled={createPreset.isPending}>
                      {createPreset.isPending ? 'Saving...' : 'Save Profile'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setShowCreateDialog(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {profiles.length > 0 && (
        <div className="space-y-2">
          <Select onValueChange={handlePresetSelect} disabled={isApplyingPreset}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder={isApplyingPreset ? "⏳ Applying profile..." : "🔍 Select saved patient or create new"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new">
                <div className="flex items-center gap-2 py-1">
                  <Plus className="h-4 w-4 text-primary" />
                  <span className="font-medium">Create New Patient</span>
                </div>
              </SelectItem>
              {profiles.map((preset) => (
                <SelectItem key={preset.id} value={preset.id}>
                  <div className="flex items-center gap-2 py-1">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <div className="flex flex-col">
                      <span className="font-medium">{preset.preset_name || preset.patient_name}</span>
                      <span className="text-xs text-muted-foreground">
                        {preset.patient_address}, {preset.patient_district}
                      </span>
                    </div>
                    {preset.is_default && (
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 ml-auto" />
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {profiles.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {profiles.slice(0, 3).map((preset) => (
                <div key={preset.id} className="flex items-center gap-1">
                  <Badge 
                    variant={preset.id === selectedPresetId ? "default" : "secondary"}
                    className={`cursor-pointer transition-colors duration-200 px-3 py-1.5 text-sm font-medium border ${
                      preset.id === selectedPresetId 
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm' 
                        : 'hover:bg-primary/10 hover:text-primary border-border/50 hover:border-primary/30'
                    } ${isApplyingPreset ? 'opacity-50 pointer-events-none' : ''}`}
                    onClick={() => handleBadgeClick(preset)}
                  >
                    <User className="h-3 w-3 mr-1" />
                    {preset.preset_name || preset.patient_name}
                    {preset.is_default && <Star className="h-3 w-3 ml-1 fill-yellow-400 text-yellow-400" />}
                    {preset.id === selectedPresetId && <Check className="h-3 w-3 ml-1" />}
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-destructive hover:text-destructive hover:bg-destructive/10 transition-colors duration-200"
                    onClick={() => handleDeletePreset(preset.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
              {profiles.length > 3 && (
                <Badge variant="outline" className="text-xs text-muted-foreground">
                  +{profiles.length - 3} more in dropdown
                </Badge>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}