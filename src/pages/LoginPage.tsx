import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { HouseLineIcon, SparkleIcon } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { useI18n } from '@/context/I18nContext';
import { ApiClientError } from '@/lib/api';

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillDemo = () => {
    setEmail('demo@shwehome.mm');
    setPassword('Password123!');
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(t('auth.welcomeBack', { name: user.name }));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to sign in';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <Card className="rounded-3xl border-border/80 shadow-sm">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <HouseLineIcon weight="fill" className="size-6" />
          </div>
          <CardTitle className="text-xl">{t('auth.loginTitle')}</CardTitle>
          <CardDescription>{t('auth.loginSubtitle')}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {error && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="login-email">{t('auth.email')}</Label>
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.mm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="login-password">{t('auth.password')}</Label>
              <Input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth.passwordPlaceholder')}
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? t('auth.signingIn') : t('nav.signIn')}
            </Button>
          </form>

          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-0.5 text-xs">
                <p className="flex items-center gap-1 font-semibold text-foreground">
                  <SparkleIcon weight="fill" className="size-3.5 text-primary" />
                  {t('auth.demoReady')}
                </p>
                <p className="text-muted-foreground">demo@shwehome.mm / Password123!</p>
              </div>
              <Button type="button" variant="outline" size="xs" onClick={fillDemo}>
                {t('auth.fillDemo')}
              </Button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="font-semibold text-primary hover:underline">
              {t('auth.createOneFree')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
