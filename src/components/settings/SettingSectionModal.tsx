import React, { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2 } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAdmin } from '../../context/AdminContext';
import { AdminStoreSettings } from '../../types/admin.types';
import { sanitizeWhatsappNumber } from '../../utils/formatters';
import { ResponsiveFormContainer } from '../common/ResponsiveFormContainer';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { RupiahInput } from '../ui/rupiah-input';
import { Textarea } from '../ui/textarea';

export type SettingSectionType = 'profile' | 'pricing' | 'chatbot';

interface SettingSectionModalProps {
  openSection: SettingSectionType | null;
  settings: AdminStoreSettings;
  onClose: () => void;
}

const profileSchema = z.object({
  brandName: z.string().trim().min(1, 'Nama brand wajib diisi'),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, 'Gunakan format digit internasional tanpa tanda +, misal 6281234567890'),
  studioAddress: z.string().trim().min(1, 'Alamat studio wajib diisi'),
  operationalHours: z.string().trim().min(1, 'Jam operasional wajib diisi'),
});

const pricingSchema = z.object({
  baseArrangementFee: z
    .number({ error: 'Wajib berupa angka' })
    .min(0, 'Biaya tidak boleh negatif'),
  smallWrappingMultiplier: z
    .number({ error: 'Wajib berupa angka' })
    .min(0.1, 'Minimal 0.1')
    .max(5, 'Maksimal 5'),
  mediumWrappingMultiplier: z
    .number({ error: 'Wajib berupa angka' })
    .min(0.1, 'Minimal 0.1')
    .max(5, 'Maksimal 5'),
  largeWrappingMultiplier: z
    .number({ error: 'Wajib berupa angka' })
    .min(0.1, 'Minimal 0.1')
    .max(5, 'Maksimal 5'),
  priceRangeTolerancePercent: z
    .number({ error: 'Wajib berupa angka' })
    .min(0, 'Minimal 0%')
    .max(50, 'Maksimal 50%'),
});

