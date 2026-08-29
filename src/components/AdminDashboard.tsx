import React, { useState, useEffect } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import { NavPage, Project, HeroSlide, ServiceItem, IndustryItem } from '../types';
import { CloudflareImageUploader } from './CloudflareImageUploader';
import { TopBuildLogo } from './TopBuildLogo';
import { 
  Building2, 
  Image as ImageIcon, 
  Layers, 
  Briefcase, 
  FileText, 
  Cloud, 
  Globe, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Check, 
  X, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Instagram, 
  Facebook, 
  ShieldCheck, 
  HardHat, 
  Eye, 
  Copy, 
  Github, 
  Flame, 
  ArrowRight,
  Sparkles,
  Lock,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Home,
  User,
  Share2,
  KeyRound,
  ArrowLeft,
  Send
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: NavPage) => void;
}

type AdminTab = 'home' | 'hero' | 'projects' | 'services' | 'industries' | 'about' | 'branding' | 'email_templates' | 'storage_deploy';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const {
    content,
    updateCompany,
    updateHeroSlides,
    updateProjects,
    addProject,
    updateProject,
    deleteProject,
    updateServices,
    updateService,
    updateIndustries,
    updateIndustry,
    updateHomeCopy,
    updateAboutCopy,
    updateStorageSettings,
    updateEmailTemplates,
    resetToDefaults,
    exportJSON,
    importJSON,
    saveToFirestore,
    currentUser,
    isAdminLoggedIn,
    authLoading,
    cloudSyncStatus,
    loginWithEmail,
    changeAdminPassword,
    requestPasswordResetCode,
    verifyAndResetPassword,
    logoutAdmin
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<AdminTab>('home');
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [currentAdminPassword, setCurrentAdminPassword] = useState<string>('');
  const [newAdminPassword, setNewAdminPassword] = useState<string>('');
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
  const [passwordChangeError, setPasswordChangeError] = useState<string>('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState<string>('');

  // Email Template Test & Preview State
  const [testEmailTarget, setTestEmailTarget] = useState<string>('info@topbuildgroup.ca');
  const [isSendingTestEmail, setIsSendingTestEmail] = useState<boolean>(false);
  const [testEmailFeedback, setTestEmailFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [emailPreviewTab, setEmailPreviewTab] = useState<'customer' | 'admin'>('customer');

  // Project Editor State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState<boolean>(false);
  const [newGalleryPhotoUrl, setNewGalleryPhotoUrl] = useState<string>('');

  // Cloudflare R2 Connection State
  const [r2ConfigStatus, setR2ConfigStatus] = useState<{
    configured: boolean;
    bucket: string;
    publicDomain: string;
  } | null>(null);

  // Resend Email Connection State
  const [emailConfigStatus, setEmailConfigStatus] = useState<{
    configured: boolean;
    fromEmail: string;
    recipientEmail: string;
    hasApiKey: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    fetch('/api/r2/status')
      .then((res) => res.json())
      .then((data) => setR2ConfigStatus(data))
      .catch((err) => console.warn('R2 status fetch error:', err));

    fetch('/api/email/status')
      .then((res) => res.json())
      .then((data) => setEmailConfigStatus(data))
      .catch((err) => console.warn('Email status fetch error:', err));
  }, []);

  // Admin Authentication Form State
  const [emailInput, setEmailInput] = useState<string>('info@topbuildgroup.ca');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [isAuthenticating, setIsAuthenticating] = useState<boolean>(false);

  // Forgot Password / Recovery State
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState<boolean>(false);
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [resetEmail, setResetEmail] = useState<string>('info@topbuildgroup.ca');
  const [resetCode, setResetCode] = useState<string>('');
  const [receivedCodeNotice, setReceivedCodeNotice] = useState<string>('');
  const [resetNewPassword, setResetNewPassword] = useState<string>('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState<string>('');
  const [isRequestingCode, setIsRequestingCode] = useState<boolean>(false);
  const [isSubmittingReset, setIsSubmittingReset] = useState<boolean>(false);
  const [resetError, setResetError] = useState<string>('');
  const [resetSuccess, setResetSuccess] = useState<string>('');

  const triggerSaveNotification = (msg = 'Changes saved to live site!') => {
    setSaveStatus(msg);
    setTimeout(() => setSaveStatus(''), 3500);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!emailInput.trim() || !passwordInput.trim()) {
      setAuthError('이메일과 비밀번호를 모두 입력해 주세요.');
      return;
    }

    setIsAuthenticating(true);
    const res = await loginWithEmail(emailInput, passwordInput);
    setIsAuthenticating(false);
    if (!res.success) {
      setAuthError(res.error || '로그인에 실패했습니다. 비밀번호를 확인해주세요.');
    }
  };

  // Step 1: Request Verification Code for info@topbuildgroup.ca
  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');
    setReceivedCodeNotice('');

    if (!resetEmail.trim()) {
      setResetError('관리자 이메일을 입력해주세요.');
      return;
    }

    setIsRequestingCode(true);
    const res = await requestPasswordResetCode(resetEmail);
    setIsRequestingCode(false);

    if (!res.success) {
      setResetError(res.error || '인증 코드 발송에 실패했습니다.');
    } else {
      setResetStep(2);
      setResetSuccess(res.message || '인증 코드가 정상적으로 발급되었습니다.');
      if (res.verificationCode) {
        setReceivedCodeNotice(res.verificationCode);
        setResetCode(res.verificationCode); // Auto-fill for seamless recovery
      }
    }
  };

  // Step 2: Verify Code and Set New Password
  const handleVerifyAndResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError('');
    setResetSuccess('');

    if (!resetCode.trim()) {
      setResetError('6자리 인증 코드를 입력해주세요.');
      return;
    }

    if (!resetNewPassword.trim() || resetNewPassword.length < 6) {
      setResetError('새 비밀번호는 최소 6자 이상 입력해야 합니다.');
      return;
    }

    if (resetNewPassword !== resetConfirmPassword) {
      setResetError('새 비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    setIsSubmittingReset(true);
    const res = await verifyAndResetPassword(resetEmail, resetCode, resetNewPassword);
    setIsSubmittingReset(false);

    if (!res.success) {
      setResetError(res.error || '비밀번호 재설정에 실패했습니다.');
    } else {
      setResetSuccess(res.message || '비밀번호가 재설정되었습니다. 자동으로 로그인됩니다.');
      setTimeout(() => {
        setIsForgotPasswordMode(false);
        setResetStep(1);
        setResetCode('');
        setResetNewPassword('');
        setResetConfirmPassword('');
      }, 1200);
    }
  };

  const handleManualCloudSave = async () => {
    setSaveStatus('Saving to Firebase Firestore...');
    const ok = await saveToFirestore();
    if (ok) {
      triggerSaveNotification('Synced to Firebase Firestore Cloud!');
    } else {
      triggerSaveNotification('Save failed. Check Firebase network permissions.');
    }
  };

  const handleDownloadJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(exportJSON());
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `topbuild-siteData-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    triggerSaveNotification('siteData.json exported successfully!');
  };

  const handleSendTestEmail = async () => {
    if (!testEmailTarget.trim()) {
      setTestEmailFeedback({ success: false, message: '테스트 메일을 받을 이메일 주소를 입력해주세요.' });
      return;
    }

    setIsSendingTestEmail(true);
    setTestEmailFeedback(null);

    try {
      const res = await fetch('/api/email/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetEmail: testEmailTarget.trim(),
          customTemplates: content.emailTemplates
        })
      });
      const data = await res.json();
      setTestEmailFeedback({
        success: data.success,
        message: data.message || (data.success ? '테스트 이메일이 발송되었습니다!' : '발송에 실패했습니다.')
      });
    } catch (err: any) {
      setTestEmailFeedback({
        success: false,
        message: err.message || '서버 통신 중 오류가 발생했습니다.'
      });
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  const handleImportSubmit = () => {
    if (!importJsonText.trim()) return;
    const success = importJSON(importJsonText);
    if (success) {
      setShowImportModal(false);
      setImportJsonText('');
      triggerSaveNotification('Site configuration restored successfully!');
    } else {
      alert('Failed to parse JSON. Please verify the JSON structure.');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-neutral-400">
          <div className="w-5 h-5 border-2 border-[#F26B21] border-t-transparent rounded-full animate-spin" />
          <span>Verifying Firebase Security Session...</span>
        </div>
      </div>
    );
  }

  if (!isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-[#111111] text-white pt-24 pb-16 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-sm p-8 shadow-2xl space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-neutral-800 border border-neutral-700 text-[#F26B21] rounded-sm flex items-center justify-center mx-auto shadow-sm">
              {isForgotPasswordMode ? <KeyRound className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {isForgotPasswordMode ? '비밀번호 재설정 (인증 복구)' : 'TOPBUILD 관리자 로그인'}
            </h1>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {isForgotPasswordMode 
                ? '등록된 공식 관리자 이메일(info@topbuildgroup.ca)로 6자리 보안 인증 코드를 발급받아 새 비밀번호를 설정합니다.'
                : '보안 관리자 계정 인증 후 대시보드에 접근할 수 있습니다.'}
            </p>
          </div>

          {/* Error & Success Messages */}
          {!isForgotPasswordMode && authError && (
            <div className="p-3 bg-red-950/80 border border-red-800/80 rounded-sm text-xs text-red-200 flex items-start gap-2">
              <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {isForgotPasswordMode && resetError && (
            <div className="p-3 bg-red-950/80 border border-red-800/80 rounded-sm text-xs text-red-200 flex items-start gap-2">
              <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{resetError}</span>
            </div>
          )}

          {isForgotPasswordMode && resetSuccess && (
            <div className="p-3 bg-green-950/80 border border-green-800/80 rounded-sm text-xs text-green-200 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <span>{resetSuccess}</span>
            </div>
          )}

          {/* VIEW 1: Regular Login Form */}
          {!isForgotPasswordMode ? (
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase text-neutral-400 block mb-1.5">
                  관리자 이메일 (Admin Email)
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="info@topbuildgroup.ca"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-sm px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26B21]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase text-neutral-400 block">
                    관리자 비밀번호 (Admin Password)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotPasswordMode(true);
                      setResetStep(1);
                      setResetError('');
                      setResetSuccess('');
                    }}
                    className="text-xs text-[#F26B21] hover:text-[#f88f54] underline transition-colors cursor-pointer"
                  >
                    비밀번호를 잊으셨나요?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-sm px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26B21]"
                />
              </div>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full bg-[#F26B21] hover:bg-[#d95a18] disabled:opacity-50 text-white text-sm font-bold py-3 rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isAuthenticating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>로그인 확인 중...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>관리자 대시보드 로그인</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="w-full text-xs text-neutral-400 hover:text-white py-2 transition-colors cursor-pointer text-center block"
              >
                ← 메인 웹사이트로 돌아가기
              </button>
            </form>
          ) : (
            /* VIEW 2: Forgot Password Reset Flow */
            <div className="space-y-5">
              {/* Step indicator */}
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3 text-xs">
                <span className={`font-bold ${resetStep === 1 ? 'text-[#F26B21]' : 'text-neutral-400'}`}>
                  1단계: 이메일 인증 요청
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-neutral-600" />
                <span className={`font-bold ${resetStep === 2 ? 'text-[#F26B21]' : 'text-neutral-400'}`}>
                  2단계: 코드 확인 및 새 비밀번호
                </span>
              </div>

              {resetStep === 1 ? (
                /* Step 1 Form */
                <form onSubmit={handleRequestResetCode} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold uppercase text-neutral-400 block mb-1.5">
                      관리자 등록 이메일
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="info@topbuildgroup.ca"
                        className="w-full bg-neutral-950 border border-neutral-700 rounded-sm pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26B21]"
                      />
                      <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-3" />
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1.5">
                      안전을 위해 등록된 공식 계정(<strong className="text-neutral-300">info@topbuildgroup.ca</strong>)으로만 인증 코드가 발송됩니다.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isRequestingCode}
                    className="w-full bg-[#F26B21] hover:bg-[#d95a18] disabled:opacity-50 text-white text-sm font-bold py-3 rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isRequestingCode ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>인증 코드 생성 중...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>6자리 인증 코드 발급 요청</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Step 2 Form */
                <form onSubmit={handleVerifyAndResetPassword} className="space-y-4">
                  {receivedCodeNotice && (
                    <div className="p-3 bg-orange-950/60 border border-orange-700/60 rounded-sm space-y-1">
                      <div className="text-xs text-orange-200 font-bold flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-[#F26B21]" />
                        <span>인증 코드가 안전하게 발급되었습니다:</span>
                      </div>
                      <div className="text-xl font-mono font-black tracking-widest text-[#F26B21] bg-black/40 px-3 py-1.5 rounded text-center">
                        {receivedCodeNotice}
                      </div>
                      <p className="text-[10px] text-orange-300/80 text-center">
                        보안을 위해 15분간 유효합니다.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold uppercase text-neutral-400 block mb-1.5">
                      6자리 인증 코드 (Verification Code)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="예: 849201"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-sm px-4 py-2.5 text-base font-mono tracking-widest text-center text-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase text-neutral-400 block mb-1.5">
                      새로운 관리자 비밀번호 (New Password)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="최소 6자 이상 입력"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-sm px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold uppercase text-neutral-400 block mb-1.5">
                      새 비밀번호 확인 (Confirm Password)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      placeholder="새 비밀번호 다시 입력"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-sm px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReset}
                    className="w-full bg-[#F26B21] hover:bg-[#d95a18] disabled:opacity-50 text-white text-sm font-bold py-3 rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSubmittingReset ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>비밀번호 재설정 중...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="w-4 h-4" />
                        <span>비밀번호 재설정 및 로그인</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setResetStep(1);
                      setResetError('');
                    }}
                    className="w-full text-xs text-neutral-400 hover:text-white py-1 transition-colors cursor-pointer text-center block"
                  >
                    ← 인증 코드 다시 받기
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsForgotPasswordMode(false);
                  setResetStep(1);
                  setResetError('');
                  setResetSuccess('');
                }}
                className="w-full border-t border-neutral-800 pt-3 text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>일반 로그인 화면으로 돌아가기</span>
              </button>
            </div>
          )}

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 text-[#111111] pb-20">
      {/* Top Admin Control Bar */}
      <div className="bg-[#111111] text-white border-b border-neutral-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-[#F26B21] text-white rounded-sm flex items-center justify-center font-bold text-xs">
              CMS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-white leading-none">
                  TOPBUILD Site Administration
                </h1>
                <span className="bg-emerald-950 text-emerald-300 border border-emerald-800/80 text-[10px] font-bold px-2 py-0.5 rounded-sm flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Firebase Protected
                </span>
              </div>
              <span className="text-[10px] text-neutral-400 block mt-0.5">
                Logged in as: <strong className="text-neutral-200">{currentUser?.email}</strong> • Sync: {cloudSyncStatus === 'synced' ? 'Active & Up-to-date' : cloudSyncStatus}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveStatus && (
              <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-2.5 py-1 rounded-sm flex items-center gap-1.5 animate-pulse">
                <Check className="w-3.5 h-3.5" />
                {saveStatus}
              </span>
            )}

            <button
              onClick={handleManualCloudSave}
              className="text-xs font-semibold bg-[#F26B21] hover:bg-[#d95a18] text-white px-3 py-1.5 rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Save all changes directly to Firebase Firestore"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save to Firebase</span>
            </button>

            <button
              onClick={() => onNavigate('home')}
              className="text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1.5 rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#F26B21]" />
              <span>Preview Live Site</span>
            </button>

            <button
              onClick={handleDownloadJSON}
              className="text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1.5 rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Download siteData.json to commit to GitHub"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export JSON</span>
            </button>

            <button
              onClick={() => setShowImportModal(true)}
              className="text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1.5 rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>Import</span>
            </button>

            <button
              onClick={() => {
                if (confirm('Are you sure you want to reset all content to factory defaults?')) {
                  resetToDefaults();
                  triggerSaveNotification('Reset to defaults');
                }
              }}
              className="text-xs font-semibold bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-300 px-2.5 py-1.5 rounded-sm transition-colors cursor-pointer"
              title="Reset all content to original defaults"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={logoutAdmin}
              className="text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white px-2.5 py-1.5 rounded-sm transition-colors cursor-pointer ml-1 flex items-center gap-1"
              title="Log out from Firebase Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Navigation Tabs (3 cols) */}
          <aside className="lg:col-span-3 bg-white border border-neutral-200 rounded-sm p-3 shadow-xs space-y-1 sticky top-24">
            <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-100 mb-1">
              CMS Sections
            </div>

            {/* 1. HOME (홈 & 로고/SNS) */}
            <button
              onClick={() => setActiveTab('home')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Home className="w-4 h-4 text-[#F26B21]" />
              <span>Home (홈 & 로고/SNS 관리)</span>
            </button>

            {/* 2. HERO */}
            <button
              onClick={() => setActiveTab('hero')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'hero'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <ImageIcon className="w-4 h-4 text-[#F26B21]" />
              <span>Hero Slideshow ({content.heroSlides.length})</span>
            </button>

            {/* 3. ABOUT US */}
            <button
              onClick={() => setActiveTab('about')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'about'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <FileText className="w-4 h-4 text-[#F26B21]" />
              <span>About Us (어바웃 소개 & 대표 메시지)</span>
            </button>

            {/* 4. PROJECTS */}
            <button
              onClick={() => setActiveTab('projects')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'projects'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Briefcase className="w-4 h-4 text-[#F26B21]" />
              <span>Projects Portfolio ({content.projects.length})</span>
            </button>

            {/* 5. SERVICES */}
            <button
              onClick={() => setActiveTab('services')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'services'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <HardHat className="w-4 h-4 text-[#F26B21]" />
              <span>Commercial Services ({content.services.length})</span>
            </button>

            {/* 6. INDUSTRIES */}
            <button
              onClick={() => setActiveTab('industries')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'industries'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Layers className="w-4 h-4 text-[#F26B21]" />
              <span>Industries / Sectors ({content.industries.length})</span>
            </button>

            {/* 7. BRANDING & CONTACTS */}
            <button
              onClick={() => setActiveTab('branding')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'branding'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#F26B21]" />
              <span>Branding & Contacts (브랜딩 & 연락처)</span>
            </button>

            {/* 8. EMAIL & AUTO-REPLY TEMPLATES */}
            <button
              onClick={() => setActiveTab('email_templates')}
              className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                activeTab === 'email_templates'
                  ? 'bg-[#111111] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              <Mail className="w-4 h-4 text-[#F26B21]" />
              <span>Email & Auto-Replies (이메일 템플릿 설정)</span>
            </button>

            <div className="pt-2 border-t border-neutral-100 mt-2">
              <button
                onClick={() => setActiveTab('storage_deploy')}
                className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer ${
                  activeTab === 'storage_deploy'
                    ? 'bg-[#F26B21] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Cloud className="w-4 h-4" />
                <span>Cloudflare & Deploy Guide</span>
              </button>
            </div>
          </aside>

          {/* Right Main Editor Panels (9 cols) */}
          <main className="lg:col-span-9 space-y-6">

            {/* TAB 1: HOME PAGE & CORE BRAND SETTINGS */}
            {activeTab === 'home' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <Home className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">Home Page & Core Brand Settings</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    상단(Header) 및 하단(Footer) 로고 개별 관리, 인스타그램 & 페이스북 링크, 메인페이지 타이틀 및 섹션 소개 문구를 실시간 편집합니다.
                  </p>
                </div>

                {/* 1. SEPARATE LOGO MANAGEMENT (HEADER & FOOTER) */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#F26B21]" />
                      <span>로고 개별 관리 (Header & Footer Separate Logo Controls)</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* A. Top Header Logo */}
                    <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#F26B21]"></span>
                          <span>1. 상단 헤더 로고 (Top Header Logo)</span>
                        </span>
                        <span className="text-[10px] text-neutral-500 font-medium">상단 네비게이션용</span>
                      </div>

                      {/* Header Logo Type Selection */}
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="headerLogoType"
                            checked={(content.company.logoType || 'default') === 'default'}
                            onChange={() => {
                              updateCompany({ logoType: 'default' });
                              triggerSaveNotification('상단 로고: 기본 기하학 심볼로 설정됨');
                            }}
                          />
                          <span>기본 기하학 심볼 마크 (TOPBUILD Original Mark)</span>
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="headerLogoType"
                            checked={content.company.logoType === 'custom_image'}
                            onChange={() => {
                              updateCompany({ logoType: 'custom_image' });
                              triggerSaveNotification('상단 로고: 커스텀 이미지(다크/라이트 개별)로 설정됨');
                            }}
                          />
                          <span>커스텀 이미지 로고 (다크/라이트 배경별 개별 등록)</span>
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="headerLogoType"
                            checked={content.company.logoType === 'text_only'}
                            onChange={() => {
                              updateCompany({ logoType: 'text_only' });
                              triggerSaveNotification('상단 로고: 텍스트 전용으로 설정됨');
                            }}
                          />
                          <span>텍스트 전용 타이포그래피 (Text Only)</span>
                        </label>
                      </div>

                      {content.company.logoType === 'custom_image' && (
                        <div className="space-y-4 pt-3 border-t border-neutral-200">
                          {/* 1. Dark Background Logo Uploader */}
                          <div className="p-3 bg-neutral-900 rounded-sm space-y-2">
                            <div className="flex items-center justify-between text-white">
                              <span className="text-[11px] font-bold flex items-center gap-1.5 text-orange-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
                                다크 배경용 로고 (Dark Background / Transparent Hero Header)
                              </span>
                              <span className="text-[10px] text-neutral-400">히어로 투명 헤더용 (화이트/밝은 로고)</span>
                            </div>
                            <CloudflareImageUploader
                              label="다크 배경 / 투명 헤더용 로고 이미지"
                              recommendedSize="권장 300x80 (투명 PNG/SVG/WebP, 자동 압축 최적화)"
                              imageType="logo"
                              value={content.company.customLogoDarkBgUrl || content.company.customLogoUrl || ''}
                              onChange={(url) => {
                                updateCompany({ 
                                  customLogoDarkBgUrl: url,
                                  customLogoUrl: url // fallback
                                });
                                triggerSaveNotification('다크 배경용 헤더 로고가 업데이트되었습니다.');
                              }}
                            />
                          </div>

                          {/* 2. Light Background Logo Uploader */}
                          <div className="p-3 bg-white border border-neutral-300 rounded-sm space-y-2">
                            <div className="flex items-center justify-between text-neutral-900">
                              <span className="text-[11px] font-bold flex items-center gap-1.5 text-neutral-900">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]"></span>
                                라이트 배경용 로고 (Light Background / Scrolled White Header)
                              </span>
                              <span className="text-[10px] text-neutral-500">스크롤 시 흰색 헤더용 (블랙/어두운 로고)</span>
                            </div>
                            <CloudflareImageUploader
                              label="라이트 배경 / 흰색 헤더용 로고 이미지"
                              recommendedSize="권장 300x80 (투명 PNG/SVG/WebP, 자동 압축 최적화)"
                              imageType="logo"
                              value={content.company.customLogoLightBgUrl || content.company.customLogoUrl || ''}
                              onChange={(url) => {
                                updateCompany({ 
                                  customLogoLightBgUrl: url,
                                  // if dark bg is not set yet, set general fallback
                                  ...(!content.company.customLogoDarkBgUrl ? { customLogoUrl: url } : {})
                                });
                                triggerSaveNotification('라이트 배경용 헤더 로고가 업데이트되었습니다.');
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Header Live Preview */}
                      <div className="pt-2 border-t border-neutral-200 space-y-2">
                        <span className="text-[11px] font-bold text-neutral-600 block">헤더 실시간 렌더링 미리보기:</span>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-3 bg-[#111111] rounded-sm flex flex-col justify-between min-h-[60px]">
                            <span className="text-[9px] text-neutral-400 font-mono block mb-1">다크 배경 (Hero 투명 헤더)</span>
                            <TopBuildLogo variant="light" position="header" />
                          </div>
                          <div className="p-3 bg-white border border-neutral-300 rounded-sm flex flex-col justify-between min-h-[60px]">
                            <span className="text-[9px] text-neutral-500 font-mono block mb-1">라이트 배경 (스크롤 흰색 헤더)</span>
                            <TopBuildLogo variant="dark" position="header" />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* B. Bottom Footer Logo */}
                    <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-neutral-900"></span>
                          <span>2. 하단 푸터 로고 (Bottom Footer Logo - 별도 관리)</span>
                        </span>
                        <span className="text-[10px] text-neutral-500 font-medium">하단 푸터 전용</span>
                      </div>

                      {/* Footer Logo Type Selection */}
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="footerLogoType"
                            checked={(content.company.footerLogoType || content.company.logoType || 'default') === 'default'}
                            onChange={() => {
                              updateCompany({ footerLogoType: 'default' });
                              triggerSaveNotification('하단 푸터 로고: 기본 기하학 심볼로 설정됨');
                            }}
                          />
                          <span>기본 기하학 심볼 마크 (TOPBUILD Original Mark)</span>
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="footerLogoType"
                            checked={(content.company.footerLogoType || content.company.logoType) === 'custom_image'}
                            onChange={() => {
                              updateCompany({ footerLogoType: 'custom_image' });
                              triggerSaveNotification('하단 푸터 로고: 커스텀 이미지로 설정됨');
                            }}
                          />
                          <span>커스텀 이미지 로고 (하단 푸터 전용 사진/파일)</span>
                        </label>

                        <label className="flex items-center gap-2 text-xs font-medium text-neutral-800 cursor-pointer">
                          <input
                            type="radio"
                            name="footerLogoType"
                            checked={(content.company.footerLogoType || content.company.logoType) === 'text_only'}
                            onChange={() => {
                              updateCompany({ footerLogoType: 'text_only' });
                              triggerSaveNotification('하단 푸터 로고: 텍스트 전용으로 설정됨');
                            }}
                          />
                          <span>텍스트 전용 타이포그래피 (Text Only)</span>
                        </label>
                      </div>

                      {(content.company.footerLogoType === 'custom_image' || (!content.company.footerLogoType && content.company.logoType === 'custom_image')) && (
                        <div className="space-y-2 pt-2 border-t border-neutral-200">
                          <CloudflareImageUploader
                            label="하단 푸터 로고 이미지 업로드"
                            recommendedSize="권장 300x80 (투명 PNG/SVG/WebP, 자동 압축 최적화)"
                            imageType="logo"
                            value={content.company.customFooterLogoUrl || content.company.customLogoUrl || ''}
                            onChange={(url) => {
                              updateCompany({ customFooterLogoUrl: url });
                              triggerSaveNotification('하단 푸터 로고 이미지가 변경되었습니다.');
                            }}
                          />
                        </div>
                      )}

                      {/* Footer Live Preview */}
                      <div className="pt-2 border-t border-neutral-200 space-y-2">
                        <span className="text-[11px] font-bold text-neutral-600 block">푸터 다크 캔버스 미리보기:</span>
                        <div className="p-3.5 bg-[#111111] rounded-sm min-h-[60px] flex flex-col justify-between">
                          <span className="text-[9px] text-neutral-400 font-mono block mb-1">푸터 전용 다크 배경 렌더링</span>
                          <TopBuildLogo variant="light" position="footer" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. SOCIAL MEDIA LINKS (INSTAGRAM & FACEBOOK DIRECT CONTROL) */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Instagram className="w-4 h-4 text-[#E1306C]" />
                      <Facebook className="w-4 h-4 text-[#1877F2]" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                        공식 SNS 채널 링크 관리 (Instagram & Facebook Profile URLs)
                      </h3>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-medium">헤더 및 푸터 SNS 아이콘에 자동 연동</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                          <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />
                          <span>인스타그램 URL (Instagram)</span>
                        </label>
                        {content.company.social.instagram && (
                          <a
                            href={content.company.social.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-semibold text-[#F26B21] hover:underline flex items-center gap-1"
                          >
                            <span>새창 확인</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={content.company.social.instagram}
                        onChange={(e) => {
                          updateCompany({
                            social: { ...content.company.social, instagram: e.target.value }
                          });
                          triggerSaveNotification();
                        }}
                        placeholder="https://instagram.com/topbuildconstruction"
                        className="w-full text-sm bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                          <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />
                          <span>페이스북 URL (Facebook)</span>
                        </label>
                        {content.company.social.facebook && (
                          <a
                            href={content.company.social.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] font-semibold text-[#F26B21] hover:underline flex items-center gap-1"
                          >
                            <span>새창 확인</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={content.company.social.facebook}
                        onChange={(e) => {
                          updateCompany({
                            social: { ...content.company.social, facebook: e.target.value }
                          });
                          triggerSaveNotification();
                        }}
                        placeholder="https://facebook.com/topbuildconstruction"
                        className="w-full text-sm bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. HOMEPAGE MAIN HEADLINES & SECTION COPY */}
                <div className="space-y-4 pt-2 border-t border-neutral-100">
                  <div className="flex items-center gap-2 pb-1">
                    <FileText className="w-4 h-4 text-[#F26B21]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                      홈페이지 메인 카피 & 섹션 헤드라인 (Homepage Headlines & Section Copy)
                    </h3>
                  </div>

                  {/* Hero Headlines */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <span className="text-xs font-bold text-neutral-900 block">1. 히어로 메인 문구 (Hero Main Headlines)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">메인 타이틀 (Hero Title)</label>
                        <input
                          type="text"
                          value={content.homeCopy.heroHeadline}
                          onChange={(e) => {
                            updateHomeCopy({ heroHeadline: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서브 헤드라인 (Hero Subheadline)</label>
                        <input
                          type="text"
                          value={content.homeCopy.heroSubheadline}
                          onChange={(e) => {
                            updateHomeCopy({ heroSubheadline: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section Titles */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <span className="text-xs font-bold text-neutral-900 block">2. 주요 섹션 제목 (Main Section Titles)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">프로젝트 포트폴리오 섹션 제목</label>
                        <input
                          type="text"
                          value={content.homeCopy.featuredProjectsTitle || 'Featured Projects'}
                          onChange={(e) => {
                            updateHomeCopy({ featuredProjectsTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서비스 섹션 제목</label>
                        <input
                          type="text"
                          value={content.homeCopy.servicesTitle || 'Commercial Construction Services'}
                          onChange={(e) => {
                            updateHomeCopy({ servicesTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">산업 분야 섹션 제목</label>
                        <input
                          type="text"
                          value={content.homeCopy.industriesTitle || 'Commercial Sectors & Industries'}
                          onChange={(e) => {
                            updateHomeCopy({ industriesTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* About Preview on Homepage */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <span className="text-xs font-bold text-neutral-900 block">3. 홈 화면 내 회사 소개 미리보기 (About Preview Section)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">소개 제목</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewTitle || 'Precision Commercial Construction Across Alberta'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">강조 뱃지 문구</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewBadge || '100% Commercial Focus'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewBadge: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">소개 본문 1</label>
                        <textarea
                          rows={2}
                          value={content.homeCopy.aboutPreviewText1 || ''}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewText1: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: HERO SLIDESHOW */}
            {activeTab === 'hero' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#111111]">Homepage Hero Slideshow Management</h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Configure the high-resolution background photos, captions, and links rotating on the homepage.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const newSlide: HeroSlide = {
                        id: `slide-${Date.now()}`,
                        image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=85',
                        title: 'New Commercial Showcase',
                        category: 'Commercial Fit-Out',
                        location: 'Calgary, AB',
                        linkText: 'View Project'
                      };
                      updateHeroSlides([...content.heroSlides, newSlide]);
                      triggerSaveNotification('New hero slide added!');
                    }}
                    className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-bold px-4 py-2 rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Hero Slide</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {content.heroSlides.map((slide, idx) => (
                    <div key={slide.id} className="p-4 border border-neutral-200 rounded-sm bg-neutral-50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-neutral-600 uppercase tracking-wider">
                          Slide #{idx + 1}
                        </span>
                        <button
                          onClick={() => {
                            if (content.heroSlides.length <= 1) {
                              alert('You must keep at least 1 hero slide.');
                              return;
                            }
                            updateHeroSlides(content.heroSlides.filter((s) => s.id !== slide.id));
                            triggerSaveNotification('Slide deleted');
                          }}
                          className="text-neutral-400 hover:text-red-600 transition-colors p-1 cursor-pointer"
                          title="Delete slide"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                        {/* Fields */}
                        <div className="sm:col-span-12 space-y-3">
                          <CloudflareImageUploader
                            label="Hero Background Photo"
                            recommendedSize="1920x1080 (16:9 Widescreen WebP)"
                            imageType="hero"
                            value={slide.image}
                            onChange={(url) => {
                              const updated = content.heroSlides.map((s) =>
                                s.id === slide.id ? { ...s, image: url } : s
                              );
                              updateHeroSlides(updated);
                              triggerSaveNotification('Hero photo updated in Cloudflare!');
                            }}
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="text-[11px] font-bold text-neutral-700 block mb-0.5">Slide Title</label>
                              <input
                                type="text"
                                value={slide.title}
                                onChange={(e) => {
                                  const updated = content.heroSlides.map((s) =>
                                    s.id === slide.id ? { ...s, title: e.target.value } : s
                                  );
                                  updateHeroSlides(updated);
                                  triggerSaveNotification();
                                }}
                                className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-1.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] font-bold text-neutral-700 block mb-0.5">Category</label>
                              <input
                                type="text"
                                value={slide.category}
                                onChange={(e) => {
                                  const updated = content.heroSlides.map((s) =>
                                    s.id === slide.id ? { ...s, category: e.target.value } : s
                                  );
                                  updateHeroSlides(updated);
                                  triggerSaveNotification();
                                }}
                                className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-1.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] font-bold text-neutral-700 block mb-0.5">Location</label>
                              <input
                                type="text"
                                value={slide.location}
                                onChange={(e) => {
                                  const updated = content.heroSlides.map((s) =>
                                    s.id === slide.id ? { ...s, location: e.target.value } : s
                                  );
                                  updateHeroSlides(updated);
                                  triggerSaveNotification();
                                }}
                                className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-1.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PROJECTS PORTFOLIO */}
            {activeTab === 'projects' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#111111]">Commercial Projects Portfolio</h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Add, edit, or remove projects, update photo galleries, square footage, and project scopes.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const newProj: Project = {
                        id: `project-${Date.now()}`,
                        title: 'New Commercial Build',
                        category: 'Tenant Improvements',
                        location: 'Calgary, AB',
                        sqFt: '10,000 sq ft',
                        description: 'Detailed commercial description of architectural finishes and structural works.',
                        scopeOfWork: [
                          'Complete architectural demolition and preparation',
                          'Mechanical & HVAC distribution',
                          'Custom architectural millwork and finishes'
                        ],
                        heroImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=85',
                        gallery: [
                          'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
                          'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=80'
                        ],
                        featured: true
                      };
                      setEditingProject(newProj);
                      setIsCreatingProject(true);
                    }}
                    className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-bold px-4 py-2 rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create New Project</span>
                  </button>
                </div>

                {/* Projects List Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {content.projects.map((proj) => (
                    <div key={proj.id} className="border border-neutral-200 rounded-sm p-4 bg-neutral-50 space-y-3">
                      <div className="relative aspect-[16/10] bg-neutral-900 rounded-sm overflow-hidden">
                        <img
                          src={proj.heroImage || undefined}
                          alt={proj.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 bg-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                          {proj.category}
                        </div>
                        {proj.featured && (
                          <div className="absolute top-2 right-2 bg-[#F26B21] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                            Featured on Home
                          </div>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-[#111111]">{proj.title}</h3>
                        <p className="text-xs text-neutral-500">{proj.location} • {proj.sqFt}</p>
                        <p className="text-xs text-neutral-600 mt-1 line-clamp-2">{proj.description}</p>
                      </div>

                      <div className="pt-2 border-t border-neutral-200 flex items-center justify-between">
                        <span className="text-[11px] text-neutral-500">
                          {proj.gallery?.length || 0} gallery photos
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setEditingProject(proj);
                              setIsCreatingProject(false);
                            }}
                            className="text-xs font-bold text-[#111111] hover:text-[#F26B21] flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <span className="text-neutral-300">•</span>
                          <button
                            onClick={() => {
                              if (confirm(`Delete project "${proj.title}"?`)) {
                                deleteProject(proj.id);
                                triggerSaveNotification('Project deleted');
                              }
                            }}
                            className="text-xs font-bold text-neutral-400 hover:text-red-600 flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Project Edit Modal */}
                {editingProject && (
                  <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-sm w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <h3 className="text-lg font-bold text-[#111111]">
                          {isCreatingProject ? 'Create New Project' : `Edit "${editingProject.title}"`}
                        </h3>
                        <button
                          onClick={() => setEditingProject(null)}
                          className="p-1 text-neutral-400 hover:text-[#111111]"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="space-y-4 text-xs">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="font-bold text-neutral-800 block mb-1">Project Title</label>
                            <input
                              type="text"
                              value={editingProject.title}
                              onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                              className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                            />
                          </div>

                          <div>
                            <label className="font-bold text-neutral-800 block mb-1">Category</label>
                            <select
                              value={editingProject.category}
                              onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                              className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 cursor-pointer"
                            >
                              <option value="Office">Office</option>
                              <option value="Tenant Improvements">Tenant Improvements</option>
                              <option value="Retail">Retail</option>
                              <option value="Restaurant">Restaurant</option>
                              <option value="Industrial">Industrial</option>
                              <option value="Commercial Renovation">Commercial Renovation</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="font-bold text-neutral-800 block mb-1">Location</label>
                            <input
                              type="text"
                              value={editingProject.location}
                              onChange={(e) => setEditingProject({ ...editingProject, location: e.target.value })}
                              className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                            />
                          </div>

                          <div>
                            <label className="font-bold text-neutral-800 block mb-1">Square Footage</label>
                            <input
                              type="text"
                              value={editingProject.sqFt || ''}
                              onChange={(e) => setEditingProject({ ...editingProject, sqFt: e.target.value })}
                              className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                            />
                          </div>
                        </div>

                        <div>
                          <CloudflareImageUploader
                            label="Project Primary Cover Photo (Portfolio Thumbnail)"
                            recommendedSize="1000x650 (Portfolio Card WebP)"
                            imageType="thumbnail"
                            value={editingProject.heroImage}
                            onChange={(url) => setEditingProject({ ...editingProject, heroImage: url })}
                          />
                        </div>

                        <div>
                          <label className="font-bold text-neutral-800 block mb-1">Project Description</label>
                          <textarea
                            rows={3}
                            value={editingProject.description}
                            onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                            className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 resize-none"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-neutral-800 block mb-1">
                            Scope of Work Items (One line per bullet point)
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.scopeOfWork.join('\n')}
                            onChange={(e) => {
                              const lines = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                              setEditingProject({ ...editingProject, scopeOfWork: lines });
                            }}
                            className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                          />
                        </div>

                        {/* Project Gallery Photos with Cloudflare Upload */}
                        <div className="space-y-3 pt-3 border-t border-neutral-200">
                          <label className="font-bold text-neutral-800 block">
                            Project Photo Gallery ({editingProject.gallery?.length || 0} photos)
                          </label>
                          
                          {/* Current Gallery Grid */}
                          {editingProject.gallery && editingProject.gallery.length > 0 && (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                              {editingProject.gallery.map((imgUrl, gIdx) => (
                                <div key={gIdx} className="relative aspect-[4/3] rounded-xs bg-neutral-900 border border-neutral-300 overflow-hidden group">
                                  <img
                                    src={imgUrl || undefined}
                                    alt={`Gallery ${gIdx + 1}`}
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updatedGallery = editingProject.gallery.filter((_, i) => i !== gIdx);
                                      setEditingProject({ ...editingProject, gallery: updatedGallery });
                                    }}
                                    className="absolute top-1 right-1 bg-red-600/90 text-white p-1 rounded-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Delete photo"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Upload New Gallery Photo */}
                          <CloudflareImageUploader
                            label="Add New Photo to Gallery (Detail Lightbox View)"
                            recommendedSize="1500x1000 (HD Gallery WebP)"
                            imageType="gallery"
                            value={newGalleryPhotoUrl}
                            onChange={(url) => {
                              if (url) {
                                setEditingProject({
                                  ...editingProject,
                                  gallery: [...(editingProject.gallery || []), url],
                                });
                                setNewGalleryPhotoUrl('');
                                triggerSaveNotification('New photo added to gallery!');
                              }
                            }}
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <input
                            type="checkbox"
                            id="featuredCheck"
                            checked={editingProject.featured || false}
                            onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                            className="w-4 h-4 text-[#F26B21] rounded-sm"
                          />
                          <label htmlFor="featuredCheck" className="text-xs font-bold text-neutral-800 cursor-pointer">
                            Feature this project on the Homepage
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-[#111111] cursor-pointer"
                        >
                          Cancel
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isCreatingProject) {
                              addProject(editingProject);
                              triggerSaveNotification('Project created successfully!');
                            } else {
                              updateProject(editingProject.id, editingProject);
                              triggerSaveNotification('Project updated successfully!');
                            }
                            setEditingProject(null);
                          }}
                          className="bg-[#111111] hover:bg-[#F26B21] text-white px-6 py-2.5 rounded-sm text-xs font-bold transition-colors cursor-pointer"
                        >
                          Save Project
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: COMMERCIAL SERVICES */}
            {activeTab === 'services' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <h2 className="text-xl font-bold text-[#111111]">Commercial Services Management</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Edit the 4 core service pillars: General Contracting, Tenant Improvements, Commercial Renovations, and Project Management.
                  </p>
                </div>

                <div className="space-y-6">
                  {content.services.map((service) => (
                    <div key={service.id} className="p-5 border border-neutral-200 rounded-sm bg-neutral-50 space-y-4">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                        <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#F26B21]" />
                          {service.title}
                        </h3>
                        <span className="text-[11px] font-mono text-neutral-400">ID: {service.id}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold text-neutral-800 block mb-1">Service Title</label>
                          <input
                            type="text"
                            value={service.title}
                            onChange={(e) => {
                              updateService(service.id, { title: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                          />
                        </div>

                        <div>
                          <CloudflareImageUploader
                            label="Service Cover Photo"
                            recommendedSize="1200x800 (Service WebP)"
                            imageType="service"
                            value={service.image}
                            onChange={(url) => {
                              updateService(service.id, { image: url });
                              triggerSaveNotification('Service photo updated!');
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">Short Description (Cards)</label>
                        <textarea
                          rows={2}
                          value={service.shortDescription}
                          onChange={(e) => {
                            updateService(service.id, { shortDescription: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">Full Service Description (Services Page)</label>
                        <textarea
                          rows={3}
                          value={service.fullDescription}
                          onChange={(e) => {
                            updateService(service.id, { fullDescription: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">
                          Key Benefits / Bullet Points (One per line)
                        </label>
                        <textarea
                          rows={4}
                          value={service.benefits.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                            updateService(service.id, { benefits: lines });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: INDUSTRIES / SECTORS */}
            {activeTab === 'industries' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <h2 className="text-xl font-bold text-[#111111]">Industry Sectors Management</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Manage the 8 specialized commercial and industrial market sectors.
                  </p>
                </div>

                <div className="space-y-6">
                  {content.industries.map((industry) => (
                    <div key={industry.id} className="p-5 border border-neutral-200 rounded-sm bg-neutral-50 space-y-4">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                        <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#F26B21]" />
                          {industry.title}
                        </h3>
                        <span className="text-[11px] font-mono text-neutral-400">ID: {industry.id}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold text-neutral-800 block mb-1">Industry Title</label>
                          <input
                            type="text"
                            value={industry.title}
                            onChange={(e) => {
                              updateIndustry(industry.id, { title: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-neutral-800 block mb-1">Tagline</label>
                          <input
                            type="text"
                            value={industry.tagline}
                            onChange={(e) => {
                              updateIndustry(industry.id, { tagline: e.target.value });
                              triggerSaveNotification();
                            }}
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                          />
                        </div>
                      </div>

                      <div>
                        <CloudflareImageUploader
                          label="Industry Sector Photo"
                          recommendedSize="1200x800 (Industry WebP)"
                          imageType="industry"
                          value={industry.heroImage}
                          onChange={(url) => {
                            updateIndustry(industry.id, { heroImage: url });
                            triggerSaveNotification('Industry photo updated!');
                          }}
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">Short Description</label>
                        <textarea
                          rows={2}
                          value={industry.shortDescription}
                          onChange={(e) => {
                            updateIndustry(industry.id, { shortDescription: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">Typical Scopes (One per line)</label>
                        <textarea
                          rows={3}
                          value={industry.typicalScopes.join('\n')}
                          onChange={(e) => {
                            const lines = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                            updateIndustry(industry.id, { typicalScopes: lines });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: ABOUT US */}
            {activeTab === 'about' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">About Us (어바웃 소개 & 대표 메시지)</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    회사 소개 페이지의 대표자 프로필 사진, 직책, 대표자 철학 인용문, 상세 소개글(Bio)을 관리합니다.
                  </p>
                </div>

                {/* About Page Leadership Section */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#F26B21]" />
                    <span>Principal Leadership & Owner Message (대표자 프로필 및 인사말)</span>
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <CloudflareImageUploader
                        label="대표자 / 주요 임원 프로필 사진 (Portrait Photo)"
                        recommendedSize="800x1000 (세로형 고해상도 WebP/JPG)"
                        imageType="leader"
                        value={content.aboutCopy.leaderImage}
                        onChange={(url) => {
                          updateAboutCopy({ leaderImage: url });
                          triggerSaveNotification('대표자 프로필 사진이 업데이트되었습니다.');
                        }}
                      />
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">직책 및 타이틀 (Leadership Title)</label>
                        <input
                          type="text"
                          value={content.aboutCopy.leaderTitle}
                          onChange={(e) => {
                            updateAboutCopy({ leaderTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          placeholder="Principal / Managing Director"
                          className="w-full text-sm bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">대표자 핵심 철학 인용구 (Featured Leadership Quote)</label>
                        <textarea
                          rows={3}
                          value={content.aboutCopy.leaderQuote}
                          onChange={(e) => {
                            updateAboutCopy({ leaderQuote: e.target.value });
                            triggerSaveNotification();
                          }}
                          placeholder="Commercial construction is not merely about erecting walls; it is about building the infrastructure that fuels business growth."
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-200 grid grid-cols-1 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">대표 소개글 1단락 (Leader Bio Paragraph 1)</label>
                      <textarea
                        rows={3}
                        value={content.aboutCopy.leaderBio1}
                        onChange={(e) => {
                          updateAboutCopy({ leaderBio1: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">대표 소개글 2단락 (Leader Bio Paragraph 2)</label>
                      <textarea
                        rows={3}
                        value={content.aboutCopy.leaderBio2}
                        onChange={(e) => {
                          updateAboutCopy({ leaderBio2: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: BRANDING & CONTACTS */}
            {activeTab === 'branding' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">Branding & Company Contact Information</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    회사명, 공식 슬로건, 직통 전화번호, 이메일, 본사 주소, 영업시간 등 사이트 전반에 걸친 연락처 정보를 관리합니다.
                  </p>
                </div>

                {/* Company Name & Taglines */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">회사명 (Company Name)</label>
                    <input
                      type="text"
                      value={content.company.name}
                      onChange={(e) => {
                        updateCompany({ name: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">공식 슬로건 (Primary Tagline)</label>
                    <input
                      type="text"
                      value={content.company.tagline}
                      onChange={(e) => {
                        updateCompany({ tagline: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>
                </div>

                {/* Direct Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">직통 전화번호 (Direct Phone Line)</label>
                    <input
                      type="text"
                      value={content.company.phone}
                      onChange={(e) => {
                        updateCompany({ phone: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">공식 견적 문의 이메일 (Direct Estimating Email)</label>
                    <input
                      type="email"
                      value={content.company.email}
                      onChange={(e) => {
                        updateCompany({ email: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>
                </div>

                {/* Address & Hours */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">본사 주소 (Headquarters Location)</label>
                    <input
                      type="text"
                      value={content.company.address}
                      onChange={(e) => {
                        updateCompany({ address: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">평일 영업시간 (Weekday Hours)</label>
                    <input
                      type="text"
                      value={content.company.hours.weekday}
                      onChange={(e) => {
                        updateCompany({
                          hours: { ...content.company.hours, weekday: e.target.value }
                        });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>
                </div>

                {/* Social Media Links */}
                <div className="space-y-3 pt-2 border-t border-neutral-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#F26B21]" />
                    <span>소셜 미디어 링크 (Social Media Profile URLs)</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-medium text-neutral-700 flex items-center gap-1.5">
                          <Instagram className="w-3.5 h-3.5 text-[#E1306C]" />
                          <span>인스타그램 URL</span>
                        </label>
                        {content.company.social.instagram && (
                          <a
                            href={content.company.social.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-[#F26B21] hover:underline flex items-center gap-0.5"
                          >
                            <span>확인</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={content.company.social.instagram}
                        onChange={(e) => {
                          updateCompany({
                            social: { ...content.company.social, instagram: e.target.value }
                          });
                          triggerSaveNotification();
                        }}
                        className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-medium text-neutral-700 flex items-center gap-1.5">
                          <Facebook className="w-3.5 h-3.5 text-[#1877F2]" />
                          <span>페이스북 URL</span>
                        </label>
                        {content.company.social.facebook && (
                          <a
                            href={content.company.social.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-[#F26B21] hover:underline flex items-center gap-0.5"
                          >
                            <span>확인</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <input
                        type="url"
                        value={content.company.social.facebook}
                        onChange={(e) => {
                          updateCompany({
                            social: { ...content.company.social, facebook: e.target.value }
                          });
                          triggerSaveNotification();
                        }}
                        className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* Header CTA Button Label & Target */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">상단 네비게이션 문의 버튼 문구 (Header Button Text)</label>
                    <input
                      type="text"
                      value={content.company.headerCtaText || 'Get In Touch'}
                      onChange={(e) => {
                        updateCompany({ headerCtaText: e.target.value });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">버튼 클릭 시 이동 페이지 (Header Button Destination)</label>
                    <select
                      value={content.company.headerCtaLink || 'contact'}
                      onChange={(e) => {
                        updateCompany({ headerCtaLink: e.target.value as NavPage });
                        triggerSaveNotification();
                      }}
                      className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21] cursor-pointer"
                    >
                      <option value="contact">Contact Page (문의 페이지)</option>
                      <option value="projects">Projects Portfolio (프로젝트 페이지)</option>
                      <option value="services">Commercial Services (서비스 페이지)</option>
                      <option value="about">About Page (어바웃 페이지)</option>
                    </select>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 7: CLOUDFLARE STORAGE & DEPLOYMENT */}
            {activeTab === 'storage_deploy' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <h2 className="text-xl font-bold text-[#111111]">Cloudflare Storage, Vercel & Firebase Deployment Guide</h2>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    Seamless workflow for hosting images on Cloudflare R2, syncing with GitHub, and deploying to Vercel or Firebase.
                  </p>
                </div>

                {/* Admin Security & Password Change */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-[#F26B21]" />
                      <h3 className="text-sm font-bold text-neutral-900">관리자 비밀번호 보안 설정 (Admin Password Security)</h3>
                    </div>
                    <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm">
                      PBKDF2-SHA512 암호화 적용됨
                    </span>
                  </div>

                  <p className="text-xs text-neutral-600 leading-relaxed">
                    관리자 비밀번호는 서버 백엔드에서 100,000회 PBKDF2-SHA-512 단방향 암호화(Salt+Hash)로 안전하게 보호됩니다. 변경 시 현재 비밀번호 확인이 필요합니다.
                  </p>

                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setPasswordChangeError('');
                      setPasswordChangeSuccess('');

                      if (!currentAdminPassword.trim()) {
                        setPasswordChangeError('현재 비밀번호를 입력해주세요.');
                        return;
                      }
                      if (newAdminPassword.trim().length < 6) {
                        setPasswordChangeError('새 비밀번호는 6자 이상이어야 합니다.');
                        return;
                      }

                      setIsChangingPassword(true);
                      const res = await changeAdminPassword(currentAdminPassword, newAdminPassword);
                      setIsChangingPassword(false);

                      if (res.success) {
                        setPasswordChangeSuccess('관리자 비밀번호가 안전하게 변경되었습니다.');
                        setCurrentAdminPassword('');
                        setNewAdminPassword('');
                        setTimeout(() => setPasswordChangeSuccess(''), 5000);
                      } else {
                        setPasswordChangeError(res.error || '비밀번호 변경에 실패했습니다.');
                      }
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl"
                  >
                    <div>
                      <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                        현재 비밀번호
                      </label>
                      <input
                        type="password"
                        required
                        value={currentAdminPassword}
                        onChange={(e) => setCurrentAdminPassword(e.target.value)}
                        placeholder="현재 비밀번호 입력"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-neutral-600 block mb-1">
                        새 비밀번호 (6자 이상)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={newAdminPassword}
                        onChange={(e) => setNewAdminPassword(e.target.value)}
                        placeholder="새로운 비밀번호 입력"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2 flex items-center justify-between pt-1">
                      <button
                        type="submit"
                        disabled={isChangingPassword}
                        className="bg-[#111111] hover:bg-[#F26B21] disabled:opacity-50 text-white text-xs font-bold px-5 py-2 rounded-sm transition-colors cursor-pointer flex items-center gap-2"
                      >
                        {isChangingPassword ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>보안 암호화 갱신 중...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>비밀번호 안전하게 변경</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>

                  {passwordChangeError && (
                    <div className="text-xs text-red-600 font-medium flex items-center gap-1.5 p-2.5 bg-red-50 border border-red-200 rounded-sm">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{passwordChangeError}</span>
                    </div>
                  )}

                  {passwordChangeSuccess && (
                    <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5 p-2.5 bg-emerald-50 border border-emerald-200 rounded-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{passwordChangeSuccess}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 8: EMAIL & AUTO-REPLY TEMPLATES */}
            {activeTab === 'email_templates' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                {/* Header */}
                <div className="border-b border-neutral-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-[#F26B21]" />
                      <h2 className="text-xl font-bold text-[#111111]">이메일 템플릿 & 고객 자동 응답 설정</h2>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      고객이 웹사이트에서 견적 문의를 남겼을 때 발송되는 공식 확인 메일(Auto-Confirmation) 문구 및 관리자 수신 알림 메일 설정을 실시간 관리합니다.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-sm border flex items-center gap-1.5 ${
                      emailConfigStatus?.configured
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-amber-50 text-amber-800 border-amber-300'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${emailConfigStatus?.configured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                      {emailConfigStatus?.configured ? 'Resend 이메일 연동 활성' : 'Resend 대기/시뮬레이션 모드'}
                    </span>
                  </div>
                </div>

                {/* 1. AUTO-REPLY TOGGLE & BASIC INFO */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-neutral-200">
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#F26B21]" />
                        <span>고객 접수 확인 자동 메일 발송 (Customer Auto-Confirmation)</span>
                      </h3>
                      <p className="text-xs text-neutral-600">
                        문의 제출 시 고객 이메일 주소로 TOPBUILD 공식 접수 확인 및 회신 기한 안내 메일을 즉시 전송합니다.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const current = content.emailTemplates?.autoReplyEnabled ?? true;
                        updateEmailTemplates({ autoReplyEnabled: !current });
                        triggerSaveNotification(current ? '고객 자동 응답 메일 비활성화됨' : '고객 자동 응답 메일 활성화됨');
                      }}
                      className={`relative inline-flex h-6 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        (content.emailTemplates?.autoReplyEnabled ?? true) ? 'bg-[#F26B21]' : 'bg-neutral-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          (content.emailTemplates?.autoReplyEnabled ?? true) ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Template Subject & Headline */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        이메일 제목 (Email Subject Line)
                      </label>
                      <input
                        type="text"
                        value={content.emailTemplates?.subject || ''}
                        onChange={(e) => {
                          updateEmailTemplates({ subject: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="Thank you for contacting TOPBUILD Construction Group"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                      <span className="text-[11px] text-neutral-500 mt-1 block">
                        Email subject line displayed in client inbox
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        상단 브랜드 헤더명 (Brand Header)
                      </label>
                      <input
                        type="text"
                        value={content.emailTemplates?.headline || ''}
                        onChange={(e) => {
                          updateEmailTemplates({ headline: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="TOPBUILD CONSTRUCTION GROUP"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                      <span className="text-[11px] text-neutral-500 mt-1 block">
                        Top brand headline (e.g., TOPBUILD CONSTRUCTION GROUP)
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">
                      서브 헤드라인 (Sub-Headline)
                    </label>
                    <input
                      type="text"
                      value={content.emailTemplates?.subHeadline || ''}
                      onChange={(e) => {
                        updateEmailTemplates({ subHeadline: e.target.value });
                        triggerSaveNotification();
                      }}
                      placeholder="General Contracting & Commercial Construction in Calgary"
                      className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>

                  {/* Response Promise Text */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-neutral-800 block">
                        접수 감사 및 안내 본문 문구 (Greeting & Intro Body)
                      </label>
                      <span className="text-[11px] text-neutral-500">줄바꿈은 단락으로 자동 변환됩니다</span>
                    </div>
                    <textarea
                      rows={6}
                      value={content.emailTemplates?.responsePromiseText || ''}
                      onChange={(e) => {
                        updateEmailTemplates({ responsePromiseText: e.target.value });
                        triggerSaveNotification();
                      }}
                      placeholder="Our senior estimating and project management team is reviewing your project details. We will contact you promptly to discuss schedules, budget estimates, and initial drawings."
                      className="w-full text-xs bg-white border border-neutral-300 rounded-sm p-3.5 text-neutral-900 focus:outline-none focus:border-[#F26B21] leading-relaxed font-sans"
                    />
                  </div>

                  {/* Contact Info (3 columns) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        직통 전화번호 (Direct Phone)
                      </label>
                      <input
                        type="text"
                        value={content.emailTemplates?.contactPhone || ''}
                        onChange={(e) => {
                          updateEmailTemplates({ contactPhone: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="(403) 907-6799"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        대표 이메일 (Contact Email)
                      </label>
                      <input
                        type="email"
                        value={content.emailTemplates?.contactEmail || ''}
                        onChange={(e) => {
                          updateEmailTemplates({ contactEmail: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="info@topbuildgroup.ca"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        서비스 지역 (Office / Coverage)
                      </label>
                      <input
                        type="text"
                        value={content.emailTemplates?.officeLocation || ''}
                        onChange={(e) => {
                          updateEmailTemplates({ officeLocation: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="Calgary, Alberta, Canada"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>

                  {/* Footer Text */}
                  <div>
                    <label className="text-xs font-bold text-neutral-800 block mb-1">
                      하단 서명 푸터 문구 (Footer Signature)
                    </label>
                    <input
                      type="text"
                      value={content.emailTemplates?.footerText || ''}
                      onChange={(e) => {
                        updateEmailTemplates({ footerText: e.target.value });
                        triggerSaveNotification();
                      }}
                      placeholder="TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence"
                      className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                    />
                  </div>
                </div>

                {/* 2. ADMIN NOTIFICATION ROUTING SETTINGS */}
                <div className="p-5 bg-blue-50/60 border border-blue-200 rounded-sm space-y-4">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-700" />
                    <h3 className="text-sm font-bold text-neutral-900">관리자 수신 알림 설정 (Admin Notification Settings)</h3>
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed">
                    고객이 견적 문의 폼을 제출하면, 아래 관리자 이메일로 고객 이름, 연락처, 공사 분야, 희망 예산 및 상세 요구사항이 포함된 알림 메일이 즉시 수신됩니다.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        관리자 알림 수신 이메일 (Admin Recipient Email)
                      </label>
                      <input
                        type="email"
                        value={content.emailTemplates?.adminRecipientEmail || 'info@topbuildgroup.ca'}
                        onChange={(e) => {
                          updateEmailTemplates({ adminRecipientEmail: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="info@topbuildgroup.ca"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        관리자 메일 제목 접두사 (Admin Subject Prefix)
                      </label>
                      <input
                        type="text"
                        value={content.emailTemplates?.adminNotificationSubjectPrefix || '[New Inquiry]'}
                        onChange={(e) => {
                          updateEmailTemplates({ adminNotificationSubjectPrefix: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="[New Inquiry]"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2.5 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. INTERACTIVE LIVE EMAIL PREVIEW */}
                <div className="border border-neutral-200 rounded-sm overflow-hidden space-y-0">
                  <div className="bg-neutral-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-[#F26B21]" />
                      <span className="text-xs font-bold uppercase tracking-wider">실시간 이메일 렌더링 미리보기 (Live Inbox Preview)</span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-sm border border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setEmailPreviewTab('customer')}
                        className={`px-3 py-1 text-xs font-bold rounded-xs transition-colors cursor-pointer ${
                          emailPreviewTab === 'customer'
                            ? 'bg-[#F26B21] text-white shadow-xs'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        고객 수신 확인 메일 뷰
                      </button>
                      <button
                        type="button"
                        onClick={() => setEmailPreviewTab('admin')}
                        className={`px-3 py-1 text-xs font-bold rounded-xs transition-colors cursor-pointer ${
                          emailPreviewTab === 'admin'
                            ? 'bg-[#F26B21] text-white shadow-xs'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        관리자 견적 접수 알림 뷰
                      </button>
                    </div>
                  </div>

                  {/* Mail Client Shell */}
                  <div className="bg-neutral-100 p-4 sm:p-6">
                    <div className="max-w-2xl mx-auto bg-white rounded-md shadow-md border border-neutral-200 overflow-hidden">
                      {/* Email Header Bar */}
                      <div className="bg-neutral-50 px-5 py-3.5 border-b border-neutral-200 text-xs space-y-1">
                        <div className="flex items-center justify-between text-neutral-500 text-[11px]">
                          <span>
                            <strong>From:</strong> TOPBUILD GROUP INC. &lt;info@topbuildgroup.ca&gt;
                          </span>
                          <span>Today at 09:30 AM</span>
                        </div>
                        <div className="text-neutral-700 text-[11px]">
                          <strong>To:</strong> {emailPreviewTab === 'customer' ? 'James Miller &lt;client@example.com&gt;' : (content.emailTemplates?.adminRecipientEmail || 'info@topbuildgroup.ca')}
                        </div>
                        <div className="text-neutral-900 font-bold text-xs pt-1 border-t border-neutral-200">
                          <strong>Subject:</strong> {
                            emailPreviewTab === 'customer'
                              ? (content.emailTemplates?.subject || '[TOPBUILD] 귀하의 상업용 인테리어/건축 견적 문의가 정상 접수되었습니다.')
                              : `${content.emailTemplates?.adminNotificationSubjectPrefix || '[New Inquiry]'} Commercial Restaurant Renovation - James Miller (Downtown Vancouver)`
                          }
                        </div>
                      </div>

                      {/* Customer Email View */}
                      {emailPreviewTab === 'customer' ? (
                        <div className="p-6 sm:p-8 space-y-6">
                          {/* Top Orange Accent */}
                          <div className="border-t-4 border-[#F26B21] -mt-6 sm:-mt-8 -mx-6 sm:-mx-8 mb-6" />

                          {/* Brand Header */}
                          <div className="border-b border-neutral-100 pb-4">
                            <div className="text-xl font-extrabold tracking-tight text-[#111111]">
                              {content.emailTemplates?.headline || 'TOPBUILD CONSTRUCTION GROUP'}
                            </div>
                            <div className="text-xs text-neutral-500 font-medium mt-0.5">
                              {content.emailTemplates?.subHeadline || 'General Contracting & Commercial Construction in Calgary'}
                            </div>
                          </div>

                          {/* Response Promise Message */}
                          <div className="space-y-3 text-xs text-neutral-700 leading-relaxed">
                            {(content.emailTemplates?.responsePromiseText || 'Thank you for reaching out to TOPBUILD. We have successfully received your inquiry. Our senior estimating and project management team is reviewing your project details. We will contact you promptly to discuss schedules, budget estimates, and initial drawings.')
                              .split('\n\n')
                              .map((para, i) => (
                                <p key={i} className="whitespace-pre-line">{para}</p>
                              ))}
                          </div>

                          {/* Summary Box */}
                          <div className="bg-neutral-50 border-l-4 border-[#F26B21] p-4 rounded-r-sm space-y-2 text-xs">
                            <div className="font-bold text-neutral-900">Inquiry Summary</div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-600">
                              <div><strong>Project Type:</strong> Commercial Restaurant</div>
                              <div><strong>Location:</strong> Downtown Calgary</div>
                              <div><strong>Estimated Budget:</strong> $150,000 - $300,000</div>
                              <div><strong>Status:</strong> Received (Reviewing)</div>
                            </div>
                          </div>

                          {/* Direct Contact Card */}
                          <div className="p-4 bg-orange-50/60 border border-orange-200 rounded-sm text-xs space-y-2">
                            <div className="font-bold text-[#111111] flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-[#F26B21]" />
                              <span>Direct Office Contact</span>
                            </div>
                            <div className="text-[11px] text-neutral-700 space-y-1">
                              <div>• Direct Line: <strong>{content.emailTemplates?.contactPhone || '(403) 907-6799'}</strong></div>
                              <div>• Email: <strong>{content.emailTemplates?.contactEmail || 'info@topbuildgroup.ca'}</strong></div>
                              <div>• Coverage Area: <strong>{content.emailTemplates?.officeLocation || 'Calgary, Alberta, Canada'}</strong></div>
                            </div>
                          </div>

                          {/* Footer */}
                          <div className="pt-4 border-t border-neutral-200 text-center text-[10px] text-neutral-400">
                            {content.emailTemplates?.footerText || 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence'}
                          </div>
                        </div>
                      ) : (
                        /* Admin Notification Email View */
                        <div className="p-6 sm:p-8 space-y-6">
                          <div className="border-t-4 border-[#111111] -mt-6 sm:-mt-8 -mx-6 sm:-mx-8 mb-6" />

                          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                            <div>
                              <div className="text-base font-extrabold text-[#111111]">
                                [NEW INQUIRY] New Commercial Project Inquiry Received
                              </div>
                              <div className="text-xs text-neutral-500 mt-0.5">
                                TopBuild Commercial Web Portal
                              </div>
                            </div>
                            <span className="bg-orange-50 text-[#F26B21] border border-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-sm">
                              NEW INQUIRY
                            </span>
                          </div>

                          <div className="space-y-3 text-xs">
                            <div className="bg-neutral-50 p-4 border border-neutral-200 rounded-sm space-y-2">
                              <div className="font-bold text-neutral-900 border-b border-neutral-200 pb-1">Client Contact Information</div>
                              <div className="grid grid-cols-2 gap-2 text-[11px]">
                                <div><strong>Client Name:</strong> James Miller</div>
                                <div><strong>Phone:</strong> (403) 555-0199</div>
                                <div><strong>Email:</strong> client@example.com</div>
                                <div><strong>Company:</strong> Miller Specialty Cafe</div>
                              </div>
                            </div>

                            <div className="bg-neutral-50 p-4 border border-neutral-200 rounded-sm space-y-2">
                              <div className="font-bold text-neutral-900 border-b border-neutral-200 pb-1">Project Requirements & Scope</div>
                              <div className="grid grid-cols-2 gap-2 text-[11px]">
                                <div><strong>Project Type:</strong> Commercial Restaurant</div>
                                <div><strong>Est. Area:</strong> 1,800 sq ft</div>
                                <div><strong>Budget Range:</strong> $150k - $250k</div>
                                <div><strong>Timeline:</strong> ASAP (Next Month)</div>
                              </div>
                              <div className="text-[11px] pt-1">
                                <strong>Message / Details:</strong> Inquiring about complete interior buildout and kitchen rough-in for new downtown retail location. Drawings attached.
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. LIVE TEST DISPATCH BOX */}
                <div className="p-5 bg-neutral-900 text-white rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Send className="w-5 h-5 text-[#F26B21]" />
                      <h3 className="text-sm font-bold">실시간 테스트 메일 즉시 발송 (Send Test Email)</h3>
                    </div>
                    <span className="text-[11px] text-neutral-400">
                      Resend API를 통해 현재 편집 중인 템플릿으로 실제 이메일을 발송합니다.
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <input
                      type="email"
                      value={testEmailTarget}
                      onChange={(e) => setTestEmailTarget(e.target.value)}
                      placeholder="수신할 이메일 주소 (예: info@topbuildgroup.ca 또는 개인 메일)"
                      className="w-full sm:flex-1 text-xs bg-neutral-800 border border-neutral-700 rounded-sm px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                    />

                    <button
                      type="button"
                      disabled={isSendingTestEmail}
                      onClick={handleSendTestEmail}
                      className="w-full sm:w-auto bg-[#F26B21] hover:bg-[#d95915] disabled:opacity-50 text-white px-5 py-2.5 rounded-sm text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                    >
                      {isSendingTestEmail ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>발송 중...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>테스트 메일 발송하기</span>
                        </>
                      )}
                    </button>
                  </div>

                  {testEmailFeedback && (
                    <div className={`p-3 rounded-sm text-xs flex items-center gap-2 border ${
                      testEmailFeedback.success
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                        : 'bg-red-950/80 text-red-300 border-red-800'
                    }`}>
                      {testEmailFeedback.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <span>{testEmailFeedback.message}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 9: STORAGE & DEPLOY GUIDE */}
            {activeTab === 'storage_deploy' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">Cloudflare R2 & Storage Diagnostic</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    고용량 사진 저장소(Cloudflare R2 CDN) 실시간 연결 상태 점검 및 서버 업로드 진단을 제공합니다.
                  </p>
                </div>
                <div className="p-5 bg-orange-50/50 border border-orange-200 rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Cloud className="w-5 h-5 text-[#F26B21]" />
                      <h3 className="text-sm font-bold text-neutral-900">Cloudflare R2 Direct Image Storage Integration</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-sm border flex items-center gap-1.5 ${
                        r2ConfigStatus?.configured && r2ConfigStatus?.testConnection?.success
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : r2ConfigStatus?.configured
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-neutral-100 text-neutral-700 border-neutral-300'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          r2ConfigStatus?.configured && r2ConfigStatus?.testConnection?.success
                            ? 'bg-emerald-500 animate-pulse'
                            : r2ConfigStatus?.configured
                            ? 'bg-amber-500'
                            : 'bg-neutral-400'
                        }`} />
                        {r2ConfigStatus?.configured && r2ConfigStatus?.testConnection?.success
                          ? 'R2 클라우드 연결 활성 (Active & Verified)'
                          : r2ConfigStatus?.configured
                          ? 'R2 키 감지됨 (연결 점검 필요)'
                          : 'R2 키 미설정 (서버 로컬 스토리지 모드)'}
                      </span>
                    </div>
                  </div>

                  {/* Real-time Environment Variables Status Checklist */}
                  <div className="bg-white p-4 border border-orange-200 rounded-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F26B21]" />
                        <span>서버 환경 변수 감지 현황 (Real-time Key Status)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          fetch('/api/r2/status')
                            .then((res) => res.json())
                            .then((data) => {
                              setR2ConfigStatus(data);
                              triggerSaveNotification('R2 연결 상태를 갱신했습니다.');
                            });
                        }}
                        className="text-[11px] text-[#F26B21] hover:underline font-bold cursor-pointer"
                      >
                        상태 새로고침 ↻
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className={`p-2.5 rounded-sm border ${r2ConfigStatus?.hasAccountId ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                        <div className="font-bold flex items-center justify-between">
                          <span>1. Account ID</span>
                          <span>{r2ConfigStatus?.hasAccountId ? '✅ 등록됨' : '❌ 미등록'}</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                          {r2ConfigStatus?.maskedAccountId ? `ID: ${r2ConfigStatus.maskedAccountId}` : 'CLOUDFLARE_R2_ACCOUNT_ID'}
                        </div>
                      </div>

                      <div className={`p-2.5 rounded-sm border ${r2ConfigStatus?.hasAccessKey ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                        <div className="font-bold flex items-center justify-between">
                          <span>2. Access Key ID</span>
                          <span>{r2ConfigStatus?.hasAccessKey ? '✅ 등록됨' : '❌ 미등록'}</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                          CLOUDFLARE_R2_ACCESS_KEY_ID
                        </div>
                      </div>

                      <div className={`p-2.5 rounded-sm border ${r2ConfigStatus?.hasSecretKey ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                        <div className="font-bold flex items-center justify-between">
                          <span>3. Secret Key</span>
                          <span>{r2ConfigStatus?.hasSecretKey ? '✅ 등록됨' : '❌ 미등록'}</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                          CLOUDFLARE_R2_SECRET_ACCESS_KEY
                        </div>
                      </div>
                    </div>

                    {/* Test Connection Probe Result */}
                    {r2ConfigStatus?.testConnection && (
                      <div className={`p-3 rounded-sm text-xs border flex items-start gap-2 ${
                        r2ConfigStatus.testConnection.success
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}>
                        <span className="font-bold shrink-0 mt-0.5">
                          {r2ConfigStatus.testConnection.success ? '⚡ 통신 성공:' : '⚠️ 점검 안내:'}
                        </span>
                        <span className="leading-relaxed">{r2ConfigStatus.testConnection.message}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed">
                    Zero egress-fee object storage powered by <strong>Cloudflare R2</strong> with <strong>서버사이드 자동 이미지 최적화(Sharp WebP Engine)</strong> 탑재. 업로드되는 모든 고용량 사진은 위치와 용도에 맞게 최적의 해상도와 WebP 포맷으로 자동 압축 변환되어 저장소 용량과 트래픽 비용을 최대 90% 이상 절감합니다.
                  </p>

                  {/* Resolution Presets Summary Table */}
                  <div className="bg-white p-3.5 border border-orange-200 rounded-sm text-xs space-y-2">
                    <span className="font-bold text-neutral-900 block flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#F26B21]" />
                      <span>위치별 자동 해상도 & 압축 규격 (Automatic Optimization Specs)</span>
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                      <div className="p-2 bg-neutral-50 rounded-xs border border-neutral-200">
                        <div className="font-bold text-neutral-900">1. 히어로 슬라이드 배경</div>
                        <div className="text-neutral-500 font-mono">1920 × 1080 (16:9) WebP</div>
                        <div className="text-[10px] text-emerald-600 font-medium">대형 화면용 고선명도 보장</div>
                      </div>
                      <div className="p-2 bg-neutral-50 rounded-xs border border-neutral-200">
                        <div className="font-bold text-neutral-900">2. 프로젝트 썸네일 카드</div>
                        <div className="text-neutral-500 font-mono">1000 × 650 (16:10) WebP</div>
                        <div className="text-[10px] text-emerald-600 font-medium">포트폴리오 목록 초고속 로딩</div>
                      </div>
                      <div className="p-2 bg-neutral-50 rounded-xs border border-neutral-200">
                        <div className="font-bold text-neutral-900">3. 프로젝트 상세 갤러리</div>
                        <div className="text-neutral-500 font-mono">1500 × 1000 WebP</div>
                        <div className="text-[10px] text-emerald-600 font-medium">클릭 시 확대 팝업용 디테일</div>
                      </div>
                    </div>
                  </div>

                  {/* Test Uploader */}
                  <div className="bg-white p-4 border border-orange-200 rounded-sm space-y-2">
                    <span className="text-xs font-bold text-neutral-900 block">
                      Test Direct Upload to Cloudflare R2 (직접 업로드 테스트)
                    </span>
                    <CloudflareImageUploader
                      label="Upload Test Photo to Cloudflare R2"
                      recommendedSize="Any image format"
                      value=""
                      onChange={(url) => {
                        if (url) {
                          alert(`Upload completed! Output URL:\n${url}`);
                        }
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        Cloudflare Public CDN Domain / Prefix
                      </label>
                      <input
                        type="text"
                        value={content.storageSettings.cloudflareR2Domain}
                        onChange={(e) => {
                          updateStorageSettings({ cloudflareR2Domain: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="https://pub-xxxx.r2.dev 또는 https://cdn.topbuildgroup.ca"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                      <span className="text-[10px] text-neutral-500 mt-0.5 block">
                        Your custom domain or public R2.dev URL connected to the bucket
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">
                        R2 Bucket Name
                      </label>
                      <input
                        type="text"
                        value={content.storageSettings.cloudflareBucketName}
                        onChange={(e) => {
                          updateStorageSettings({ cloudflareBucketName: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="topbuild-media-assets"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                      <span className="text-[10px] text-neutral-500 mt-0.5 block">
                        Cloudflare R2 Bucket identifier
                      </span>
                    </div>
                  </div>

                  {/* Cloudflare API Setup Guide */}
                  <div className="bg-neutral-900 text-neutral-200 p-4 rounded-sm text-xs space-y-2">
                    <span className="font-bold text-white block">
                      🔑 Cloudflare R2 API Key Connection Guide
                    </span>
                    <ol className="list-decimal list-inside space-y-1 text-neutral-300 text-[11px] leading-relaxed">
                      <li>Log in to <strong className="text-white">Cloudflare Dashboard</strong> → Go to <strong className="text-white">R2 Object Storage</strong>.</li>
                      <li>Click <strong className="text-white">"Manage R2 API Tokens"</strong> → <strong className="text-white">"Create API Token"</strong> (Permissions: Object Read & Write).</li>
                      <li>Add the following environment variables to your Cloud Run / Vercel deployment:
                        <div className="mt-1.5 p-2 bg-black/60 rounded-xs font-mono text-[10px] text-orange-300 space-y-0.5">
                          <div>CLOUDFLARE_R2_ACCOUNT_ID=&lt;your_account_id&gt;</div>
                          <div>CLOUDFLARE_R2_ACCESS_KEY_ID=&lt;your_access_key_id&gt;</div>
                          <div>CLOUDFLARE_R2_SECRET_ACCESS_KEY=&lt;your_secret_access_key&gt;</div>
                          <div>CLOUDFLARE_R2_BUCKET_NAME=topbuild-media-assets</div>
                          <div>CLOUDFLARE_R2_PUBLIC_DOMAIN=https://cdn.topbuildgroup.ca</div>
                        </div>
                      </li>
                    </ol>
                  </div>
                </div>

                {/* Resend Email Integration Box */}
                <div className="p-5 bg-blue-50/50 border border-blue-200 rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-blue-600" />
                      <h3 className="text-sm font-bold text-neutral-900">Resend 이메일 발송 시스템 (Resend Email Service)</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                        emailConfigStatus?.configured
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}>
                        {emailConfigStatus?.configured ? '● Resend API Active' : '○ Standby / Preview Mode'}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-700 leading-relaxed">
                    <strong>Resend</strong>를 통해 웹사이트에서 접수되는 <strong>상업용 공사 견적 문의 알림</strong>과 <strong>관리자 비밀번호 재설정 인증 코드</strong>를 <strong className="text-blue-900">info@topbuildgroup.ca</strong>로 실시간 자동 발송하고, 고객에게도 즉시 <strong>접수 확인 자동 응답 메일(Auto-confirmation)</strong>을 전달합니다.
                  </p>

                  {/* Resend Status Details */}
                  <div className="bg-white p-4 border border-blue-200 rounded-sm space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 bg-neutral-50 rounded-xs border border-neutral-200">
                        <span className="text-[11px] text-neutral-500 block">수신 관리자 이메일 (Admin Recipient)</span>
                        <span className="font-bold text-neutral-900 font-mono">info@topbuildgroup.ca</span>
                      </div>
                      <div className="p-2.5 bg-neutral-50 rounded-xs border border-neutral-200">
                        <span className="text-[11px] text-neutral-500 block">발신자 지정 (Sender Header)</span>
                        <span className="font-bold text-neutral-900 font-mono">{emailConfigStatus?.fromEmail || 'TOPBUILD Group <onboarding@resend.dev>'}</span>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-950 text-neutral-200 rounded-sm text-xs space-y-2">
                      <span className="font-bold text-white block">
                        🔑 Resend API 설정 가이드 (.env / Secrets)
                      </span>
                      <ol className="list-decimal list-inside space-y-1 text-neutral-300 text-[11px] leading-relaxed">
                        <li><a href="https://resend.com" target="_blank" rel="noreferrer" className="text-blue-300 underline font-bold">resend.com</a> 가입 후 <strong>API Keys</strong> 메뉴에서 새 API 키를 생성합니다.</li>
                        <li>(선택사항) 도메인 인증: <strong className="text-white">topbuildgroup.ca</strong> 도메인을 Resend Domains에 추가하고 DNS(DKIM/SPF) 레코드를 등록하면 <code className="bg-black/50 px-1 py-0.5 rounded text-orange-300">noreply@topbuildgroup.ca</code>로 발신할 수 있습니다.</li>
                        <li>AI Studio Settings 또는 Vercel/Cloud Run 환경 변수에 다음 키를 등록합니다:
                          <div className="mt-1.5 p-2 bg-black/60 rounded-xs font-mono text-[10px] text-blue-300 space-y-0.5">
                            <div>RESEND_API_KEY=re_123456789_abcdef...</div>
                            <div>RESEND_FROM_EMAIL=TOPBUILD Group &lt;info@topbuildgroup.ca&gt;</div>
                          </div>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>

                {/* GitHub & Continuous Deployment */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Github className="w-5 h-5 text-[#111111]" />
                      <h3 className="text-sm font-bold text-neutral-900">GitHub Repository & Vercel / Firebase Sync</h3>
                    </div>

                    <button
                      onClick={handleDownloadJSON}
                      className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-bold px-3.5 py-1.5 rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export siteData.json</span>
                    </button>
                  </div>

                  <div className="text-xs text-neutral-700 space-y-3 leading-relaxed">
                    <div className="bg-white p-3.5 border border-neutral-200 rounded-sm space-y-2">
                      <span className="font-bold text-neutral-900 block">1. Commit Changes to GitHub:</span>
                      <p>
                        Click <strong>Export JSON</strong> above to download the current site configuration, or copy the updated code to push directly to your GitHub repository.
                      </p>
                    </div>

                    <div className="bg-white p-3.5 border border-neutral-200 rounded-sm space-y-2">
                      <span className="font-bold text-neutral-900 block">2. Deploy on Vercel:</span>
                      <p>
                        Connect your GitHub repository to Vercel. With Vite/React default settings, Vercel will automatically build and deploy every push to production in seconds.
                      </p>
                    </div>

                    <div className="bg-white p-3.5 border border-neutral-200 rounded-sm space-y-2">
                      <span className="font-bold text-neutral-900 block">3. Deploy on Firebase Hosting:</span>
                      <p>
                        Run <code className="bg-neutral-100 px-1 py-0.5 rounded-sm font-mono">npm run build</code> and <code className="bg-neutral-100 px-1 py-0.5 rounded-sm font-mono">firebase deploy --only hosting</code> to push the production build directly to your Firebase project.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

          </main>
        </div>
      </div>

      {/* JSON Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm w-full max-w-2xl p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-lg font-bold text-[#111111]">Import Site Configuration JSON</h3>
              <button onClick={() => setShowImportModal(false)} className="p-1 text-neutral-400 hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-neutral-600">
              Paste the contents of a previously exported <code className="font-mono bg-neutral-100 px-1">siteData.json</code> file below to restore or migrate all content and photos.
            </p>

            <textarea
              rows={10}
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Paste JSON here..."
              className="w-full text-xs font-mono bg-neutral-50 border border-neutral-300 rounded-sm p-3 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-[#111111] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImportSubmit}
                className="bg-[#111111] hover:bg-[#F26B21] text-white px-6 py-2.5 rounded-sm text-xs font-bold transition-colors cursor-pointer"
              >
                Apply Imported JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
