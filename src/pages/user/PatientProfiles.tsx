import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Edit,
  Trash2,
  User,
  Phone,
  MapPin,
  Star,
  StarOff,
} from 'lucide-react';
import { UserLayout } from '@/components/layout/UserLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/contexts/AuthContext';
import { usePatientPresets, useDeletePatientPreset } from '@/hooks/usePatientPresets';
import { guestStorage } from '@/hooks/useGuestOrders';
import { PatientPresetSelector } from '@/components/PatientPresetSelector';
import { nepalProvinces, getDistrictsByProvince, getWardsByDistrict } from '@/data/nepalAddress';
import { useToast } from '@/hooks/use-toast';

export default function PatientProfiles() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { data: presets = [], isLoading } = usePatientPresets();
  const deleteProfile = useDeletePatientPreset();
  const { toast } = useToast();
  
  const [profileFormOpen, setProfileFormOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<any>(null);
  const [deleteProfileId, setDeleteProfileId] = useState<string | null>(null);
  const [guestProfiles, setGuestProfiles] = useState<any[]>([]);

  // Get profiles based on user status
  const getProfiles = () => {
    if (user) {
      return presets;
    } else {
      return guestProfiles;
    }
  };

  const profiles = getProfiles();

  // Load guest profiles on mount
  useEffect(() => {
    if (!user) {
      setGuestProfiles(guestStorage.getProfiles());
    }
  }, [user]);

  if (loading) {
    return (
      <UserLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
      </UserLayout>
    );
  }

  const handleDeleteProfile = async () => {
    if (!deleteProfileId) return;
    try {
      if (user) {
        await deleteProfile.mutateAsync(deleteProfileId);
      } else {
        guestStorage.deleteProfile(deleteProfileId);
        setGuestProfiles(guestStorage.getProfiles());
      }
      toast({ title: 'Patient profile deleted successfully' });
    } catch {
      toast({ title: 'Failed to delete profile', variant: 'destructive' });
    }
    setDeleteProfileId(null);
  };

  const handleEditProfile = (profile: any) => {
    setEditingProfile(profile);
    setProfileFormOpen(true);
  };

  const handleAddProfile = () => {
    setEditingProfile(null);
    setProfileFormOpen(true);
  };

  const handleProfileFormClose = () => {
    setProfileFormOpen(false);
    setEditingProfile(null);
    // Refresh guest profiles if not authenticated
    if (!user) {
      setGuestProfiles(guestStorage.getProfiles());
    }
  };

  return (
    <UserLayout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Patient Profiles</h1>
            <p className="text-muted-foreground">
              {user ? 'Manage patient information for quick booking' : 'Manage patient profiles (stored locally on your device)'}
            </p>
          </div>
          
          <Button onClick={handleAddProfile}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Profile
          </Button>
        </div>

        {/* Guest Mode Info */}
        {!user && (
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                    Guest Mode - Local Storage
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-200">
                    Your patient profiles are stored locally on this device. They won't be synced across devices. 
                    Sign up for an account to save profiles in the cloud and access them anywhere.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Profiles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(user ? isLoading : false) ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-20 bg-muted rounded"></div>
                </CardContent>
              </Card>
            ))
          ) : profiles.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Patient Profiles</h3>
                <p className="text-muted-foreground mb-4">
                  Create patient profiles to speed up the booking process
                </p>
                <Button onClick={handleAddProfile}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Profile
                </Button>
              </CardContent>
            </Card>
          ) : (
            profiles.map((profile) => (
              <Card key={profile.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {profile.patient_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold flex items-center gap-2">
                          {profile.patient_name}
                          {profile.is_default && (
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          )}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {profile.patient_phone}
                        </p>
                      </div>
                    </div>
                    
                    {profile.is_default && (
                      <Badge variant="secondary" className="text-xs">
                        Default
                      </Badge>
                    )}
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    {profile.patient_address && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{profile.patient_address}</span>
                      </div>
                    )}
                    
                    {(profile.patient_ward || profile.patient_district || profile.patient_province) && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">
                          {[
                            profile.patient_ward ? `Ward ${profile.patient_ward}` : null,
                            profile.patient_district,
                            profile.patient_province
                          ].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditProfile(profile)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteProfileId(profile.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <User className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  About Patient Profiles
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-200">
                  Patient profiles help you quickly book tests for family members or yourself. 
                  Save patient information once and reuse it for future bookings. 
                  Mark a profile as default to auto-fill forms.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Form Dialog */}
      <PatientPresetSelector
        open={profileFormOpen}
        onOpenChange={handleProfileFormClose}
        onPresetSelect={() => {}}
        currentFormData={{}}
        editingPreset={editingProfile}
        provinces={nepalProvinces}
        getDistrictsByProvince={getDistrictsByProvince}
        getWardsByDistrict={getWardsByDistrict}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteProfileId} onOpenChange={() => setDeleteProfileId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Patient Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this patient profile. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProfile} className="bg-destructive">
              Delete Profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </UserLayout>
  );
}