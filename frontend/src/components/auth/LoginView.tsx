import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Scale } from 'lucide-react';

export default function LoginView() {
  const { login, loginStatus, loginError } = useInternetIdentity();

  const isLoggingIn = loginStatus === 'logging-in';

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background">
      <div
        className="absolute inset-0 opacity-[0.03] bg-repeat"
        style={{
          backgroundImage: 'url(/assets/generated/legal-pattern.dim_1920x1080.png)',
          backgroundSize: '600px',
        }}
      />
      
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="bg-card border border-border rounded-lg shadow-lg p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 mb-4 flex items-center justify-center">
              <img
                src="/assets/generated/law-logo.dim_512x512.png"
                alt="Court Records Manager"
                className="w-full h-full object-contain"
              />
            </div>
            <h1 className="text-2xl font-semibold text-foreground mb-2">Court Records Manager</h1>
            <p className="text-muted-foreground text-center text-sm">
              Manage your court cases and hearings efficiently
            </p>
          </div>

          {loginError && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{loginError.message}</AlertDescription>
            </Alert>
          )}

          <Button
            onClick={login}
            disabled={isLoggingIn}
            className="w-full h-11"
            size="lg"
          >
            {isLoggingIn ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-foreground mr-2"></div>
                Signing in...
              </>
            ) : (
              'Sign in with Internet Identity'
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center mt-6">
            Secure authentication powered by Internet Computer
          </p>
        </div>
      </div>
    </div>
  );
}