const chatbotSchema = z.object({
  welcomeMessage: z.string().trim().min(1, 'Pesan pembuka chat wajib diisi'),
  defaultSuggestedFollowUps: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Pertanyaan pemantik tidak boleh kosong'),
      })
    )
    .min(1, 'Minimal tambahkan 1 pertanyaan pemantik'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type PricingFormValues = z.infer<typeof pricingSchema>;
type ChatbotFormValues = z.infer<typeof chatbotSchema>;

export const SettingSectionModal: React.FC<SettingSectionModalProps> = ({
  openSection,
  settings,
  onClose,
}) => {
  const { updateSettings } = useAdmin();

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: settings.storeProfile,
  });

  const pricingForm = useForm<PricingFormValues>({
    resolver: zodResolver(pricingSchema),
    defaultValues: {
      baseArrangementFee: settings.pricingRules.baseArrangementFee,
      smallWrappingMultiplier: settings.pricingRules.smallWrappingMultiplier,
      mediumWrappingMultiplier: settings.pricingRules.mediumWrappingMultiplier,
      largeWrappingMultiplier: settings.pricingRules.largeWrappingMultiplier,
      priceRangeTolerancePercent: settings.pricingRules.priceRangeTolerancePercent,
    },
  });

  const chatbotForm = useForm<ChatbotFormValues>({
    resolver: zodResolver(chatbotSchema),
    defaultValues: {
      welcomeMessage: settings.aiAssistantConfig.welcomeMessage,
      defaultSuggestedFollowUps: settings.aiAssistantConfig.defaultSuggestedFollowUps.map(
        (text) => ({ text })
      ),
    },
  });

  const followUpArray = useFieldArray({
    control: chatbotForm.control,
    name: 'defaultSuggestedFollowUps',
  });

  useEffect(() => {
    if (!openSection) return;

    if (openSection === 'profile') {
      profileForm.reset({
        brandName: settings.storeProfile.brandName,
        whatsappNumber: settings.storeProfile.whatsappNumber,
        studioAddress: settings.storeProfile.studioAddress,
        operationalHours: settings.storeProfile.operationalHours,
      });
    } else if (openSection === 'pricing') {
      pricingForm.reset({
        baseArrangementFee: settings.pricingRules.baseArrangementFee,
        smallWrappingMultiplier: settings.pricingRules.smallWrappingMultiplier,
        mediumWrappingMultiplier: settings.pricingRules.mediumWrappingMultiplier,
        largeWrappingMultiplier: settings.pricingRules.largeWrappingMultiplier,
        priceRangeTolerancePercent: settings.pricingRules.priceRangeTolerancePercent,
      });
    } else if (openSection === 'chatbot') {
      chatbotForm.reset({
        welcomeMessage: settings.aiAssistantConfig.welcomeMessage,
        defaultSuggestedFollowUps:
          settings.aiAssistantConfig.defaultSuggestedFollowUps.length > 0
            ? settings.aiAssistantConfig.defaultSuggestedFollowUps.map((text) => ({ text }))
            : [{ text: '' }],
      });
    }
  }, [openSection, settings, profileForm, pricingForm, chatbotForm]);

  const watchedWhatsapp = profileForm.watch('whatsappNumber');
  const sanitizedWaPreview = sanitizeWhatsappNumber(watchedWhatsapp || '');

  const getTitle = () => {
    switch (openSection) {
      case 'profile':
        return 'Profil & WhatsApp Toko';
      case 'pricing':
        return 'Aturan Harga AI';
      case 'chatbot':
        return 'Pesan Pembuka ChatBot';
      default:
        return 'Pengaturan';
    }
  };

  const handleSaveProfile = async (values: ProfileFormValues) => {
    try {
      await updateSettings({
        storeProfile: {
          brandName: values.brandName.trim(),
          whatsappNumber: values.whatsappNumber.trim(),
          studioAddress: values.studioAddress.trim(),
          operationalHours: values.operationalHours.trim(),
        },
        pricingRules: settings.pricingRules,
        aiAssistantConfig: settings.aiAssistantConfig,
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan profil toko.');
    }
  };

  const handleSavePricing = async (values: PricingFormValues) => {
    try {
      await updateSettings({
        storeProfile: settings.storeProfile,
        pricingRules: {
          ...settings.pricingRules,
          baseArrangementFee: values.baseArrangementFee,
          smallWrappingMultiplier: values.smallWrappingMultiplier,
          mediumWrappingMultiplier: values.mediumWrappingMultiplier,
          largeWrappingMultiplier: values.largeWrappingMultiplier,
          priceRangeTolerancePercent: values.priceRangeTolerancePercent,
        },
        aiAssistantConfig: settings.aiAssistantConfig,
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan aturan harga.');
    }
  };

  const handleSaveChatbot = async (values: ChatbotFormValues) => {
    try {
      await updateSettings({
        storeProfile: settings.storeProfile,
        pricingRules: settings.pricingRules,
        aiAssistantConfig: {
          welcomeMessage: values.welcomeMessage.trim(),
          defaultSuggestedFollowUps: values.defaultSuggestedFollowUps
            .map((item) => item.text.trim())
            .filter(Boolean),
        },
      });
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan pesan pembuka ChatBot.');
    }
  };

  const isSubmitting =
    openSection === 'profile'
      ? profileForm.formState.isSubmitting
      : openSection === 'pricing'
      ? pricingForm.formState.isSubmitting
      : chatbotForm.formState.isSubmitting;

  const activeFormId = openSection ? `setting-form-${openSection}` : undefined;

  return (
    <ResponsiveFormContainer
      open={Boolean(openSection)}
      title={getTitle()}
      onClose={onClose}
      formId={activeFormId}
      submitLabel="Simpan"
      isSubmitting={isSubmitting}
      maxWidthClass="sm:max-w-[540px]"
    >
      {openSection === 'profile' && (
        <form
          id="setting-form-profile"
          onSubmit={(e) => void profileForm.handleSubmit(handleSaveProfile)(e)}
          className="w-full min-w-0 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="setting-brand">Nama brand</Label>
            <Input
              id="setting-brand"
              placeholder="Bloomcraft AI"
              {...profileForm.register('brandName')}
            />
            {profileForm.formState.errors.brandName && (
              <p className="text-xs text-destructive">
                {profileForm.formState.errors.brandName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setting-wa">Nomor WhatsApp owner</Label>
            <Input
              id="setting-wa"
              inputMode="numeric"
              placeholder="6281234567890"
              className="tabular-nums"
              {...profileForm.register('whatsappNumber')}
            />
            {sanitizedWaPreview && (
              <p className="text-xs text-muted-foreground mt-1.5 break-all">
                Pratinjau tautan: https://wa.me/{sanitizedWaPreview}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              Nomor ini juga dipakai otomatis sebagai tombol fallback WhatsApp saat layanan AI sedang sibuk atau offline.
            </p>
            {profileForm.formState.errors.whatsappNumber && (
              <p className="text-xs text-destructive">
                {profileForm.formState.errors.whatsappNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setting-address">Alamat studio</Label>
            <Input
              id="setting-address"
              placeholder="Jl. Margonda Raya No. 88, Depok"
              {...profileForm.register('studioAddress')}
            />
            {profileForm.formState.errors.studioAddress && (
              <p className="text-xs text-destructive">
                {profileForm.formState.errors.studioAddress.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setting-hours">Jam operasional</Label>
            <Input
              id="setting-hours"
              placeholder="Setiap hari, 09.00 - 20.00 WIB"
              {...profileForm.register('operationalHours')}
            />
            {profileForm.formState.errors.operationalHours && (
              <p className="text-xs text-destructive">
                {profileForm.formState.errors.operationalHours.message}
              </p>
            )}
          </div>
        </form>
      )}

      {openSection === 'pricing' && (
        <form
          id="setting-form-pricing"
          onSubmit={(e) => void pricingForm.handleSubmit(handleSavePricing)(e)}
          className="w-full min-w-0 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="setting-base-fee">Biaya jasa merangkai dasar</Label>
            <Controller
              control={pricingForm.control}
              name="baseArrangementFee"
              render={({ field }) => (
                <RupiahInput
                  id="setting-base-fee"
                  value={field.value}
                  onChange={(val) => field.onChange(val ?? 0)}
                  placeholder="Rp20.000"
                />
              )}
            />
            {pricingForm.formState.errors.baseArrangementFee && (
              <p className="text-xs text-destructive">
                {pricingForm.formState.errors.baseArrangementFee.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Pengali ukuran wrapping</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full min-w-0">
              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="mult-small" className="text-xs text-muted-foreground font-normal">
                  Kecil
                </Label>
                <Input
                  id="mult-small"
                  type="number"
                  step="0.05"
                  min={0.1}
                  max={5}
                  className="tabular-nums"
                  {...pricingForm.register('smallWrappingMultiplier', { valueAsNumber: true })}
                />
                {pricingForm.formState.errors.smallWrappingMultiplier && (
                  <p className="text-xs text-destructive">
                    {pricingForm.formState.errors.smallWrappingMultiplier.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="mult-medium" className="text-xs text-muted-foreground font-normal">
                  Sedang
                </Label>
                <Input
                  id="mult-medium"
                  type="number"
                  step="0.05"
                  min={0.1}
                  max={5}
                  className="tabular-nums"
                  {...pricingForm.register('mediumWrappingMultiplier', { valueAsNumber: true })}
                />
                {pricingForm.formState.errors.mediumWrappingMultiplier && (
                  <p className="text-xs text-destructive">
                    {pricingForm.formState.errors.mediumWrappingMultiplier.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 min-w-0">
                <Label htmlFor="mult-large" className="text-xs text-muted-foreground font-normal">
                  Besar
                </Label>
                <Input
                  id="mult-large"
                  type="number"
                  step="0.05"
                  min={0.1}
                  max={5}
                  className="tabular-nums"
                  {...pricingForm.register('largeWrappingMultiplier', { valueAsNumber: true })}
                />
                {pricingForm.formState.errors.largeWrappingMultiplier && (
                  <p className="text-xs text-destructive">
                    {pricingForm.formState.errors.largeWrappingMultiplier.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="setting-tolerance">Toleransi kisaran harga</Label>
            <div className="flex items-center w-full min-w-0">
              <Input
                id="setting-tolerance"
                type="number"
                min={0}
                max={50}
                className="rounded-r-none tabular-nums"
                {...pricingForm.register('priceRangeTolerancePercent', { valueAsNumber: true })}
              />
              <span className="h-10 px-3 inline-flex items-center rounded-r-md border border-l-0 border-border bg-muted/50 text-xs sm:text-sm text-muted-foreground shrink-0">
                %
              </span>
            </div>
            {pricingForm.formState.errors.priceRangeTolerancePercent && (
              <p className="text-xs text-destructive">
                {pricingForm.formState.errors.priceRangeTolerancePercent.message}
              </p>
            )}
          </div>
        </form>
      )}

      {openSection === 'chatbot' && (
        <form
          id="setting-form-chatbot"
          onSubmit={(e) => void chatbotForm.handleSubmit(handleSaveChatbot)(e)}
          className="w-full min-w-0 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="setting-welcome">Pesan pembuka chat</Label>
            <Textarea
              id="setting-welcome"
              rows={3}
              placeholder="Halo! Ada acara spesial apa hari ini? Saya siap membantu memilihkan buket terbaik."
              {...chatbotForm.register('welcomeMessage')}
            />
            {chatbotForm.formState.errors.welcomeMessage && (
              <p className="text-xs text-destructive">
                {chatbotForm.formState.errors.welcomeMessage.message}
              </p>
            )}
          </div>

          <div className="space-y-2.5 w-full max-w-full min-w-0 overflow-hidden">
            <Label>Pertanyaan pemantik awal</Label>

            <div className="w-full min-w-0">
              {followUpArray.fields.map((fieldItem, index) => (
                <div key={fieldItem.id} className="mb-2.5 w-full min-w-0">
                  <div className="flex items-center gap-2 w-full min-w-0 max-w-full">
                    <div className="flex-1 min-w-0">
                      <Input
                        className="w-full"
                        placeholder="Contoh: Rekomendasi buket wisuda di bawah Rp200.000"
                        {...chatbotForm.register(`defaultSuggestedFollowUps.${index}.text`)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      disabled={followUpArray.fields.length <= 1}
                      aria-label="Hapus pertanyaan pemantik"
                      onClick={() => followUpArray.remove(index)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  {chatbotForm.formState.errors.defaultSuggestedFollowUps?.[index]?.text && (
                    <p className="text-xs text-destructive mt-1">
                      {
                        chatbotForm.formState.errors.defaultSuggestedFollowUps[index]?.text
                          ?.message
                      }
                    </p>
                  )}
                </div>
              ))}
            </div>

            {typeof chatbotForm.formState.errors.defaultSuggestedFollowUps?.message ===
              'string' && (
              <p className="text-xs text-destructive">
                {chatbotForm.formState.errors.defaultSuggestedFollowUps.message}
              </p>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => followUpArray.append({ text: '' })}
              className="w-full border-dashed"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah pertanyaan pemantik</span>
            </Button>
          </div>
        </form>
      )}
    </ResponsiveFormContainer>
  );
};
