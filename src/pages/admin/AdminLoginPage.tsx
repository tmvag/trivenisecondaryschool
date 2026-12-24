import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { signInWithGoogle, signOutUser } from '../../lib/firebase';
import { BrandEmblem } from '../../components/BrandEmblem';

export function AdminLoginPage() {
  const { authReady, user, isStaff, effectiveRole, settings, notify } = useApp();
  const [signingIn, setSigningIn] = useState(false);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAF8] text-sm text-slate-600">
        Checking authentication...
      </div>
    );
  }

  if (user && isStaff) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await signInWithGoogle();
      notify('Signed in successfully.', 'success');
    } catch (err) {
      console.error(err);
      notify('Sign-in was cancelled or failed. Please try again.', 'error');
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5F1] flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
          <BrandEmblem src={settings.logoUrl} alt={settings.nameEn} size="lg" className="mx-auto" />
          <div>
            <p className="font-nepali text-sm font-semibold text-[#14532D]">{settings.nameNe}</p>
            <h1 className="font-display text-2xl font-semibold text-slate-900">
              {settings.nameEn}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              School Management Information System · Admin Portal
            </p>
          </div>
        </div>

        {user && !isStaff ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3 text-sm text-amber-900">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Access Restricted</p>
                <p className="text-xs mt-1 leading-relaxed">
                  Signed in as <strong>{user.email}</strong> (role: <code className="font-mono">{effectiveRole}</code>).
                  This account does not have administrative staff permissions. Contact the Super Administrator to assign a staff role.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to="/portal/student" className="flex-1 text-center py-2 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100">
                Open Student Portal
              </Link>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="flex-1 py-2 rounded-lg bg-amber-800 text-xs font-semibold text-white hover:bg-amber-900 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-[#F8FAF8] border border-slate-200 rounded-lg p-3.5 text-xs text-slate-600 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
              <p>
                Protected by Firebase Authentication and Firestore Security Rules. Sign in with your authorized Google account.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogin}
              disabled={signingIn}
              className="w-full py-3 px-4 bg-[#14532D] text-white text-sm font-semibold rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#14532D]">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
