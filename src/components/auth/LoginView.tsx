import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AMBIENT_MEDIA } from '../../config/ambientMedia';
import { useAdmin } from '../../context/AdminContext';
import { AmbientCardBackdrop } from '../common/AmbientCardBackdrop';
import { ThemeToggle } from '../common/ThemeToggle';
import { Alert, AlertDescription } from '../ui/alert';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(4, 'Kata sandi minimal 4 karakter'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginView: React.FC = () => {
  const { login } = useAdmin();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitError(null);
    try {
      await login({
        email: values.email.trim(),
        password: values.password,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Email atau kata sandi tidak sesuai.');
    }
  };

  return (
    <div className="min-h-[100dvh] w-full overflow-y-auto flex items-center justify-center p-4 bg-background text-foreground relative">
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle />
      </div>

      <Card className="max-w-[400px] w-full rounded-lg overflow-hidden border border-border bg-card">
        {/* Header Kartu Berpadu Foto Bunga Minimalis + Aksen Gelap Plum-Violet */}
        <div className="relative overflow-hidden min-h-[124px] p-5 sm:p-6 border-b border-border bg-[#2b1532] flex flex-col justify-end">
          <AmbientCardBackdrop imageUrl={AMBIENT_MEDIA.loginHeader} />
          <h1 className="relative z-10 text-lg font-semibold tracking-tight text-white">
            Bloomcraft AI
          </h1>
          <p className="relative z-10 text-xs sm:text-[13px] text-white/85 mt-1">
            Masuk ke dashboard admin
          </p>
        </div>

        {/* Form Login */}
        <div className="p-5 sm:p-6 space-y-4">
          {submitError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <form
            onSubmit={(e) => void handleSubmit(onSubmit)(e)}
            className="space-y-4 w-full min-w-0"
          >
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="owner@bloomcraft.id"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">Kata sandi</Label>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Masuk</span>
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
};
