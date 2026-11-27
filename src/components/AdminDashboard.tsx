import React, { useState, useEffect } from 'react';
import { useSiteContent, INITIAL_CMS_NAV_ITEMS, INITIAL_SERVICES } from '../context/SiteContentContext';
import { NavPage, Project, HeroSlide, ServiceItem, IndustryItem, CmsNavItem } from '../types';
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
  Timer,
  Sliders,
  Instagram, 
  Facebook, 
  ShieldCheck, 
  HardHat, 
  Hammer,
  ClipboardCheck,
  Wrench,
  Paintbrush,
  Ruler,
  Factory,
  Store,
  Eye, 
  EyeOff,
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
  ArrowUp,
  ArrowDown,
  Send,
  Settings
} from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: NavPage) => void;
}

type AdminTab = 'home' | 'hero' | 'projects' | 'services' | 'industries' | 'about' | 'contact' | 'branding' | 'email_templates' | 'storage_deploy';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const {
    content,
    updateCompany,
    updateHeroSlides,
    updateHeroSlideshowInterval,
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
    updateProjectsCopy,
    updateContactCopy,
    updateCmsNavItems,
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
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [resetConfirmText, setResetConfirmText] = useState<string>('');
  const [showCmsNavModal, setShowCmsNavModal] = useState<boolean>(false);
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
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [newGalleryPhotoUrl, setNewGalleryPhotoUrl] = useState<string>('');
  const [newCategoryInput, setNewCategoryInput] = useState<string>('');
  const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
  const [editingCategoryValue, setEditingCategoryValue] = useState<string>('');

  // Cloudflare R2 Connection State
  const [r2ConfigStatus, setR2ConfigStatus] = useState<{
    configured: boolean;
    bucket: string;
    publicDomain: string;
    hasAccountId?: boolean;
    hasAccessKey?: boolean;
    hasSecretKey?: boolean;
    maskedAccountId?: string;
    maskedAccessKey?: string;
    testConnection?: { success: boolean; message: string };
  } | null>(null);

  // Resend Email Connection State
  const [emailConfigStatus, setEmailConfigStatus] = useState<{
    configured: boolean;
    fromEmail: string;
    recipientEmail: string;
    hasApiKey: boolean;
    maskedApiKey?: string;
    message: string;
  } | null>(null);

  const checkStatuses = () => {
    fetch('/api/r2/status')
      .then((res) => {
        if (!res.ok) return null;
        return res.json().catch(() => null);
      })
      .then((data) => {
        if (data && typeof data === 'object' && typeof data.configured === 'boolean') {
          setR2ConfigStatus(data);
        }
      })
      .catch(() => {});

    fetch('/api/email/status')
      .then((res) => {
        if (!res.ok) return null;
        return res.json().catch(() => null);
      })
      .then((data) => {
        if (data && typeof data === 'object' && typeof data.configured === 'boolean') {
          setEmailConfigStatus(data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    checkStatuses();
    const interval = setInterval(checkStatuses, 15000);
    return () => clearInterval(interval);
  }, [activeTab]);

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
      setResetSuccess(res.message || '등록된 관리자 이메일(info@topbuildgroup.ca)로 6자리 보안 인증 코드가 발송되었습니다. 메일 수신함을 확인해주세요.');
      setResetCode('');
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

  // Cloudflare R2 Credentials Cloud Sync State
  const [r2AccountIdInput, setR2AccountIdInput] = useState<string>(content.storageSettings?.cloudflareAccountId || '');
  const [r2AccessKeyInput, setR2AccessKeyInput] = useState<string>(content.storageSettings?.cloudflareAccessKeyId || '');
  const [r2SecretKeyInput, setR2SecretKeyInput] = useState<string>(content.storageSettings?.cloudflareSecretAccessKey || '');
  const [r2BucketInput, setR2BucketInput] = useState<string>(content.storageSettings?.cloudflareBucketName || 'topbuild-images');
  const [r2DomainInput, setR2DomainInput] = useState<string>(
    content.storageSettings?.cloudflareR2Domain || 'https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev'
  );
  const [isSavingR2Creds, setIsSavingR2Creds] = useState<boolean>(false);
  const [r2CredsFeedback, setR2CredsFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [showR2Secret, setShowR2Secret] = useState<boolean>(false);

  useEffect(() => {
    if (content.storageSettings) {
      if (content.storageSettings.cloudflareAccountId && !r2AccountIdInput) {
        setR2AccountIdInput(content.storageSettings.cloudflareAccountId);
      }
      if (content.storageSettings.cloudflareAccessKeyId && !r2AccessKeyInput) {
        setR2AccessKeyInput(content.storageSettings.cloudflareAccessKeyId);
      }
      if (content.storageSettings.cloudflareSecretAccessKey && !r2SecretKeyInput) {
        setR2SecretKeyInput(content.storageSettings.cloudflareSecretAccessKey);
      }
      if (content.storageSettings.cloudflareBucketName) {
        setR2BucketInput(content.storageSettings.cloudflareBucketName);
      }
      if (content.storageSettings.cloudflareR2Domain) {
        setR2DomainInput(content.storageSettings.cloudflareR2Domain);
      }
    }
  }, [content.storageSettings]);

  const handleSaveR2Credentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setR2CredsFeedback(null);

    const cleanAccountId = r2AccountIdInput.trim();
    const cleanAccessKey = r2AccessKeyInput.trim();
    const cleanSecretKey = r2SecretKeyInput.trim();
    const cleanBucket = (r2BucketInput.trim() || 'topbuild-images');
    const cleanDomain = (r2DomainInput.trim() || 'https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev');

    if (!cleanAccountId || !cleanAccessKey || !cleanSecretKey) {
      setR2CredsFeedback({
        success: false,
        message: 'Account ID, Access Key ID, Secret Key를 모두 입력해주세요.'
      });
      return;
    }

    if (cleanAccountId.includes('@')) {
      setR2CredsFeedback({
        success: false,
        message: '⚠️ Cloudflare Account ID는 이메일 주소(예: gmail)가 아닙니다. Cloudflare 메인 우측 하단의 32자리 Account ID(예: 7ddd91a1aa92ed5885b6a13020171cd3)를 입력해주세요.'
      });
      return;
    }

    if (cleanAccessKey.includes('@')) {
      setR2CredsFeedback({
        success: false,
        message: '⚠️ R2 Access Key ID 칸에 브라우저 자동완성으로 이메일 주소가 들어갔습니다. 이메일을 지우고 Cloudflare R2 API 토큰의 Access Key ID를 입력해주세요.'
      });
      return;
    }

    setIsSavingR2Creds(true);
    try {
      const nextStorageSettings = {
        ...content.storageSettings,
        cloudflareAccountId: cleanAccountId,
        cloudflareAccessKeyId: cleanAccessKey,
        cloudflareSecretAccessKey: cleanSecretKey,
        cloudflareBucketName: cleanBucket,
        cloudflareR2Domain: cleanDomain,
      };

      // 1. Immediately update context & permanent Firestore storage with the exact new object
      updateStorageSettings(nextStorageSettings);
      await saveToFirestore({
        ...content,
        storageSettings: nextStorageSettings,
        lastUpdated: new Date().toISOString()
      });

      // 2. Also inform server if running on full-stack backend
      try {
        await fetch('/api/r2/save-credentials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accountId: cleanAccountId,
            accessKeyId: cleanAccessKey,
            secretAccessKey: cleanSecretKey,
            bucket: cleanBucket,
            publicDomain: cleanDomain
          })
        });
      } catch (_) {}

      checkStatuses();
      setR2CredsFeedback({
        success: true,
        message: '✅ Cloudflare R2 자격 증명이 영구 저장(Firestore Cloud 영구 동기화)되었습니다! 다시 로그인하셔도 자동으로 유지됩니다.'
      });
      triggerSaveNotification('Cloudflare R2 클라우드 자격증명이 영구 동기화되었습니다.');
    } catch (err: any) {
      setR2CredsFeedback({
        success: false,
        message: `저장 실패: ${err.message || String(err)}`
      });
    } finally {
      setIsSavingR2Creds(false);
    }
  };

  // Resend Credentials Cloud Sync State
  const [resendApiKeyInput, setResendApiKeyInput] = useState<string>(content.emailTemplates?.resendApiKey || '');
  const [resendFromEmailInput, setResendFromEmailInput] = useState<string>(content.emailTemplates?.resendFromEmail || 'TOPBUILD Group <info@topbuildgroup.ca>');
  const [isSavingResendCreds, setIsSavingResendCreds] = useState<boolean>(false);
  const [resendCredsFeedback, setResendCredsFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [showResendKey, setShowResendKey] = useState<boolean>(false);

  useEffect(() => {
    if (content.emailTemplates) {
      if (content.emailTemplates.resendApiKey && !resendApiKeyInput) {
        setResendApiKeyInput(content.emailTemplates.resendApiKey);
      }
      if (content.emailTemplates.resendFromEmail && !resendFromEmailInput) {
        setResendFromEmailInput(content.emailTemplates.resendFromEmail);
      }
    }
  }, [content.emailTemplates]);

  const handleSaveResendCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setResendCredsFeedback(null);

    const cleanApiKey = resendApiKeyInput.trim();
    const cleanFromEmail = (resendFromEmailInput.trim() || 'TOPBUILD Group <info@topbuildgroup.ca>');

    if (!cleanApiKey) {
      setResendCredsFeedback({
        success: false,
        message: 'Resend API Key (re_...)를 입력해주세요.'
      });
      return;
    }

    setIsSavingResendCreds(true);
    try {
      const nextEmailTemplates = {
        ...content.emailTemplates,
        resendApiKey: cleanApiKey,
        resendFromEmail: cleanFromEmail
      };

      // 1. Immediately update context & permanent Firestore storage with exact new object
      updateEmailTemplates(nextEmailTemplates);
      await saveToFirestore({
        ...content,
        emailTemplates: nextEmailTemplates,
        lastUpdated: new Date().toISOString()
      });

      // 2. Also inform server if running on full-stack backend
      try {
        await fetch('/api/email/save-credentials', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            apiKey: cleanApiKey,
            fromEmail: cleanFromEmail
          })
        });
      } catch (_) {}

      checkStatuses();
      setResendCredsFeedback({
        success: true,
        message: '✅ Resend API 자격 증명이 영구 저장(Firestore Cloud 영구 동기화)되었습니다! 다시 로그인하셔도 자동으로 유지됩니다.'
      });
      triggerSaveNotification('Resend 이메일 클라우드 자격증명이 영구 동기화되었습니다.');
    } catch (err: any) {
      setResendCredsFeedback({
        success: false,
        message: `저장 실패: ${err.message || String(err)}`
      });
    } finally {
      setIsSavingResendCreds(false);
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
      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data) {
        setTestEmailFeedback({
          success: false,
          message:
            data?.error ||
            data?.message ||
            (res.status === 404 || res.status === 405
              ? '이메일 발송 API(/api/email/test) 응답이 비어 있습니다. Vercel 또는 서버 배포 설정을 확인해주세요.'
              : `서버 오류 (HTTP ${res.status}): 응답을 처리할 수 없습니다.`)
        });
        return;
      }

      setTestEmailFeedback({
        success: Boolean(data.success),
        message: data.message || (data.success ? '테스트 이메일이 발송되었습니다!' : (data.reason || '발송에 실패했습니다.'))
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
                setResetConfirmText('');
                setShowResetModal(true);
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
            <div className="px-3 py-2 flex items-center justify-between border-b border-neutral-100 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                CMS Sections
              </span>
              <button
                type="button"
                onClick={() => setShowCmsNavModal(true)}
                className="text-[11px] font-bold text-[#F26B21] hover:text-[#d95a18] flex items-center gap-1 hover:underline cursor-pointer"
                title="CMS 메뉴 순서 및 문구 설정"
              >
                <Settings className="w-3 h-3" />
                <span>메뉴 설정</span>
              </button>
            </div>

            {((content.cmsNavItems && content.cmsNavItems.length > 0)
              ? content.cmsNavItems
              : INITIAL_CMS_NAV_ITEMS
            ).map((item) => {
              const tabId = item.id as AdminTab;
              let count: number | undefined = undefined;
              if (item.id === 'hero') count = content.heroSlides.length;
              if (item.id === 'projects') count = content.projects.length;
              if (item.id === 'services') count = content.services.length;
              if (item.id === 'industries') count = content.industries.length;

              const isStorage = item.id === 'storage_deploy';
              const isActive = activeTab === tabId;

              const getIcon = () => {
                switch (item.id) {
                  case 'home': return <Home className="w-4 h-4 text-[#F26B21]" />;
                  case 'hero': return <ImageIcon className="w-4 h-4 text-[#F26B21]" />;
                  case 'about': return <FileText className="w-4 h-4 text-[#F26B21]" />;
                  case 'projects': return <Briefcase className="w-4 h-4 text-[#F26B21]" />;
                  case 'services': return <HardHat className="w-4 h-4 text-[#F26B21]" />;
                  case 'industries': return <Layers className="w-4 h-4 text-[#F26B21]" />;
                  case 'contact': return <Mail className="w-4 h-4 text-[#F26B21]" />;
                  case 'branding': return <Building2 className="w-4 h-4 text-[#F26B21]" />;
                  case 'email_templates': return <Mail className="w-4 h-4 text-[#F26B21]" />;
                  case 'storage_deploy': return <Cloud className="w-4 h-4 text-[#F26B21]" />;
                  default: return <Settings className="w-4 h-4 text-[#F26B21]" />;
                }
              };

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(tabId)}
                  className={`w-full text-left px-3 py-2.5 rounded-sm text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? isStorage ? 'bg-[#F26B21] text-white' : 'bg-[#111111] text-white'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    {getIcon()}
                    <span className="truncate">{item.label}</span>
                  </div>
                  {count !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono shrink-0 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
                    }`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서비스 상단 카테고리 태그 (Eyebrow)</label>
                        <input
                          type="text"
                          value={content.homeCopy.servicesEyebrow ?? 'CAPABILITIES'}
                          onChange={(e) => {
                            updateHomeCopy({ servicesEyebrow: e.target.value });
                            triggerSaveNotification();
                          }}
                          placeholder="CAPABILITIES"
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서비스 섹션 메인 제목 (Title)</label>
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

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서비스 섹션 부제목 및 설명 (Subtitle)</label>
                        <input
                          type="text"
                          value={content.homeCopy.servicesSubtitle || 'Commercial renovations and tenant improvements delivered with quality workmanship, reliable coordination, and attention to detail.'}
                          onChange={(e) => {
                            updateHomeCopy({ servicesSubtitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">서비스 카드 버튼 문구 (CTA)</label>
                        <input
                          type="text"
                          value={content.homeCopy.servicesCardCtaText ?? 'Learn More'}
                          onChange={(e) => {
                            updateHomeCopy({ servicesCardCtaText: e.target.value });
                            triggerSaveNotification();
                          }}
                          placeholder="Learn More"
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
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">산업 분야 섹션 부제목</label>
                        <input
                          type="text"
                          value={content.homeCopy.industriesSubtitle || 'Select an industry below to view code standards, mechanical requirements, and commercial execution details.'}
                          onChange={(e) => {
                            updateHomeCopy({ industriesSubtitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Dedicated Home Service Cards Section */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-200 pb-3 gap-2">
                      <div>
                        <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#F26B21]" />
                          3. 메인 화면 4대 핵심 서비스 카드 문구 및 설명 개별 편집 (Home Service Cards)
                        </span>
                        <p className="text-[11px] text-neutral-500 mt-0.5">
                          홈페이지 메인 화면에 노출되는 4개 서비스 카드(General Contracting, Tenant Improvements, Commercial Renovations, Project Management)의 제목, 설명문, 아이콘을 서비스 상세 페이지와 독립적으로 직접 수정할 수 있습니다.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            const currentCards = content.homeCopy.homeServiceCards && content.homeCopy.homeServiceCards.length > 0
                              ? [...content.homeCopy.homeServiceCards]
                              : [
                                  {
                                    id: 'general-contracting',
                                    title: 'General Contracting',
                                    description: 'End-to-end commercial construction delivered with quality, accountability, and attention to detail.',
                                    icon: 'HardHat',
                                  },
                                  {
                                    id: 'tenant-improvements',
                                    title: 'Tenant Improvements',
                                    description: 'Transforming commercial interiors into functional, modern spaces with minimal disruption.',
                                    icon: 'Building2',
                                  },
                                  {
                                    id: 'commercial-renovations',
                                    title: 'Commercial Renovations',
                                    description: 'Revitalizing commercial properties through thoughtful renovations and quality craftsmanship.',
                                    icon: 'Hammer',
                                  },
                                  {
                                    id: 'project-management',
                                    title: 'Project Management',
                                    description: 'Keeping projects organized, on schedule, and on budget through every phase of construction.',
                                    icon: 'ClipboardCheck',
                                  },
                                ];
                            const newCard = {
                              id: `card-${Date.now()}`,
                              title: 'New Service Card',
                              description: 'Dedicated commercial construction services delivered with quality workmanship and accountability.',
                              icon: 'HardHat',
                            };
                            updateHomeCopy({ homeServiceCards: [...currentCards, newCard] });
                            triggerSaveNotification('메인 화면 서비스 카드가 추가되었습니다.');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-white bg-[#F26B21] hover:bg-[#d95a16] rounded-sm transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          카드 추가
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('메인 화면 4대 서비스 카드를 기본 문구로 복원하시겠습니까?')) {
                              updateHomeCopy({
                                homeServiceCards: [
                                  {
                                    id: 'general-contracting',
                                    title: 'General Contracting',
                                    description: 'End-to-end commercial construction delivered with quality, accountability, and attention to detail.',
                                    icon: 'HardHat',
                                  },
                                  {
                                    id: 'tenant-improvements',
                                    title: 'Tenant Improvements',
                                    description: 'Transforming commercial interiors into functional, modern spaces with minimal disruption.',
                                    icon: 'Building2',
                                  },
                                  {
                                    id: 'commercial-renovations',
                                    title: 'Commercial Renovations',
                                    description: 'Revitalizing commercial properties through thoughtful renovations and quality craftsmanship.',
                                    icon: 'Hammer',
                                  },
                                  {
                                    id: 'project-management',
                                    title: 'Project Management',
                                    description: 'Keeping projects organized, on schedule, and on budget through every phase of construction.',
                                    icon: 'ClipboardCheck',
                                  },
                                ]
                              });
                              triggerSaveNotification('메인 화면 카드 문구가 기본값으로 복원되었습니다.');
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-neutral-600 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-sm transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          기본 문구 복원
                        </button>
                      </div>
                    </div>

                    {/* Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {((content.homeCopy.homeServiceCards && content.homeCopy.homeServiceCards.length > 0)
                        ? content.homeCopy.homeServiceCards
                        : [
                            {
                              id: 'general-contracting',
                              title: 'General Contracting',
                              description: 'End-to-end commercial construction delivered with quality, accountability, and attention to detail.',
                              icon: 'HardHat',
                            },
                            {
                              id: 'tenant-improvements',
                              title: 'Tenant Improvements',
                              description: 'Transforming commercial interiors into functional, modern spaces with minimal disruption.',
                              icon: 'Building2',
                            },
                            {
                              id: 'commercial-renovations',
                              title: 'Commercial Renovations',
                              description: 'Revitalizing commercial properties through thoughtful renovations and quality craftsmanship.',
                              icon: 'Hammer',
                            },
                            {
                              id: 'project-management',
                              title: 'Project Management',
                              description: 'Keeping projects organized, on schedule, and on budget through every phase of construction.',
                              icon: 'ClipboardCheck',
                            },
                          ]
                      ).map((card, idx, arr) => {
                        const availableIcons = [
                          { id: 'HardHat', label: 'HardHat (안전모)' },
                          { id: 'Building2', label: 'Building2 (빌딩)' },
                          { id: 'Hammer', label: 'Hammer (망치)' },
                          { id: 'ClipboardCheck', label: 'ClipboardCheck (체크보드)' },
                          { id: 'Wrench', label: 'Wrench (렌치)' },
                          { id: 'Paintbrush', label: 'Paintbrush (페인트)' },
                          { id: 'Ruler', label: 'Ruler (자)' },
                          { id: 'ShieldCheck', label: 'ShieldCheck (방패)' },
                          { id: 'Layers', label: 'Layers (레이어)' },
                          { id: 'Factory', label: 'Factory (공장)' },
                          { id: 'Store', label: 'Store (상가)' },
                          { id: 'Briefcase', label: 'Briefcase (서류가방)' },
                        ];

                        return (
                          <div key={card.id || idx} className="p-4 bg-white border border-neutral-200 rounded-sm space-y-3 relative hover:border-[#F26B21]/50 transition-colors">
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#F26B21] text-white text-[11px] font-bold flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <span className="text-xs font-bold text-neutral-900">
                                  {card.title || `Card ${idx + 1}`}
                                </span>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => {
                                    if (idx === 0) return;
                                    const next = [...arr];
                                    const temp = next[idx - 1];
                                    next[idx - 1] = next[idx];
                                    next[idx] = temp;
                                    updateHomeCopy({ homeServiceCards: next });
                                    triggerSaveNotification();
                                  }}
                                  className="p-1 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-100 rounded-sm"
                                  title="위로 이동"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === arr.length - 1}
                                  onClick={() => {
                                    if (idx === arr.length - 1) return;
                                    const next = [...arr];
                                    const temp = next[idx + 1];
                                    next[idx + 1] = next[idx];
                                    next[idx] = temp;
                                    updateHomeCopy({ homeServiceCards: next });
                                    triggerSaveNotification();
                                  }}
                                  className="p-1 text-neutral-400 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-100 rounded-sm"
                                  title="아래로 이동"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (arr.length <= 1) {
                                      alert('최소 1개 이상의 서비스 카드가 유지되어야 합니다.');
                                      return;
                                    }
                                    if (window.confirm(`'${card.title}' 카드를 삭제하시겠습니까?`)) {
                                      const next = arr.filter((_, i) => i !== idx);
                                      updateHomeCopy({ homeServiceCards: next });
                                      triggerSaveNotification('카드가 삭제되었습니다.');
                                    }
                                  }}
                                  className="p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-sm"
                                  title="카드 삭제"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                                  카드 제목 (Card Title)
                                </label>
                                <input
                                  type="text"
                                  value={card.title}
                                  onChange={(e) => {
                                    const next = [...arr];
                                    next[idx] = { ...next[idx], title: e.target.value };
                                    updateHomeCopy({ homeServiceCards: next });
                                    triggerSaveNotification();
                                  }}
                                  placeholder="e.g. General Contracting"
                                  className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                                />
                              </div>

                              <div>
                                <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                                  아이콘 (Card Icon)
                                </label>
                                <select
                                  value={card.icon || 'HardHat'}
                                  onChange={(e) => {
                                    const next = [...arr];
                                    next[idx] = { ...next[idx], icon: e.target.value };
                                    updateHomeCopy({ homeServiceCards: next });
                                    triggerSaveNotification();
                                  }}
                                  className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                                >
                                  {availableIcons.map((ic) => (
                                    <option key={ic.id} value={ic.id}>
                                      {ic.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="text-[11px] font-bold text-neutral-700 block mb-1">
                                메인화면 카드 설명 문구 (Card Description)
                              </label>
                              <textarea
                                rows={2}
                                value={card.description}
                                onChange={(e) => {
                                  const next = [...arr];
                                  next[idx] = { ...next[idx], description: e.target.value };
                                  updateHomeCopy({ homeServiceCards: next });
                                  triggerSaveNotification();
                                }}
                                placeholder="메인 화면 카드에 표시되는 설명 문구입니다."
                                className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* About Preview on Homepage */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-900 block">4. 홈 화면 내 회사 소개 미리보기 (About TopBuild Construction Section)</span>
                      <span className="text-[11px] text-neutral-500">메인 화면 회사 소개 및 대표 이미지 설정</span>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">상단 카테고리 태그 문구</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewEyebrow || 'ABOUT TOPBUILD CONSTRUCTION'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewEyebrow: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">소개 메인 타이틀</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewTitle || 'Craftsmanship, Transparency & Calgary Reliability'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">소개 본문 첫 번째 단락 (Paragraph 1)</label>
                        <textarea
                          rows={3}
                          value={content.homeCopy.aboutPreviewText1 || ''}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewText1: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">소개 본문 두 번째 단락 (Paragraph 2)</label>
                        <textarea
                          rows={3}
                          value={content.homeCopy.aboutPreviewText2 || ''}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewText2: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">사진 하단 강조 뱃지 문구</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewBadge || 'Calgary Commercial Builder • Quality Guaranteed'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewBadge: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">버튼 텍스트 (CTA Button)</label>
                        <input
                          type="text"
                          value={content.homeCopy.aboutPreviewCtaText || 'Learn More'}
                          onChange={(e) => {
                            updateHomeCopy({ aboutPreviewCtaText: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div className="sm:col-span-2 pt-2 border-t border-neutral-200">
                        <CloudflareImageUploader
                          label="소개 섹션 우측 대표 사진 (About Section Image)"
                          recommendedSize="1600x1200 (4:3 WebP)"
                          imageType="about"
                          value={content.homeCopy.aboutPreviewImage || ''}
                          onChange={(url) => {
                            updateHomeCopy({ aboutPreviewImage: url });
                            triggerSaveNotification('소개 대표 사진이 변경되었습니다');
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact CTA Section */}
                  <div className="p-4 bg-neutral-50 border border-neutral-200 rounded-sm space-y-3">
                    <span className="text-xs font-bold text-neutral-900 block">5. 홈 화면 하단 상담 및 견적 신청 배너 (Contact CTA Section)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">CTA 배너 타이틀</label>
                        <input
                          type="text"
                          value={content.homeCopy.ctaTitle || 'Ready to Build Your Next Commercial Space?'}
                          onChange={(e) => {
                            updateHomeCopy({ ctaTitle: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-neutral-700 block mb-1">CTA 배너 설명 문구</label>
                        <input
                          type="text"
                          value={content.homeCopy.ctaSubtitle || 'Connect with our Calgary pre-construction and estimating team to discuss your project scope, budget models, or drawing reviews.'}
                          onChange={(e) => {
                            updateHomeCopy({ ctaSubtitle: e.target.value });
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
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-8 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <Timer className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">히어로 슬라이드쇼 전환 주기 설정 (Hero Slideshow Timing)</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1">
                    메인 화면 최상단 전체화면 배경 슬라이드쇼가 몇 초마다 자동으로 다음 프로젝트 사진으로 전환될지 설정합니다.
                  </p>
                </div>

                {/* Notice Box: Source of Hero Photos */}
                <div className="p-4 bg-orange-50/70 border border-orange-200 rounded-sm flex items-start gap-3 text-xs">
                  <Sparkles className="w-4 h-4 text-[#F26B21] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-neutral-900">
                      💡 히어로 슬라이드쇼 사진 등록 및 관리 안내
                    </p>
                    <p className="text-neutral-700 leading-relaxed">
                      히어로 배경 사진은 별도로 업로드하지 않고, <strong>[프로젝트 포트폴리오]</strong> 탭에서 각 프로젝트를 등록/수정할 때 <strong>"메인 히어로 슬라이드쇼에 이 프로젝트 커버 사진 사용"</strong>을 체크하여 지정합니다.
                    </p>
                  </div>
                </div>

                {/* Slideshow Interval Controls */}
                <div className="p-6 bg-neutral-50 border border-neutral-200 rounded-sm space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <label className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#F26B21]" />
                        <span>슬라이드 자동 전환 시간 (초 단위)</span>
                      </label>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        슬라이드가 화면에 머무르는 시간을 2.0초부터 30.0초까지 자유롭게 조절할 수 있습니다.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <input
                          type="number"
                          min={2}
                          max={30}
                          step={0.5}
                          value={content.heroSlideshowInterval ?? 5.5}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) {
                              updateHeroSlideshowInterval(val);
                              triggerSaveNotification(`전환 주기가 ${val}초로 설정되었습니다.`);
                            }
                          }}
                          className="w-24 text-center font-bold text-base bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral-400 pointer-events-none">
                          초
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Slider Control */}
                  <div className="space-y-2">
                    <input
                      type="range"
                      min={2}
                      max={20}
                      step={0.5}
                      value={content.heroSlideshowInterval ?? 5.5}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        updateHeroSlideshowInterval(val);
                        triggerSaveNotification(`전환 주기: ${val}초`);
                      }}
                      className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#F26B21]"
                    />
                    <div className="flex justify-between text-[11px] font-medium text-neutral-400">
                      <span>2.0초 (빠름)</span>
                      <span>5.5초 (추천 표준)</span>
                      <span>10.0초 (여유로움)</span>
                      <span>20.0초 (느림)</span>
                    </div>
                  </div>

                  {/* Quick Preset Buttons */}
                  <div className="space-y-2 pt-2 border-t border-neutral-200">
                    <span className="text-xs font-bold text-neutral-700 block">추천 프리셋 (Quick Presets)</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: '3.0초 (빠른 회전)', value: 3.0 },
                        { label: '4.0초 (동적)', value: 4.0 },
                        { label: '5.5초 (기본 추천)', value: 5.5 },
                        { label: '7.0초 (표준)', value: 7.0 },
                        { label: '10.0초 (여유로움)', value: 10.0 },
                        { label: '15.0초 (느긋함)', value: 15.0 },
                      ].map((preset) => {
                        const isSelected = (content.heroSlideshowInterval ?? 5.5) === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => {
                              updateHeroSlideshowInterval(preset.value);
                              triggerSaveNotification(`전환 주기가 ${preset.value}초로 변경되었습니다.`);
                            }}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-sm border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#111111] text-white border-[#111111] shadow-xs'
                                : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#F26B21] hover:text-[#F26B21]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Currently Active Hero Slides from Projects */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-3">
                    <div>
                      <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                        <Flame className="w-4 h-4 text-[#F26B21]" />
                        <span>현재 히어로 슬라이드쇼에 노출 중인 프로젝트 ({content.projects.filter((p) => p.useInHeroSlideshow).length}개 활성)</span>
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        각 프로젝트의 커버 사진(Cover Photo)이 슬라이드로 사용됩니다. 아래 토글을 눌러 바로 켜거나 끌 수 있습니다.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-bold text-[#F26B21] hover:text-[#d95a18] flex items-center gap-1 cursor-pointer"
                    >
                      <span>프로젝트 포트폴리오 관리 이동</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {content.projects.map((proj) => {
                      const isActive = !!proj.useInHeroSlideshow;
                      return (
                        <div
                          key={proj.id}
                          className={`p-3 rounded-sm border transition-all ${
                            isActive
                              ? 'bg-orange-50/40 border-orange-300 shadow-xs'
                              : 'bg-neutral-50 border-neutral-200 opacity-75'
                          }`}
                        >
                          <div className="relative aspect-[16/10] bg-neutral-900 rounded-xs overflow-hidden mb-2">
                            <img
                              src={proj.heroImage || undefined}
                              alt={proj.title}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-1.5 left-1.5 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-xs backdrop-blur-xs">
                              {proj.category}
                            </div>
                            <div className={`absolute top-1.5 right-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-xs ${
                              isActive ? 'bg-[#F26B21] text-white' : 'bg-neutral-800 text-neutral-300'
                            }`}>
                              {isActive ? '🔥 슬라이드쇼 노출' : '미노출'}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-neutral-900 truncate" title={proj.title}>
                              {proj.title}
                            </h4>
                            <p className="text-[11px] text-neutral-500 truncate">{proj.location}</p>
                          </div>

                          <div className="pt-2 mt-2 border-t border-neutral-200/80 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                updateProject(proj.id, { useInHeroSlideshow: !isActive });
                                triggerSaveNotification(
                                  !isActive
                                    ? `"${proj.title}" 프로젝트 커버가 히어로 슬라이드에 추가되었습니다.`
                                    : `"${proj.title}" 프로젝트가 히어로 슬라이드에서 제외되었습니다.`
                                );
                              }}
                              className={`w-full py-1 px-2 rounded-xs text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                                isActive
                                  ? 'bg-[#111111] text-white hover:bg-neutral-800'
                                  : 'bg-white border border-neutral-300 text-neutral-700 hover:border-[#F26B21] hover:text-[#F26B21]'
                              }`}
                            >
                              <span>{isActive ? '✓ 히어로 노출 중 (클릭시 해제)' : '+ 히어로 슬라이드로 사용'}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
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

                {/* PROJECT PAGE HEADER & CATEGORIES SETTINGS CARD */}
                <div className="bg-neutral-50 border border-neutral-200 rounded-sm p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#F26B21]" />
                      <h3 className="text-sm font-bold text-[#111111]">
                        Projects Page Header & Filter Categories (프로젝트 상세/목록 상단 문구 및 카테고리 관리)
                      </h3>
                    </div>
                    <span className="text-[11px] text-neutral-500 hidden sm:inline">
                      웹사이트 Projects 페이지 상단 텍스트 및 필터 버튼 수정
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="font-bold text-neutral-800 block mb-1">
                        Page Eyebrow (상단 태그)
                      </label>
                      <input
                        type="text"
                        value={content.projectsCopy?.pageEyebrow ?? 'COMMERCIAL PORTFOLIO'}
                        onChange={(e) => updateProjectsCopy({ pageEyebrow: e.target.value })}
                        className="w-full bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 font-semibold"
                        placeholder="COMMERCIAL PORTFOLIO"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="font-bold text-neutral-800 block mb-1">
                        Main Title (메인 타이틀)
                      </label>
                      <input
                        type="text"
                        value={content.projectsCopy?.pageTitle ?? 'Selected Commercial Projects'}
                        onChange={(e) => updateProjectsCopy({ pageTitle: e.target.value })}
                        className="w-full bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 font-bold"
                        placeholder="Selected Commercial Projects"
                      />
                    </div>
                  </div>

                  <div className="text-xs">
                    <label className="font-bold text-neutral-800 block mb-1">
                      Page Subtitle / Description (페이지 설명 문구)
                    </label>
                    <textarea
                      rows={2}
                      value={content.projectsCopy?.pageSubtitle ?? 'Explore our portfolio of completed tenant fit-outs, industrial facilities, retail flagship stores, and commercial transformations across Calgary.'}
                      onChange={(e) => updateProjectsCopy({ pageSubtitle: e.target.value })}
                      className="w-full bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 resize-none leading-relaxed"
                      placeholder="Explore our portfolio of completed tenant fit-outs..."
                    />
                  </div>

                  {/* Filter Categories Management */}
                  <div className="pt-3 border-t border-neutral-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <label className="font-bold text-neutral-800 text-xs block">
                          Project Filter Categories (카테고리 탭 목록)
                        </label>
                        <p className="text-[11px] text-neutral-500">
                          프로젝트 필터 탭에 표시될 카테고리를 추가, 삭제, 수정할 수 있습니다.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateProjectsCopy({
                            categories: ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial']
                          });
                          triggerSaveNotification('카테고리가 기본값으로 초기화되었습니다.');
                        }}
                        className="text-[11px] text-neutral-500 hover:text-[#F26B21] underline self-start sm:self-auto cursor-pointer"
                      >
                        기본 카테고리로 초기화
                      </button>
                    </div>

                    {/* Current Category Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      {(content.projectsCopy?.categories || ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial']).map((cat, idx, arr) => {
                        const isEditingThis = editingCategoryIndex === idx;
                        return (
                          <div
                            key={idx}
                            className="bg-white border border-neutral-300 rounded-sm px-2.5 py-1.5 flex items-center gap-1.5 shadow-2xs text-xs"
                          >
                            {isEditingThis ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingCategoryValue}
                                  onChange={(e) => setEditingCategoryValue(e.target.value)}
                                  className="w-28 text-xs bg-neutral-50 border border-neutral-400 rounded-xs px-1.5 py-0.5"
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      if (editingCategoryValue.trim()) {
                                        const newCats = [...arr];
                                        newCats[idx] = editingCategoryValue.trim();
                                        updateProjectsCopy({ categories: newCats });
                                        setEditingCategoryIndex(null);
                                      }
                                    } else if (e.key === 'Escape') {
                                      setEditingCategoryIndex(null);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (editingCategoryValue.trim()) {
                                      const newCats = [...arr];
                                      newCats[idx] = editingCategoryValue.trim();
                                      updateProjectsCopy({ categories: newCats });
                                      setEditingCategoryIndex(null);
                                    }
                                  }}
                                  className="text-emerald-600 hover:text-emerald-700 p-0.5"
                                  title="Save"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingCategoryIndex(null)}
                                  className="text-neutral-400 hover:text-neutral-600 p-0.5"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="font-semibold text-neutral-800">{cat}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCategoryIndex(idx);
                                    setEditingCategoryValue(cat);
                                  }}
                                  className="text-neutral-400 hover:text-neutral-700 p-0.5"
                                  title="Rename category"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                                {idx > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newCats = [...arr];
                                      const temp = newCats[idx - 1];
                                      newCats[idx - 1] = newCats[idx];
                                      newCats[idx] = temp;
                                      updateProjectsCopy({ categories: newCats });
                                    }}
                                    className="text-neutral-400 hover:text-neutral-700 px-0.5"
                                    title="Move left"
                                  >
                                    ←
                                  </button>
                                )}
                                {idx < arr.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newCats = [...arr];
                                      const temp = newCats[idx + 1];
                                      newCats[idx + 1] = newCats[idx];
                                      newCats[idx] = temp;
                                      updateProjectsCopy({ categories: newCats });
                                    }}
                                    className="text-neutral-400 hover:text-neutral-700 px-0.5"
                                    title="Move right"
                                  >
                                    →
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newCats = arr.filter((_, i) => i !== idx);
                                    updateProjectsCopy({ categories: newCats });
                                  }}
                                  className="text-neutral-400 hover:text-red-600 p-0.5"
                                  title="Delete category"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Add Category Input */}
                    <div className="flex items-center gap-2 max-w-sm pt-1">
                      <input
                        type="text"
                        value={newCategoryInput}
                        onChange={(e) => setNewCategoryInput(e.target.value)}
                        placeholder="새 카테고리 이름 (예: Healthcare)"
                        className="flex-1 bg-white border border-neutral-300 rounded-sm px-3 py-1.5 text-xs text-neutral-900"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newCategoryInput.trim()) {
                            const currentCats = content.projectsCopy?.categories || ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial'];
                            if (!currentCats.includes(newCategoryInput.trim())) {
                              updateProjectsCopy({ categories: [...currentCats, newCategoryInput.trim()] });
                            }
                            setNewCategoryInput('');
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newCategoryInput.trim()) {
                            const currentCats = content.projectsCopy?.categories || ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial'];
                            if (!currentCats.includes(newCategoryInput.trim())) {
                              updateProjectsCopy({ categories: [...currentCats, newCategoryInput.trim()] });
                            }
                            setNewCategoryInput('');
                          }
                        }}
                        className="bg-[#111111] hover:bg-[#F26B21] text-white text-xs font-bold px-3 py-1.5 rounded-sm transition-colors cursor-pointer shrink-0"
                      >
                        + 추가
                      </button>
                    </div>
                  </div>
                </div>

                {/* Projects List Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {content.projects.map((proj) => {
                    const isHeroSlide = !!proj.useInHeroSlideshow;
                    return (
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
                          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                            {isHeroSlide && (
                              <div className="bg-[#111111] text-[#F26B21] border border-[#F26B21]/50 text-[10px] font-bold px-2 py-0.5 rounded-sm shadow-xs flex items-center gap-1">
                                <Flame className="w-3 h-3 text-[#F26B21]" />
                                <span>히어로 슬라이드쇼 노출</span>
                              </div>
                            )}
                            {proj.featured && (
                              <div className="bg-[#F26B21] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
                                Featured on Home
                              </div>
                            )}
                          </div>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-[#111111]">{proj.title || '(Untitled Project)'}</h3>
                          <p className="text-xs text-neutral-500">{proj.location || 'Calgary, AB'} • {proj.sqFt || 'N/A'}</p>
                          <p className="text-xs text-neutral-600 mt-1 line-clamp-2">{proj.description}</p>
                        </div>

                        {/* Quick Hero Slideshow Toggle Bar */}
                        <div className="p-2 bg-white rounded-xs border border-neutral-200/80 flex items-center justify-between text-xs">
                          <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1">
                            <ImageIcon className="w-3 h-3 text-[#F26B21]" />
                            <span>히어로 슬라이드 사용:</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              updateProject(proj.id, { useInHeroSlideshow: !isHeroSlide });
                              triggerSaveNotification(
                                !isHeroSlide
                                  ? `"${proj.title}" 프로젝트가 히어로 슬라이드쇼에 등록되었습니다.`
                                  : `"${proj.title}" 프로젝트가 히어로 슬라이드쇼에서 제외되었습니다.`
                              );
                            }}
                            className={`px-2.5 py-0.5 text-[11px] font-bold rounded-xs transition-colors cursor-pointer ${
                              isHeroSlide
                                ? 'bg-orange-100 text-[#F26B21] border border-orange-300 hover:bg-orange-200'
                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-neutral-300'
                            }`}
                          >
                            {isHeroSlide ? '✓ 사용 중 (ON)' : '+ 미사용 (OFF)'}
                          </button>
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
                              type="button"
                              onClick={() => {
                                setProjectToDelete(proj);
                              }}
                              className="text-xs font-bold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer px-1 py-0.5"
                              title="Delete this project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Project Edit Modal */}
                {editingProject && (
                  <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-sm w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <h3 className="text-lg font-bold text-[#111111]">
                          {isCreatingProject ? 'Create New Project' : `Edit "${editingProject.title || 'Untitled Project'}"`}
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
                              className="w-full text-sm bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 cursor-pointer font-medium"
                            >
                              {Array.from(new Set([
                                ...(content.projectsCopy?.categories || ['Tenant Improvements', 'Office', 'Restaurant', 'Retail', 'Commercial Renovation', 'Industrial']),
                                editingProject.category
                              ])).filter(Boolean).map((cat) => (
                                <option key={cat} value={cat}>
                                  {cat}
                                </option>
                              ))}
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

                        {/* Project Primary Cover Photo */}
                        <div className="space-y-2">
                          <CloudflareImageUploader
                            label="Project Primary Cover Photo (Portfolio Thumbnail & Hero Slideshow)"
                            recommendedSize="1000x650 (Portfolio Card WebP)"
                            imageType="thumbnail"
                            value={editingProject.heroImage}
                            onChange={(url) => setEditingProject({ ...editingProject, heroImage: url })}
                          />

                          {/* Hero Slideshow Toggle Option */}
                          <div className="p-3.5 bg-orange-50/70 border border-orange-200 rounded-sm flex items-start gap-3">
                            <input
                              type="checkbox"
                              id="heroSlideshowCheck"
                              checked={editingProject.useInHeroSlideshow ?? false}
                              onChange={(e) => setEditingProject({ ...editingProject, useInHeroSlideshow: e.target.checked })}
                              className="w-4 h-4 text-[#F26B21] rounded-sm mt-0.5 cursor-pointer accent-[#F26B21]"
                            />
                            <div>
                              <label htmlFor="heroSlideshowCheck" className="text-xs font-bold text-neutral-900 cursor-pointer block">
                                메인 히어로 슬라이드쇼(Hero Slideshow)에 이 프로젝트 커버 사진 사용
                              </label>
                              <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
                                체크하면 웹사이트 메인 화면 최상단 전체화면 배경 슬라이드쇼에 이 프로젝트의 커버 사진과 정보가 자동으로 등록되어 순환 노출됩니다.
                              </p>
                            </div>
                          </div>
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
                          <div className="flex items-center justify-between">
                            <label className="font-bold text-neutral-800 block">
                              Project Photo Gallery ({editingProject.gallery?.length || 0} photos)
                            </label>
                            <span className="text-[11px] text-neutral-500">
                              * 사진 위 버튼을 눌러 프로젝트 커버 사진으로 지정할 수 있습니다.
                            </span>
                          </div>
                          
                          {/* Current Gallery Grid */}
                          {editingProject.gallery && editingProject.gallery.length > 0 && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {editingProject.gallery.map((imgUrl, gIdx) => {
                                const isCurrentCover = editingProject.heroImage === imgUrl;
                                return (
                                  <div key={gIdx} className={`relative aspect-[4/3] rounded-xs bg-neutral-900 border overflow-hidden group ${
                                    isCurrentCover ? 'border-[#F26B21] ring-2 ring-[#F26B21]/30' : 'border-neutral-300'
                                  }`}>
                                    <img
                                      src={imgUrl || undefined}
                                      alt={`Gallery ${gIdx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                    {isCurrentCover && (
                                      <div className="absolute top-1 left-1 bg-[#F26B21] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-xs">
                                        대표 커버
                                      </div>
                                    )}
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1.5">
                                      <div className="flex justify-end">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const updatedGallery = editingProject.gallery.filter((_, i) => i !== gIdx);
                                            setEditingProject({ ...editingProject, gallery: updatedGallery });
                                          }}
                                          className="bg-red-600 text-white p-1 rounded-xs hover:bg-red-700 transition-colors"
                                          title="Delete photo"
                                        >
                                          <Trash2 className="w-3 h-3" />
                                        </button>
                                      </div>
                                      {!isCurrentCover && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingProject({ ...editingProject, heroImage: imgUrl });
                                            triggerSaveNotification('대표 커버 사진이 변경되었습니다.');
                                          }}
                                          className="w-full bg-[#111111]/90 hover:bg-[#F26B21] text-white text-[10px] font-bold py-1 px-1.5 rounded-xs transition-colors text-center"
                                        >
                                          커버 사진으로 지정
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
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
                            className="w-4 h-4 text-[#F26B21] rounded-sm accent-[#F26B21]"
                          />
                          <label htmlFor="featuredCheck" className="text-xs font-bold text-neutral-800 cursor-pointer">
                            Feature this project on the Homepage Projects Showcase section
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-4 border-t border-neutral-200">
                        <div>
                          {!isCreatingProject && (
                            <button
                              type="button"
                              onClick={() => {
                                setProjectToDelete(editingProject);
                              }}
                              className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Delete Project</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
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
                  </div>
                )}

                {/* In-App Delete Project Confirmation Dialog (No window.confirm iframe issues) */}
                {projectToDelete && (
                  <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-sm w-full max-w-md p-6 space-y-4 shadow-2xl border border-neutral-200">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-red-100 rounded-full text-red-600">
                          <Trash2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-neutral-900">프로젝트 삭제 (Delete Project)</h3>
                          <p className="text-xs text-neutral-500">포트폴리오에서 이 프로젝트를 삭제하시겠습니까?</p>
                        </div>
                      </div>

                      <div className="p-3.5 bg-neutral-50 rounded-xs border border-neutral-200 text-xs space-y-1">
                        <p className="font-bold text-neutral-900 text-sm">
                          {projectToDelete.title || '(제목 없음 / Untitled Project)'}
                        </p>
                        <p className="text-neutral-500">
                          카테고리: {projectToDelete.category} • 위치: {projectToDelete.location || 'Calgary, AB'}
                        </p>
                        {projectToDelete.gallery && projectToDelete.gallery.length > 0 && (
                          <p className="text-[11px] text-neutral-400">
                            포함된 갤러리 사진: {projectToDelete.gallery.length}장
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setProjectToDelete(null)}
                          className="px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 rounded-sm border border-neutral-300 transition-colors cursor-pointer"
                        >
                          취소 (Cancel)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProject(projectToDelete.id);
                            if (editingProject?.id === projectToDelete.id) {
                              setEditingProject(null);
                            }
                            setProjectToDelete(null);
                            triggerSaveNotification('프로젝트가 성공적으로 삭제되었습니다 (Project deleted)');
                          }}
                          className="px-5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-sm transition-colors cursor-pointer shadow-xs"
                        >
                          삭제 확인 (Confirm Delete)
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
                <div className="border-b border-neutral-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold text-[#111111] flex items-center gap-2">
                      <span>Commercial Services Management</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-[#F26B21] font-semibold">
                        {content.services.length} Services
                      </span>
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      홈페이지의 핵심 4대 서비스 카드 및 서비스 상세 페이지의 모든 문구, 순서, 아이콘, 이미지를 자유롭게 수정하고 추가/삭제할 수 있습니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newId = `service-${Date.now()}`;
                        const newService: ServiceItem = {
                          id: newId,
                          title: 'New Commercial Service',
                          shortDescription: 'Comprehensive commercial construction solutions tailored to client specifications and safety standards.',
                          fullDescription: 'We provide specialized construction execution with dedicated project management, transparent budgeting, and rigorous quality control.',
                          image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1600&q=85',
                          icon: 'HardHat',
                          benefits: [
                            'Turnkey site management and safety compliance',
                            'Transparent line-item budgeting and trade procurement',
                            'On-time completion and rigorous inspection sign-off'
                          ]
                        };
                        updateServices([...content.services, newService]);
                        triggerSaveNotification('새로운 서비스 항목이 추가되었습니다 (New service added)');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#F26B21] hover:bg-[#d95a16] rounded-sm transition-colors cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      새 서비스 추가
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('기본 4개 서비스(General Contracting, Tenant Improvements, Commercial Renovations, Project Management) 구성으로 복원하시겠습니까?')) {
                          updateServices(INITIAL_SERVICES);
                          triggerSaveNotification('기본 서비스 구성으로 복원되었습니다 (Restored defaults)');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 rounded-sm transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      기본값 복원
                    </button>
                  </div>
                </div>

                {/* Shared Page & Section Header Settings */}
                <div className="p-4 bg-orange-50/60 border border-orange-200 rounded-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#F26B21]" />
                      서비스 섹션/페이지 상단 헤더 문구 설정 (홈페이지 & 서비스 상세 페이지 실시간 연동)
                    </span>
                    <span className="text-[11px] text-[#F26B21] font-semibold">자동 실시간 동기화</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div>
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">
                        상단 카테고리 태그 (Eyebrow)
                      </label>
                      <input
                        type="text"
                        value={content.homeCopy.servicesEyebrow ?? 'CAPABILITIES'}
                        onChange={(e) => {
                          updateHomeCopy({ servicesEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="CAPABILITIES"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">
                        메인 섹션 제목 (Main Title)
                      </label>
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
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">
                        부제목 및 설명 문구 (Subtitle & Description)
                      </label>
                      <input
                        type="text"
                        value={content.homeCopy.servicesSubtitle || 'Commercial renovations and tenant improvements delivered with quality workmanship, reliable coordination, and attention to detail.'}
                        onChange={(e) => {
                          updateHomeCopy({ servicesSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">
                        카드 바로가기 버튼 텍스트 (Card CTA Button)
                      </label>
                      <input
                        type="text"
                        value={content.homeCopy.servicesCardCtaText ?? 'Learn More'}
                        onChange={(e) => {
                          updateHomeCopy({ servicesCardCtaText: e.target.value });
                          triggerSaveNotification();
                        }}
                        placeholder="Learn More"
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* Service Cards List */}
                <div className="space-y-6">
                  {content.services.map((service, index) => {
                    const availableIcons = [
                      { id: 'HardHat', label: 'HardHat (안전모 / 종합건설)' },
                      { id: 'Building2', label: 'Building2 (빌딩 / 임대인테리어)' },
                      { id: 'Hammer', label: 'Hammer (망치 / 상업 리노베이션)' },
                      { id: 'ClipboardCheck', label: 'ClipboardCheck (체크보드 / 프로젝트 관리)' },
                      { id: 'Wrench', label: 'Wrench (렌치 / 설비 & MEP)' },
                      { id: 'Paintbrush', label: 'Paintbrush (페인트 / 인테리어 마감)' },
                      { id: 'Ruler', label: 'Ruler (자 / 설계 & 디자인빌드)' },
                      { id: 'ShieldCheck', label: 'ShieldCheck (방패 / 안전 & 품질보증)' },
                      { id: 'Layers', label: 'Layers (레이어 / 복합공사)' },
                      { id: 'Factory', label: 'Factory (공장 / 산업 & 물류)' },
                      { id: 'Store', label: 'Store (상가 / 리테일 & 매장)' },
                      { id: 'Briefcase', label: 'Briefcase (서류가방 / 총괄 매니지먼트)' },
                    ];

                    return (
                      <div key={service.id} className="p-5 border border-neutral-200 rounded-sm bg-neutral-50/70 space-y-4 hover:border-neutral-300 transition-colors">
                        <div className="flex flex-wrap items-center justify-between border-b border-neutral-200 pb-3 gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-[#F26B21] text-white text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </span>
                            <h3 className="text-base font-bold text-[#111111]">
                              {service.title || 'Untitled Service'}
                            </h3>
                            <span className="text-[11px] font-mono text-neutral-400 bg-neutral-200/60 px-1.5 py-0.5 rounded-sm">
                              ID: {service.id}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {/* Move Up */}
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => {
                                if (index === 0) return;
                                const newServices = [...content.services];
                                const temp = newServices[index - 1];
                                newServices[index - 1] = newServices[index];
                                newServices[index] = temp;
                                updateServices(newServices);
                                triggerSaveNotification('서비스 순서가 변경되었습니다 (Order moved up)');
                              }}
                              className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-200 rounded-sm transition-colors"
                              title="위로 이동"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>

                            {/* Move Down */}
                            <button
                              type="button"
                              disabled={index === content.services.length - 1}
                              onClick={() => {
                                if (index === content.services.length - 1) return;
                                const newServices = [...content.services];
                                const temp = newServices[index + 1];
                                newServices[index + 1] = newServices[index];
                                newServices[index] = temp;
                                updateServices(newServices);
                                triggerSaveNotification('서비스 순서가 변경되었습니다 (Order moved down)');
                              }}
                              className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-200 rounded-sm transition-colors"
                              title="아래로 이동"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => {
                                if (content.services.length <= 1) {
                                  alert('최소 1개 이상의 서비스 항목이 유지되어야 합니다.');
                                  return;
                                }
                                if (window.confirm(`'${service.title}' 서비스 항목을 삭제하시겠습니까?`)) {
                                  const filtered = content.services.filter((s) => s.id !== service.id);
                                  updateServices(filtered);
                                  triggerSaveNotification('서비스 항목이 삭제되었습니다 (Service deleted)');
                                }
                              }}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-sm transition-colors ml-1"
                              title="서비스 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          <div>
                            <label className="text-xs font-bold text-neutral-800 block mb-1">
                              Service Title (서비스명)
                            </label>
                            <input
                              type="text"
                              value={service.title}
                              onChange={(e) => {
                                updateService(service.id, { title: e.target.value });
                                triggerSaveNotification();
                              }}
                              placeholder="e.g. General Contracting"
                              className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-bold text-neutral-800 block mb-1">
                              Icon (표시 아이콘)
                            </label>
                            <select
                              value={service.icon || 'HardHat'}
                              onChange={(e) => {
                                updateService(service.id, { icon: e.target.value });
                                triggerSaveNotification('Service icon updated!');
                              }}
                              className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                            >
                              {availableIcons.map((ic) => (
                                <option key={ic.id} value={ic.id}>
                                  {ic.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="sm:col-span-2 md:col-span-1">
                            <CloudflareImageUploader
                              label="Service Cover Photo (대표 이미지)"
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
                          <label className="text-xs font-bold text-neutral-800 block mb-1">
                            Short Description (홈페이지 카드 표시 요약 설명 - 1~2문장 권장)
                          </label>
                          <textarea
                            rows={2}
                            value={service.shortDescription}
                            onChange={(e) => {
                              updateService(service.id, { shortDescription: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="메인 페이지 4대 서비스 카드에 노출되는 간결한 설명문입니다."
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-neutral-800 block mb-1">
                            Full Service Description (서비스 상세 페이지 전체 설명)
                          </label>
                          <textarea
                            rows={3}
                            value={service.fullDescription}
                            onChange={(e) => {
                              updateService(service.id, { fullDescription: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="Services 페이지에서 상세히 안내되는 전문 설명문입니다."
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>

                        <div>
                          <label className="text-xs font-bold text-neutral-800 block mb-1">
                            Key Benefits / Scopes (주요 특징 및 범위 - 줄바꿈으로 구분)
                          </label>
                          <textarea
                            rows={4}
                            value={service.benefits.join('\n')}
                            onChange={(e) => {
                              const lines = e.target.value.split('\n').filter((l) => l.trim().length > 0);
                              updateService(service.id, { benefits: lines });
                              triggerSaveNotification();
                            }}
                            placeholder="줄바꿈(Enter) 시 개별 체크포인트 항목으로 등록됩니다."
                            className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                      </div>
                    );
                  })}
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

                {/* Shared Page & Section Header Settings */}
                <div className="p-4 bg-orange-50/60 border border-orange-200 rounded-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#F26B21]" />
                      산업 분야 공통 헤더 설정 (메인 페이지 및 인더스트리 상세 페이지 연동)
                    </span>
                    <span className="text-[11px] text-[#F26B21] font-semibold">자동 양방향 동기화</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">산업 분야 섹션/페이지 제목</label>
                      <input
                        type="text"
                        value={content.homeCopy.industriesTitle || 'Industries We Serve'}
                        onChange={(e) => {
                          updateHomeCopy({ industriesTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-neutral-700 block mb-1">산업 분야 섹션/페이지 부제목 및 설명</label>
                      <input
                        type="text"
                        value={content.homeCopy.industriesSubtitle || 'Select an industry below to view code standards, mechanical requirements, and commercial execution details.'}
                        onChange={(e) => {
                          updateHomeCopy({ industriesSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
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
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-8 shadow-xs">
                <div className="border-b border-neutral-200 pb-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#F26B21]" />
                    <h2 className="text-xl font-bold text-[#111111]">About Us 페이지 전체 문구 & 사진 관리</h2>
                  </div>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    회사 소개 페이지(상단 헤더, 대표자 리더십 메시지, 02 Who We Are, 03 Our Mission, 04 The Difference 차별점)의 모든 텍스트와 이미지를 실시간으로 편집합니다.
                  </p>
                </div>

                {/* Section 0: Page Header */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    1. 페이지 상단 헤더 (Page Header)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">상단 태그 문구 (Eyebrow)</label>
                      <input
                        type="text"
                        value={content.aboutCopy.pageEyebrow || 'ABOUT OUR COMPANY'}
                        onChange={(e) => {
                          updateAboutCopy({ pageEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">메인 타이틀 (Page Title)</label>
                      <input
                        type="text"
                        value={content.aboutCopy.pageTitle}
                        onChange={(e) => {
                          updateAboutCopy({ pageTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">서브 설명문 (Page Subtitle)</label>
                      <textarea
                        rows={2}
                        value={content.aboutCopy.pageSubtitle}
                        onChange={(e) => {
                          updateAboutCopy({ pageSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 1: Leadership & Owner Message */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-[#F26B21]" />
                    <span>2. 대표자 프로필 및 인사말 (Principal Leadership & Message)</span>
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
                        <label className="text-xs font-bold text-neutral-800 block mb-1">대표자 성함 / 명칭 (Leader Name)</label>
                        <input
                          type="text"
                          value={content.aboutCopy.leaderName || 'Direct Owner Supervision'}
                          onChange={(e) => {
                            updateAboutCopy({ leaderName: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-sm bg-white border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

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
                          className="w-full text-sm bg-white border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">서브 텍스트 (Subtext)</label>
                        <input
                          type="text"
                          value={content.aboutCopy.leaderSubtext || 'On-site leadership on every commercial build'}
                          onChange={(e) => {
                            updateAboutCopy({ leaderSubtext: e.target.value });
                            triggerSaveNotification();
                          }}
                          className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3.5 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-neutral-800 block mb-1">대표자 핵심 철학 인용구 (Featured Leadership Quote)</label>
                        <textarea
                          rows={2}
                          value={content.aboutCopy.leaderQuote}
                          onChange={(e) => {
                            updateAboutCopy({ leaderQuote: e.target.value });
                            triggerSaveNotification();
                          }}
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

                  {/* Highlights Cards (Card 1 & Card 2) & Direct Reach Contact */}
                  <div className="pt-4 border-t border-neutral-200 space-y-4">
                    <span className="text-xs font-bold text-neutral-800 block">
                      📌 대표자 하단 핵심 특징 2개 카드 & 직통 연락처 (Leader Highlights & Direct Reach)
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Highlight Card 1 */}
                      <div className="p-3.5 bg-white border border-neutral-200 rounded-sm space-y-3">
                        <span className="text-[11px] font-bold text-[#F26B21] uppercase tracking-wider block">
                          특징 카드 1 (Highlight Card 1)
                        </span>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">제목 (Title)</label>
                          <input
                            type="text"
                            value={content.aboutCopy.leaderHighlight1Title ?? 'Hands-On Project Owner'}
                            onChange={(e) => {
                              updateAboutCopy({ leaderHighlight1Title: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="e.g. Hands-On Project Owner"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">설명 문구 (Subtitle / Description)</label>
                          <input
                            type="text"
                            value={content.aboutCopy.leaderHighlight1Subtitle ?? 'Direct point of contact for owners & tenants'}
                            onChange={(e) => {
                              updateAboutCopy({ leaderHighlight1Subtitle: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="e.g. Direct point of contact for owners & tenants"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                      </div>

                      {/* Highlight Card 2 */}
                      <div className="p-3.5 bg-white border border-neutral-200 rounded-sm space-y-3">
                        <span className="text-[11px] font-bold text-[#F26B21] uppercase tracking-wider block">
                          특징 카드 2 (Highlight Card 2)
                        </span>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">제목 (Title)</label>
                          <input
                            type="text"
                            value={content.aboutCopy.leaderHighlight2Title ?? 'Local Alberta Experience'}
                            onChange={(e) => {
                              updateAboutCopy({ leaderHighlight2Title: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="e.g. Local Alberta Experience"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-700 block mb-1">설명 문구 (Subtitle / Description)</label>
                          <input
                            type="text"
                            value={content.aboutCopy.leaderHighlight2Subtitle ?? 'Calgary, Greater Area & Edmonton markets'}
                            onChange={(e) => {
                              updateAboutCopy({ leaderHighlight2Subtitle: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="e.g. Calgary, Greater Area & Edmonton markets"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Direct Contact Row */}
                    <div className="p-3.5 bg-white border border-neutral-200 rounded-sm">
                      <span className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider block mb-2">
                        📞 하단 직통 연락처 (Direct Contact Links)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-bold text-neutral-600 block mb-1">직통 전화번호 (Direct Phone)</label>
                          <input
                            type="text"
                            value={content.aboutCopy.leaderDirectPhone ?? content.company.phone}
                            onChange={(e) => {
                              updateAboutCopy({ leaderDirectPhone: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="(403) 818-4313"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-neutral-600 block mb-1">직통 이메일 (Direct Email)</label>
                          <input
                            type="email"
                            value={content.aboutCopy.leaderDirectEmail ?? content.company.email}
                            onChange={(e) => {
                              updateAboutCopy({ leaderDirectEmail: e.target.value });
                              triggerSaveNotification();
                            }}
                            placeholder="info@topbuildgroup.ca"
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: 02 / Who We Are */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    3. 02 / Who We Are 섹션
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">상단 소제목 문구</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreEyebrow || '02 / WHO WE ARE'}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">메인 헤드라인 타이틀</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreTitle}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">본문 첫 번째 단락</label>
                      <textarea
                        rows={2}
                        value={content.aboutCopy.whoWeAreText1}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreText1: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">본문 두 번째 단락</label>
                      <textarea
                        rows={2}
                        value={content.aboutCopy.whoWeAreText2}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreText2: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">통계 1번 숫자</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreStat1Number || '100%'}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreStat1Number: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">통계 1번 설명</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreStat1Label || 'Commercial & Industrial Focus'}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreStat1Label: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">통계 2번 텍스트</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreStat2Number || 'Alberta Wide'}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreStat2Number: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">통계 2번 설명</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whoWeAreStat2Label || 'Calgary, Surrounding & Edmonton'}
                        onChange={(e) => {
                          updateAboutCopy({ whoWeAreStat2Label: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2 pt-2 border-t border-neutral-200">
                      <CloudflareImageUploader
                        label="02 섹션 우측 사진 (Who We Are Image)"
                        recommendedSize="1600x1200 (4:3 WebP)"
                        imageType="about"
                        value={content.aboutCopy.whoWeAreImage}
                        onChange={(url) => {
                          updateAboutCopy({ whoWeAreImage: url });
                          triggerSaveNotification('Who We Are 사진이 변경되었습니다.');
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: 03 / Our Mission */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    4. 03 / Our Mission 섹션
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">상단 소제목 문구</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionEyebrow || '03 / OUR MISSION'}
                        onChange={(e) => {
                          updateAboutCopy({ missionEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">메인 헤드라인 타이틀</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionTitle}
                        onChange={(e) => {
                          updateAboutCopy({ missionTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">미션 설명 본문</label>
                      <textarea
                        rows={3}
                        value={content.aboutCopy.missionText}
                        onChange={(e) => {
                          updateAboutCopy({ missionText: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">특징 1번 제목</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionFeature1Title || 'Predictable Budgets & Schedules'}
                        onChange={(e) => {
                          updateAboutCopy({ missionFeature1Title: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">특징 1번 설명</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionFeature1Text || 'We operate with honest, thorough pre-construction estimates that eliminate hidden surprise change orders.'}
                        onChange={(e) => {
                          updateAboutCopy({ missionFeature1Text: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">특징 2번 제목</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionFeature2Title || 'Red Seal Craftsmanship'}
                        onChange={(e) => {
                          updateAboutCopy({ missionFeature2Title: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">특징 2번 설명</label>
                      <input
                        type="text"
                        value={content.aboutCopy.missionFeature2Text || 'Every trade partner we deploy is thoroughly vetted, licensed, insured, and held to high architectural finish tolerances.'}
                        onChange={(e) => {
                          updateAboutCopy({ missionFeature2Text: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2 pt-2 border-t border-neutral-200">
                      <CloudflareImageUploader
                        label="03 섹션 좌측 사진 (Mission Image)"
                        recommendedSize="1600x1200 (4:3 WebP)"
                        imageType="about"
                        value={content.aboutCopy.missionImage}
                        onChange={(url) => {
                          updateAboutCopy({ missionImage: url });
                          triggerSaveNotification('Mission 사진이 변경되었습니다.');
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: 04 / The Difference (Why Topbuild) */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    5. 04 / The Difference (Why Topbuild) 섹션
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">상단 소제목 문구</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whyEyebrow || '04 / THE DIFFERENCE'}
                        onChange={(e) => {
                          updateAboutCopy({ whyEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">메인 헤드라인 타이틀</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whyTitle || 'Why TOPBUILD Construction'}
                        onChange={(e) => {
                          updateAboutCopy({ whyTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">섹션 서브 설명문</label>
                      <input
                        type="text"
                        value={content.aboutCopy.whySubtitle || 'Why leading Alberta business owners, property managers, and tenants choose us for their commercial spaces.'}
                        onChange={(e) => {
                          updateAboutCopy({ whySubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-neutral-200">
                    <label className="text-xs font-bold text-neutral-800 block">4대 핵심 차별점 항목 (Pillars)</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(content.aboutCopy.whyPillars || []).map((pillar, idx) => (
                        <div key={idx} className="p-3 bg-white border border-neutral-300 rounded-sm space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={pillar.number}
                              onChange={(e) => {
                                const newPillars = [...content.aboutCopy.whyPillars];
                                newPillars[idx] = { ...newPillars[idx], number: e.target.value };
                                updateAboutCopy({ whyPillars: newPillars });
                                triggerSaveNotification();
                              }}
                              className="w-14 text-xs font-mono font-bold bg-neutral-50 border border-neutral-200 px-2 py-1 rounded-sm text-[#F26B21]"
                            />
                            <input
                              type="text"
                              value={pillar.title}
                              onChange={(e) => {
                                const newPillars = [...content.aboutCopy.whyPillars];
                                newPillars[idx] = { ...newPillars[idx], title: e.target.value };
                                updateAboutCopy({ whyPillars: newPillars });
                                triggerSaveNotification();
                              }}
                              className="flex-1 text-xs font-bold bg-neutral-50 border border-neutral-200 px-2 py-1 rounded-sm text-neutral-900"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={pillar.description}
                            onChange={(e) => {
                              const newPillars = [...content.aboutCopy.whyPillars];
                              newPillars[idx] = { ...newPillars[idx], description: e.target.value };
                              updateAboutCopy({ whyPillars: newPillars });
                              triggerSaveNotification();
                            }}
                            className="w-full text-xs bg-neutral-50 border border-neutral-200 px-2 py-1 rounded-sm text-neutral-700"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 7: CONTACT / ESTIMATING PAGE COPY */}
            {activeTab === 'contact' && (
              <div className="bg-white border border-neutral-200 rounded-sm p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="border-b border-neutral-200 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-5 h-5 text-[#F26B21]" />
                      <h2 className="text-xl font-bold text-[#111111]">Contact Page & Estimating Form Copy</h2>
                    </div>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      견적 및 프로젝트 문의(Get in Touch) 페이지의 모든 헤드라인, 안내 문구, 폼 라벨, 뱃지 텍스트를 실시간으로 수정합니다.
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigate('contact')}
                    className="self-start sm:self-auto text-xs font-bold text-[#F26B21] hover:text-[#d95a18] flex items-center gap-1.5 px-3 py-1.5 bg-[#F26B21]/10 rounded-sm hover:bg-[#F26B21]/20 transition-colors cursor-pointer"
                  >
                    <span>실제 페이지 확인</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Section 1: Page Header */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    1. 페이지 상단 헤더 (Header & Introduction)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">상단 뱃지 문구 (Eyebrow Tag)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.pageEyebrow ?? 'Commercial Estimating & Inquiries'}
                        onChange={(e) => {
                          updateContactCopy({ pageEyebrow: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">메인 헤드라인 타이틀 (Page Title)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.pageTitle ?? 'Get in Touch with Our Team'}
                        onChange={(e) => {
                          updateContactCopy({ pageTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">헤더 설명문 (Subtitle)</label>
                      <textarea
                        rows={2}
                        value={content.contactCopy?.pageSubtitle ?? 'Reach out to our commercial estimating and construction team serving Calgary, the Greater Calgary Area, and Edmonton. We respond promptly with transparent, actionable insights.'}
                        onChange={(e) => {
                          updateContactCopy({ pageSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Left Info Card & Insurance Badge */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    2. 좌측 오피스 안내 카드 & 라이선스/보증 뱃지
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">오피스 카드 제목</label>
                      <input
                        type="text"
                        value={content.contactCopy?.officeCardTitle ?? 'Calgary Office & Estimating'}
                        onChange={(e) => {
                          updateContactCopy({ officeCardTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">오피스 카드 소개 설명문</label>
                      <input
                        type="text"
                        value={content.contactCopy?.officeCardDescription ?? 'Whether you are planning a tenant improvement, commercial renovation, or submitting an RFP, our team is ready to assist.'}
                        onChange={(e) => {
                          updateContactCopy({ officeCardDescription: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">하단 보증 뱃지 제목 (Badge Title)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.badgeTitle ?? 'Fully Licensed, Insured & Bonded'}
                        onChange={(e) => {
                          updateContactCopy({ badgeTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">하단 보증 뱃지 세부 내용 (WCB, 책임보험)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.badgeSubtitle ?? 'WCB Alberta Active Standing • $5,000,000 Commercial General Liability'}
                        onChange={(e) => {
                          updateContactCopy({ badgeSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 italic mt-1">
                    * 전화번호, 공식 이메일, 본사 주소 및 영업시간은 [Branding & Contacts] 탭에서 수정하시면 이 카드에도 자동 동기화됩니다.
                  </p>
                </div>

                {/* Section 3: Commercial Inquiry Form Fields & Placeholders */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    3. 견적 문의 폼 헤드라인 및 입력창 문구 (Form Titles & Placeholders)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">폼 메인 제목 (Form Title)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formTitle ?? 'Send a Commercial Inquiry'}
                        onChange={(e) => {
                          updateContactCopy({ formTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">폼 서브 설명 (Form Subtitle)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formSubtitle ?? 'Fill out the project details below and our team will contact you directly.'}
                        onChange={(e) => {
                          updateContactCopy({ formSubtitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Name */}
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">성명 라벨 (Name Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formNameLabel ?? 'Full Name'}
                        onChange={(e) => {
                          updateContactCopy({ formNameLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">성명 플레이스홀더 (Placeholder)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formNamePlaceholder ?? 'Your Name'}
                        onChange={(e) => {
                          updateContactCopy({ formNamePlaceholder: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Company */}
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">회사명 라벨 (Company Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formCompanyLabel ?? 'Company / Organization'}
                        onChange={(e) => {
                          updateContactCopy({ formCompanyLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">회사명 플레이스홀더 (Placeholder)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formCompanyPlaceholder ?? 'Company Name (Optional)'}
                        onChange={(e) => {
                          updateContactCopy({ formCompanyPlaceholder: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">이메일 라벨 (Email Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formEmailLabel ?? 'Email Address'}
                        onChange={(e) => {
                          updateContactCopy({ formEmailLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">이메일 플레이스홀더 (Placeholder)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formEmailPlaceholder ?? 'you@company.com'}
                        onChange={(e) => {
                          updateContactCopy({ formEmailPlaceholder: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">전화번호 라벨 (Phone Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formPhoneLabel ?? 'Phone Number'}
                        onChange={(e) => {
                          updateContactCopy({ formPhoneLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">전화번호 플레이스홀더 (Placeholder)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formPhonePlaceholder ?? '(403) 000-0000'}
                        onChange={(e) => {
                          updateContactCopy({ formPhonePlaceholder: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Project Type & Sq Ft */}
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">프로젝트 유형 선택 라벨 (Project Type Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formProjectTypeLabel ?? 'Project Type / Sector'}
                        onChange={(e) => {
                          updateContactCopy({ formProjectTypeLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">예상 면적 라벨 (Sq Ft Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formSqFtLabel ?? 'Estimated Size (Sq. Ft.)'}
                        onChange={(e) => {
                          updateContactCopy({ formSqFtLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Message / Details */}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">프로젝트 세부 문의 라벨 (Message Label)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formMessageLabel ?? 'Project Details / Message'}
                        onChange={(e) => {
                          updateContactCopy({ formMessageLabel: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">프로젝트 세부 문의 플레이스홀더 (Message Placeholder)</label>
                      <textarea
                        rows={2}
                        value={content.contactCopy?.formMessagePlaceholder ?? 'Tell us about your project timeline, location in Calgary, and any architectural drawings available...'}
                        onChange={(e) => {
                          updateContactCopy({ formMessagePlaceholder: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">제출 버튼 텍스트 (Submit Button Text)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.formSubmitButtonText ?? 'Submit Commercial Inquiry'}
                        onChange={(e) => {
                          updateContactCopy({ formSubmitButtonText: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Project Type / Sector Dropdown Options */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-200 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                        4. 프로젝트 유형 드롭다운 선택 항목 (Project Type / Sector Options)
                      </span>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        문의 폼의 [Project Type / Sector] 드롭다운에 표시되는 항목 리스트를 직접 수정, 추가, 삭제하거나 순서를 변경할 수 있습니다.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const defaultTypes = [
                            'Tenant Improvements',
                            'Commercial Renovations',
                            'Office',
                            'Retail',
                            'Restaurant & Hospitality',
                            'Medical, Dental & Wellness',
                            'Industrial & Warehouse',
                            'Other Commercial Project'
                          ];
                          updateContactCopy({ projectTypes: defaultTypes });
                          triggerSaveNotification('프로젝트 유형 목록이 기본값으로 복원되었습니다.');
                        }}
                        className="text-xs font-bold text-neutral-600 hover:text-neutral-900 flex items-center gap-1 px-2.5 py-1.5 bg-white border border-neutral-300 rounded-sm hover:bg-neutral-100 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>기본값 복원</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const current = (content.contactCopy?.projectTypes && content.contactCopy.projectTypes.length > 0)
                            ? content.contactCopy.projectTypes
                            : [
                                'Tenant Improvements',
                                'Commercial Renovations',
                                'Office',
                                'Retail',
                                'Restaurant & Hospitality',
                                'Medical, Dental & Wellness',
                                'Industrial & Warehouse',
                                'Other Commercial Project'
                              ];
                          const newTypes = [...current, 'New Project Sector'];
                          updateContactCopy({ projectTypes: newTypes });
                          triggerSaveNotification('새 프로젝트 유형 항목이 추가되었습니다.');
                        }}
                        className="text-xs font-bold text-white bg-[#F26B21] hover:bg-[#d95a18] flex items-center gap-1 px-3 py-1.5 rounded-sm transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>항목 추가</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {((content.contactCopy?.projectTypes && content.contactCopy.projectTypes.length > 0)
                      ? content.contactCopy.projectTypes
                      : [
                          'Tenant Improvements',
                          'Commercial Renovations',
                          'Office',
                          'Retail',
                          'Restaurant & Hospitality',
                          'Medical, Dental & Wellness',
                          'Industrial & Warehouse',
                          'Other Commercial Project'
                        ]
                    ).map((typeItem, index, arr) => (
                      <div key={index} className="flex items-center gap-2 p-2.5 bg-white border border-neutral-200 rounded-sm hover:border-neutral-300 transition-colors">
                        <span className="w-6 text-center text-xs font-mono font-bold text-neutral-400">
                          {index + 1}
                        </span>
                        <input
                          type="text"
                          value={typeItem}
                          onChange={(e) => {
                            const newTypes = [...arr];
                            newTypes[index] = e.target.value;
                            updateContactCopy({ projectTypes: newTypes });
                            triggerSaveNotification();
                          }}
                          placeholder="e.g. Restaurant & Hospitality"
                          className="flex-1 text-xs bg-neutral-50 border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:bg-white focus:outline-none focus:border-[#F26B21] transition-colors"
                        />
                        
                        {/* Move Up Button */}
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => {
                            if (index === 0) return;
                            const newTypes = [...arr];
                            const temp = newTypes[index - 1];
                            newTypes[index - 1] = newTypes[index];
                            newTypes[index] = temp;
                            updateContactCopy({ projectTypes: newTypes });
                            triggerSaveNotification('순서가 변경되었습니다.');
                          }}
                          className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-20 disabled:hover:text-neutral-400 cursor-pointer rounded-xs hover:bg-neutral-100 transition-colors"
                          title="위로 이동"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>

                        {/* Move Down Button */}
                        <button
                          type="button"
                          disabled={index === arr.length - 1}
                          onClick={() => {
                            if (index === arr.length - 1) return;
                            const newTypes = [...arr];
                            const temp = newTypes[index + 1];
                            newTypes[index + 1] = newTypes[index];
                            newTypes[index] = temp;
                            updateContactCopy({ projectTypes: newTypes });
                            triggerSaveNotification('순서가 변경되었습니다.');
                          }}
                          className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-20 disabled:hover:text-neutral-400 cursor-pointer rounded-xs hover:bg-neutral-100 transition-colors"
                          title="아래로 이동"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => {
                            if (arr.length <= 1) {
                              alert('최소 1개 이상의 프로젝트 유형이 필요합니다.');
                              return;
                            }
                            const newTypes = arr.filter((_, i) => i !== index);
                            updateContactCopy({ projectTypes: newTypes });
                            triggerSaveNotification('항목이 삭제되었습니다.');
                          }}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xs transition-colors cursor-pointer"
                          title="항목 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Live Dropdown Preview */}
                  <div className="pt-3 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-neutral-500">
                      👁️ 실제 문의 페이지 드롭다운 미리보기:
                    </span>
                    <select
                      disabled
                      className="text-xs bg-white border border-neutral-300 rounded-sm px-3 py-1.5 text-neutral-800 max-w-sm opacity-90 cursor-default"
                    >
                      {((content.contactCopy?.projectTypes && content.contactCopy.projectTypes.length > 0)
                        ? content.contactCopy.projectTypes
                        : [
                            'Tenant Improvements',
                            'Commercial Renovations',
                            'Office',
                            'Retail',
                            'Restaurant & Hospitality',
                            'Medical, Dental & Wellness',
                            'Industrial & Warehouse',
                            'Other Commercial Project'
                          ]
                      ).map((typeItem, i) => (
                        <option key={i} value={typeItem}>{typeItem}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Section 5: Success Message Screen */}
                <div className="p-5 bg-neutral-50 border border-neutral-200 rounded-sm space-y-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-800 block">
                    5. 문의 제출 완료(Success) 화면 문구
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">제출 완료 제목 (Success Title)</label>
                      <input
                        type="text"
                        value={content.contactCopy?.successTitle ?? 'Inquiry Received'}
                        onChange={(e) => {
                          updateContactCopy({ successTitle: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-neutral-800 block mb-1">다시 문의하기 버튼 텍스트</label>
                      <input
                        type="text"
                        value={content.contactCopy?.successResetButtonText ?? 'Send another inquiry'}
                        onChange={(e) => {
                          updateContactCopy({ successResetButtonText: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-neutral-800 block mb-1">제출 완료 감사 안내문 (Success Message)</label>
                      <textarea
                        rows={2}
                        value={content.contactCopy?.successMessage ?? 'Thank you for reaching out to TOPBUILD. Our commercial estimating team will review your project details and get back to you within 1 business day.'}
                        onChange={(e) => {
                          updateContactCopy({ successMessage: e.target.value });
                          triggerSaveNotification();
                        }}
                        className="w-full text-xs bg-white border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 8: BRANDING & CONTACTS */}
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
                      {emailConfigStatus?.configured ? '● Resend API Active' : '○ Resend Standby / Preview Mode'}
                    </span>
                  </div>
                </div>

                {/* 0. RESEND API CREDENTIALS & DIRECT CLOUD SYNC */}
                <div className="p-5 bg-gradient-to-br from-blue-950 via-slate-900 to-neutral-900 text-white rounded-sm space-y-4 border border-blue-800/40 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-blue-600/20 border border-blue-500/30 rounded-sm">
                        <Mail className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">Resend 이메일 API 연동 및 클라우드 동기화</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border flex items-center gap-1 ${
                            emailConfigStatus?.configured
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${emailConfigStatus?.configured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                            {emailConfigStatus?.configured ? '● Active' : '○ Standby'}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-300 mt-0.5">
                          Resend API 키를 등록하면 URL이나 배포 환경이 달라져도 실시간 메일 발송이 영구 유지됩니다.
                        </p>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSaveResendCredentials} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-bold text-neutral-200">
                            Resend API Key (re_...)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowResendKey(!showResendKey)}
                            className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                          >
                            {showResendKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                            <span>{showResendKey ? 'Hide' : 'Show'}</span>
                          </button>
                        </div>
                        <input
                          type={showResendKey ? 'text' : 'password'}
                          value={resendApiKeyInput}
                          onChange={(e) => setResendApiKeyInput(e.target.value)}
                          placeholder="re_123456789_abcdef..."
                          className="w-full text-xs bg-neutral-900 border border-neutral-700 rounded-sm px-3.5 py-2.5 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-blue-400"
                        />
                        <span className="text-[10px] text-neutral-400 mt-1 block">
                          resend.com 대시보드에서 생성한 API Key (예: re_...)
                        </span>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-neutral-200 block mb-1">
                          발신자 지정 (Sender Header)
                        </label>
                        <input
                          type="text"
                          value={resendFromEmailInput}
                          onChange={(e) => setResendFromEmailInput(e.target.value)}
                          placeholder="TOPBUILD Group <info@topbuildgroup.ca>"
                          className="w-full text-xs bg-neutral-900 border border-neutral-700 rounded-sm px-3.5 py-2.5 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-blue-400"
                        />
                        <span className="text-[10px] text-neutral-400 mt-1 block">
                          도메인 인증 전: TOPBUILD Group &lt;onboarding@resend.dev&gt;
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                      <div className="text-[11px] text-neutral-400">
                        {emailConfigStatus?.configured ? (
                          <span className="text-emerald-400 font-mono">
                            ✓ 현재 활성 키: {emailConfigStatus.maskedApiKey || '등록됨'}
                          </span>
                        ) : (
                          <span>API 키를 입력하고 저장하면 즉시 실시간 발송이 활성화됩니다.</span>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingResendCreds}
                        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-5 py-2.5 rounded-sm text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                      >
                        {isSavingResendCreds ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>인증 및 클라우드 동기화 중...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5" />
                            <span>Resend API 자격 증명 저장 및 클라우드 즉시 연결</span>
                          </>
                        )}
                      </button>
                    </div>

                    {resendCredsFeedback && (
                      <div className={`p-3 rounded-sm text-xs flex items-center gap-2 border ${
                        resendCredsFeedback.success
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                          : 'bg-red-950/80 text-red-300 border-red-800'
                      }`}>
                        {resendCredsFeedback.success ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                        <span>{resendCredsFeedback.message}</span>
                      </div>
                    )}
                  </form>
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
                    고용량 사진 저장소(Cloudflare R2 CDN) 실시간 연결 상태 점검 및 클라우드 자격증명 영구 동기화를 관리합니다.
                  </p>
                </div>

                {/* 1. REAL-TIME R2 STATUS BADGE */}
                {(() => {
                  const hasR2AccountId = Boolean(content.storageSettings?.cloudflareAccountId || r2ConfigStatus?.hasAccountId);
                  const hasR2AccessKey = Boolean(content.storageSettings?.cloudflareAccessKeyId || r2ConfigStatus?.hasAccessKey);
                  const hasR2SecretKey = Boolean(content.storageSettings?.cloudflareSecretAccessKey || r2ConfigStatus?.hasSecretKey);
                  const isR2Active = hasR2AccountId && hasR2AccessKey && hasR2SecretKey;
                  const maskedAccountId = content.storageSettings?.cloudflareAccountId
                    ? `${content.storageSettings.cloudflareAccountId.slice(0, 4)}...${content.storageSettings.cloudflareAccountId.slice(-4)}`
                    : r2ConfigStatus?.maskedAccountId;
                  const maskedAccessKey = content.storageSettings?.cloudflareAccessKeyId
                    ? `${content.storageSettings.cloudflareAccessKeyId.slice(0, 4)}...${content.storageSettings.cloudflareAccessKeyId.slice(-4)}`
                    : r2ConfigStatus?.maskedAccessKey;

                  return (
                    <div className="p-5 bg-orange-50/50 border border-orange-200 rounded-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Cloud className="w-5 h-5 text-[#F26B21]" />
                          <h3 className="text-sm font-bold text-neutral-900">Cloudflare R2 Direct Image Storage Integration</h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-sm border flex items-center gap-1.5 ${
                            isR2Active
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-neutral-100 text-neutral-700 border-neutral-300'
                          }`}>
                            <span className={`w-2 h-2 rounded-full ${
                              isR2Active ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-400'
                            }`} />
                            {isR2Active
                              ? 'R2 클라우드 연결 활성 (Active & Cloud Synced)'
                              : 'R2 키 미설정 (자격 증명을 입력해주세요)'}
                          </span>
                        </div>
                      </div>

                      {/* Real-time Environment Variables Status Checklist */}
                      <div className="bg-white p-4 border border-orange-200 rounded-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-[#F26B21]" />
                            <span>실시간 R2 키 및 버킷 영구 보관 현황 (Cloud Key Status)</span>
                          </span>
                          <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-sm border border-emerald-200">
                            영구 보관 (로그인 시 자동 유지)
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                          <div className={`p-2.5 rounded-sm border ${hasR2AccountId ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                            <div className="font-bold flex items-center justify-between">
                              <span>1. Account ID</span>
                              <span>{hasR2AccountId ? '✅ 등록됨' : '❌ 미등록'}</span>
                            </div>
                            <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                              {maskedAccountId ? `ID: ${maskedAccountId}` : 'CLOUDFLARE_R2_ACCOUNT_ID'}
                            </div>
                          </div>

                          <div className={`p-2.5 rounded-sm border ${hasR2AccessKey ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                            <div className="font-bold flex items-center justify-between">
                              <span>2. Access Key ID</span>
                              <span>{hasR2AccessKey ? '✅ 등록됨' : '❌ 미등록'}</span>
                            </div>
                            <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                              {hasR2AccessKey ? (maskedAccessKey || '••••••••••••') : 'CLOUDFLARE_R2_ACCESS_KEY_ID'}
                            </div>
                          </div>

                          <div className={`p-2.5 rounded-sm border ${hasR2SecretKey ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50/70 border-red-200 text-red-800'}`}>
                            <div className="font-bold flex items-center justify-between">
                              <span>3. Secret Key</span>
                              <span>{hasR2SecretKey ? '✅ 등록됨' : '❌ 미등록'}</span>
                            </div>
                            <div className="text-[10px] text-neutral-500 font-mono mt-1 truncate">
                              {hasR2SecretKey ? '••••••••••••••••' : 'CLOUDFLARE_R2_SECRET_ACCESS_KEY'}
                            </div>
                          </div>
                        </div>

                        {/* Test Connection Probe Result */}
                        <div className={`p-3 rounded-sm text-xs border flex items-start gap-2 ${
                          isR2Active && r2ConfigStatus?.testConnection?.success !== false
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-amber-50 border-amber-200 text-amber-900'
                        }`}>
                          <span className="font-bold shrink-0 mt-0.5">⚡ 클라우드 상태:</span>
                          <span className="leading-relaxed">
                            {isR2Active ? (
                              r2ConfigStatus?.testConnection?.message || (
                                <>
                                  버킷 <strong>[{content.storageSettings?.cloudflareBucketName || r2ConfigStatus?.bucket || 'topbuild-images'}]</strong> 자격 증명이 연결되어 있습니다.
                                </>
                              )
                            ) : (
                              '아직 Firestore 또는 현재 서버 환경에 R2 키가 등록되지 않았습니다. 아래 폼에 Account ID, Access Key ID, Secret Access Key를 입력하고 저장하면 즉시 영구 동기화됩니다.'
                            )}
                          </span>
                        </div>
                      </div>

                  {/* 2. CLOUDFLARE R2 CREDENTIALS CLOUD MANAGER */}
                  <form onSubmit={handleSaveR2Credentials} autoComplete="off" className="bg-neutral-900 text-white p-5 rounded-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-[#F26B21]" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                          Cloudflare R2 API 자격 증명 등록 및 클라우드 동기화 (Cloud Sync)
                        </h4>
                      </div>
                      <span className="text-[10px] bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded-sm border border-neutral-700">
                        모든 접속 URL(직접 URL / 배포 / 에디터) 영구 동기화
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      AI Studio 에디터 내부(Dev)와 직접 접속 URL 간의 환경 변수 분리를 해결하기 위해, 여기서 R2 API 키를 1회 입력 및 저장하면 <strong>Google Cloud Firestore 및 서버 스토리지에 안전하게 보관</strong>되어 어떤 URL로 접속하더라도 동일하게 Cloudflare R2 버킷에 사진이 자동 업로드됩니다.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-bold text-neutral-300">
                            1. Cloudflare Account ID (32자리 해시) <span className="text-[#F26B21]">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={() => setR2AccountIdInput('7ddd91a1aa92ed5885b6a13020171cd3')}
                            className="text-[10px] text-[#F26B21] hover:underline cursor-pointer font-bold"
                          >
                            내 Account ID 자동 채우기
                          </button>
                        </div>
                        <input
                          type="text"
                          name="cf-r2-account-id"
                          autoComplete="off"
                          data-lpignore="true"
                          data-1p-ignore="true"
                          data-form-type="other"
                          value={r2AccountIdInput}
                          onChange={(e) => setR2AccountIdInput(e.target.value)}
                          placeholder="7ddd91a1aa92ed5885b6a13020171cd3"
                          className="w-full text-xs bg-neutral-800 border border-neutral-700 rounded-sm px-3 py-2 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                        />
                        <span className="text-[10px] text-neutral-400 mt-1 block">
                          ⚠️ 이메일 주소가 아닙니다. Cloudflare 메인 우측 하단의 32자리 고유 ID입니다.
                        </span>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                          2. R2 Access Key ID <span className="text-[#F26B21]">*</span>
                        </label>
                        <input
                          type="text"
                          name="cf-r2-access-key"
                          autoComplete="off"
                          data-lpignore="true"
                          data-1p-ignore="true"
                          data-form-type="other"
                          value={r2AccessKeyInput}
                          onChange={(e) => setR2AccessKeyInput(e.target.value)}
                          placeholder="예: f2a848e9475a3faaad4660e467d1bc60"
                          className="w-full text-xs bg-neutral-800 border border-neutral-700 rounded-sm px-3 py-2 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                        />
                        <span className="text-[10px] text-neutral-400 mt-1 block">
                          R2 API 토큰 생성 시 발급된 Access Key ID (이메일 아님)
                        </span>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                          3. R2 Secret Access Key <span className="text-[#F26B21]">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showR2Secret ? 'text' : 'password'}
                            name="cf-r2-secret-key"
                            autoComplete="new-password"
                            data-lpignore="true"
                            data-1p-ignore="true"
                            data-form-type="other"
                            value={r2SecretKeyInput}
                            onChange={(e) => setR2SecretKeyInput(e.target.value)}
                            placeholder="예: fb03f...908c (R2 API 토큰 Secret Access Key)"
                            className="w-full text-xs bg-neutral-800 border border-neutral-700 rounded-sm pl-3 pr-10 py-2 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowR2Secret(!showR2Secret)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                          >
                            {showR2Secret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                          4. R2 Bucket Name
                        </label>
                        <input
                          type="text"
                          name="cf-r2-bucket"
                          autoComplete="off"
                          value={r2BucketInput}
                          onChange={(e) => setR2BucketInput(e.target.value)}
                          placeholder="topbuild-images 또는 topbuild-media-assets"
                          className="w-full text-xs bg-neutral-800 border border-neutral-700 rounded-sm px-3 py-2 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                          5. Public CDN Domain / Prefix
                        </label>
                        <input
                          type="text"
                          name="cf-r2-domain"
                          autoComplete="off"
                          value={r2DomainInput}
                          onChange={(e) => setR2DomainInput(e.target.value)}
                          placeholder="https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev"
                          className="w-full text-xs bg-neutral-800 border border-neutral-700 rounded-sm px-3 py-2 text-white font-mono placeholder-neutral-500 focus:outline-none focus:border-[#F26B21]"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                      <div className="text-[11px] text-neutral-400">
                        버튼 클릭 시 자격 증명이 영구 저장되며 실시간 통신 테스트가 진행됩니다.
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingR2Creds}
                        className="w-full sm:w-auto bg-[#F26B21] hover:bg-[#d95915] disabled:opacity-50 text-white px-5 py-2.5 rounded-sm text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                      >
                        {isSavingR2Creds ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>연결 및 클라우드 동기화 중...</span>
                          </>
                        ) : (
                          <>
                            <Cloud className="w-3.5 h-3.5" />
                            <span>R2 자격 증명 저장 및 클라우드 즉시 연결</span>
                          </>
                        )}
                      </button>
                    </div>

                    {r2CredsFeedback && (
                      <div className={`p-3 rounded-sm text-xs flex items-center gap-2 border ${
                        r2CredsFeedback.success
                          ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                          : 'bg-red-950/80 text-red-300 border-red-800'
                      }`}>
                        {r2CredsFeedback.success ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                        )}
                        <span>{r2CredsFeedback.message}</span>
                      </div>
                    )}
                  </form>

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
                          triggerSaveNotification(`R2 업로드 완료: ${url}`);
                        }
                      }}
                    />
                  </div>

                  {/* Cloudflare API Setup Guide */}
                  <div className="bg-neutral-900 text-neutral-200 p-4 rounded-sm text-xs space-y-2">
                    <span className="font-bold text-white block">
                      🔑 Cloudflare R2 API Key Connection Guide
                    </span>
                    <ol className="list-decimal list-inside space-y-1 text-neutral-300 text-[11px] leading-relaxed">
                      <li>Log in to <strong className="text-white">Cloudflare Dashboard</strong> → Go to <strong className="text-white">R2 Object Storage</strong>.</li>
                      <li>Click <strong className="text-white">"Manage R2 API Tokens"</strong> → <strong className="text-white">"Create API Token"</strong> (Permissions: Object Read & Write).</li>
                      <li>위의 <strong className="text-[#F26B21]">R2 자격 증명 등록 폼</strong>에 복사한 Account ID, Access Key ID, Secret Key를 입력하고 저장을 누르면 모든 환경에서 즉시 동기화됩니다.</li>
                    </ol>
                  </div>
                </div>
              );
            })()}

            {/* Resend Email Integration Box */}
                {(() => {
                  const hasResendApiKey = Boolean(content.emailTemplates?.resendApiKey || emailConfigStatus?.hasApiKey || emailConfigStatus?.configured);
                  const maskedResendKey = content.emailTemplates?.resendApiKey
                    ? `${content.emailTemplates.resendApiKey.slice(0, 6)}...${content.emailTemplates.resendApiKey.slice(-4)}`
                    : emailConfigStatus?.maskedApiKey;

                  return (
                    <div className="p-5 bg-blue-50/50 border border-blue-200 rounded-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Mail className="w-5 h-5 text-blue-600" />
                          <h3 className="text-sm font-bold text-neutral-900">Resend 이메일 발송 시스템 (Resend Email Service)</h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                            hasResendApiKey
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border-amber-300'
                          }`}>
                            {hasResendApiKey ? '● Resend API Active & Cloud Synced' : '○ Standby / Preview Mode'}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-neutral-700 leading-relaxed">
                        <strong>Resend</strong>를 통해 웹사이트에서 접수되는 <strong>상업용 공사 견적 문의 알림</strong>과 <strong>관리자 비밀번호 재설정 인증 코드</strong>를 <strong className="text-blue-900">info@topbuildgroup.ca</strong>로 실시간 자동 발송하고, 고객에게도 즉시 <strong>접수 확인 자동 응답 메일(Auto-confirmation)</strong>을 전달합니다.
                      </p>

                      {/* Resend Direct Credentials Form in Tab 9 */}
                      <form onSubmit={handleSaveResendCredentials} autoComplete="off" className="bg-white p-4 border border-blue-200 rounded-sm space-y-4 shadow-xs">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                          <span className="text-xs font-bold text-neutral-900 flex items-center gap-1.5">
                            <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                            <span>Resend API 자격 증명 실시간 동기화 (Cloud Credentials)</span>
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm border ${
                            hasResendApiKey
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                              : 'bg-amber-50 text-amber-700 border-amber-300'
                          }`}>
                            {hasResendApiKey ? `연결됨 (${maskedResendKey || 'Active'})` : '미연결 / Standby'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label className="text-[11px] font-bold text-neutral-800">
                                Resend API Key (re_...)
                              </label>
                              <button
                                type="button"
                                onClick={() => setShowResendKey(!showResendKey)}
                                className="text-[10px] text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                {showResendKey ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                                <span>{showResendKey ? 'Hide' : 'Show'}</span>
                              </button>
                            </div>
                            <input
                              type={showResendKey ? 'text' : 'password'}
                              name="resend-api-key"
                              autoComplete="new-password"
                              data-lpignore="true"
                              data-1p-ignore="true"
                              data-form-type="other"
                              value={resendApiKeyInput}
                              onChange={(e) => setResendApiKeyInput(e.target.value)}
                              placeholder="re_123456789_abcdef..."
                              className="w-full text-xs bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 font-mono focus:outline-none focus:border-blue-600 focus:bg-white"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-neutral-800 block mb-1">
                              발신자 헤더명 & 이메일 (Sender Header)
                            </label>
                            <input
                              type="text"
                              name="resend-from-header"
                              autoComplete="off"
                              value={resendFromEmailInput}
                              onChange={(e) => setResendFromEmailInput(e.target.value)}
                              placeholder="TOPBUILD Group <info@topbuildgroup.ca>"
                              className="w-full text-xs bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 text-neutral-900 font-mono focus:outline-none focus:border-blue-600 focus:bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                          <div className="text-[11px] text-neutral-500">
                            수신 관리자: <strong className="text-neutral-800">info@topbuildgroup.ca</strong>
                          </div>

                          <button
                            type="submit"
                            disabled={isSavingResendCreds}
                            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-sm text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                          >
                            {isSavingResendCreds ? (
                              <>
                                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>동기화 중...</span>
                              </>
                            ) : (
                              <>
                                <Mail className="w-3.5 h-3.5" />
                                <span>Resend 자격 증명 저장 및 클라우드 연결</span>
                              </>
                            )}
                          </button>
                        </div>

                        {resendCredsFeedback && (
                          <div className={`p-2.5 rounded-sm text-xs flex items-center gap-2 border ${
                            resendCredsFeedback.success
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-red-50 text-red-800 border-red-300'
                          }`}>
                            {resendCredsFeedback.success ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                            )}
                            <span>{resendCredsFeedback.message}</span>
                          </div>
                        )}
                      </form>

                      {/* Resend Status Details & Setup Guide */}
                      <div className="p-3 bg-blue-950 text-neutral-200 rounded-sm text-xs space-y-2">
                        <span className="font-bold text-white block">
                          🔑 Resend API 설정 가이드 (.env / Secrets)
                        </span>
                        <ol className="list-decimal list-inside space-y-1 text-neutral-300 text-[11px] leading-relaxed">
                          <li><a href="https://resend.com" target="_blank" rel="noreferrer" className="text-blue-300 underline font-bold">resend.com</a> 가입 후 <strong>API Keys</strong> 메뉴에서 새 API 키를 생성합니다.</li>
                          <li>(선택사항) 도메인 인증: <strong className="text-white">topbuildgroup.ca</strong> 도메인을 Resend Domains에 추가하고 DNS(DKIM/SPF) 레코드를 등록하면 <code className="bg-black/50 px-1 py-0.5 rounded text-orange-300">noreply@topbuildgroup.ca</code>로 발신할 수 있습니다.</li>
                          <li>위 폼에 API Key(re_...)를 입력하고 <strong>저장</strong>을 클릭하면 모든 환경에서 즉시 동기화됩니다.</li>
                        </ol>
                      </div>
                    </div>
                  );
                })()}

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

      {/* Safe Factory Reset Confirmation Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm w-full max-w-md p-6 space-y-4 shadow-2xl border border-red-200">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <span>초기 샘플 데이터로 되돌리기 (주의)</span>
              </h3>
              <button onClick={() => setShowResetModal(false)} className="p-1 text-neutral-400 hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-neutral-700 leading-relaxed">
              실수로 초기화되는 것을 막기 위해 확인 절차가 필요합니다. 계속하시면 현재 작성하신 프로젝트/사진 설정이 초기 샘플로 되돌아갑니다. (초기화 전 백업 스냅샷은 자동 보관됩니다.)
            </p>
            <div>
              <label className="text-[11px] font-bold text-neutral-800 block mb-1">
                계속하려면 아래 입력란에 <span className="font-mono text-red-600">RESET</span> 을 정확히 입력하세요:
              </label>
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="RESET"
                className="w-full text-xs bg-neutral-50 border border-neutral-300 rounded-sm px-3 py-2 font-mono text-neutral-900 focus:outline-none focus:border-red-600"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-[#111111] cursor-pointer"
              >
                취소
              </button>
              <button
                type="button"
                disabled={resetConfirmText.trim() !== 'RESET'}
                onClick={() => {
                  resetToDefaults();
                  setShowResetModal(false);
                  triggerSaveNotification('Reset to defaults');
                }}
                className="bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white px-4 py-2 rounded-sm text-xs font-bold transition-colors cursor-pointer"
              >
                초기화 실행
              </button>
            </div>
          </div>
        </div>
      )}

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

      {/* CMS Sections Menu Customizer Modal */}
      {showCmsNavModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-sm w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-neutral-200 p-5 bg-neutral-50 shrink-0">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#F26B21]" />
                <div>
                  <h3 className="text-base font-bold text-[#111111]">
                    CMS 메뉴 순서 & 탭 문구 설정 (Customize Sidebar Sections)
                  </h3>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    관리자 사이드바의 각 탭 이름(문구)을 직접 변경하고, 위/아래 버튼을 눌러 원하는 순서로 재배치할 수 있습니다.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCmsNavModal(false)}
                className="p-1.5 text-neutral-400 hover:text-[#111111] rounded-xs hover:bg-neutral-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content List */}
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200 mb-3">
                <span className="text-xs font-bold text-neutral-700">
                  사이드바 탭 리스트 ({((content.cmsNavItems && content.cmsNavItems.length > 0) ? content.cmsNavItems : INITIAL_CMS_NAV_ITEMS).length}개)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    updateCmsNavItems(INITIAL_CMS_NAV_ITEMS);
                    triggerSaveNotification('기본 메뉴 순서와 문구로 복원되었습니다.');
                  }}
                  className="text-xs font-bold text-neutral-600 hover:text-neutral-900 flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-300 rounded-sm hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>기본값 복원</span>
                </button>
              </div>

              {((content.cmsNavItems && content.cmsNavItems.length > 0)
                ? content.cmsNavItems
                : INITIAL_CMS_NAV_ITEMS
              ).map((navItem, idx, listArr) => (
                <div
                  key={navItem.id}
                  className="flex items-center gap-2.5 p-2.5 bg-neutral-50 border border-neutral-200 rounded-sm hover:border-neutral-300 transition-colors"
                >
                  {/* Sequence Number */}
                  <span className="w-6 text-center text-xs font-mono font-bold text-neutral-400">
                    {idx + 1}
                  </span>

                  {/* Icon Indicator */}
                  <span className="text-xs font-mono px-2 py-1 bg-white border border-neutral-200 rounded-xs text-neutral-500 font-bold shrink-0">
                    {navItem.id}
                  </span>

                  {/* Custom Label Input */}
                  <input
                    type="text"
                    value={navItem.label}
                    onChange={(e) => {
                      const updated = listArr.map((item, i) =>
                        i === idx ? { ...item, label: e.target.value } : item
                      );
                      updateCmsNavItems(updated);
                      triggerSaveNotification();
                    }}
                    placeholder="탭 이름을 입력하세요"
                    className="flex-1 text-xs bg-white border border-neutral-200 rounded-sm px-3 py-2 text-neutral-900 focus:outline-none focus:border-[#F26B21] transition-colors"
                  />

                  {/* Move Up */}
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      if (idx === 0) return;
                      const updated = [...listArr];
                      const temp = updated[idx - 1];
                      updated[idx - 1] = updated[idx];
                      updated[idx] = temp;
                      updateCmsNavItems(updated);
                      triggerSaveNotification('메뉴 순서가 위로 이동되었습니다.');
                    }}
                    className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-20 disabled:hover:text-neutral-400 cursor-pointer rounded-xs hover:bg-white transition-colors"
                    title="위로 이동"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  {/* Move Down */}
                  <button
                    type="button"
                    disabled={idx === listArr.length - 1}
                    onClick={() => {
                      if (idx === listArr.length - 1) return;
                      const updated = [...listArr];
                      const temp = updated[idx + 1];
                      updated[idx + 1] = updated[idx];
                      updated[idx] = temp;
                      updateCmsNavItems(updated);
                      triggerSaveNotification('메뉴 순서가 아래로 이동되었습니다.');
                    }}
                    className="p-2 text-neutral-400 hover:text-neutral-800 disabled:opacity-20 disabled:hover:text-neutral-400 cursor-pointer rounded-xs hover:bg-white transition-colors"
                    title="아래로 이동"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 bg-neutral-100 border-t border-neutral-200 flex items-center justify-between shrink-0">
              <span className="text-xs text-neutral-500">
                💡 실시간으로 사이드바 탭 순서와 문구가 즉시 반영되며 자동 저장됩니다.
              </span>
              <button
                type="button"
                onClick={() => setShowCmsNavModal(false)}
                className="bg-[#111111] hover:bg-[#F26B21] text-white px-6 py-2 rounded-sm text-xs font-bold transition-colors cursor-pointer"
              >
                완료 (Done)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
