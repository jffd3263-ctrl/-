/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Inbox, 
  Send, 
  Plus, 
  Search, 
  Settings, 
  LogOut, 
  MessageSquare,
  AlertCircle,
  Menu,
  Loader2
} from 'lucide-react';

export default function App() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [emails, setEmails] = useState<any[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | 'all'>('all');
  const [currentView, setCurrentView] = useState<'inbox' | 'compose' | 'sent'>('inbox');
  const [isComposing, setIsComposing] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<any>(null);
  
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isLoadingEmails, setIsLoadingEmails] = useState(false);
  const [showOAuthWarning, setShowOAuthWarning] = useState(false);

  useEffect(() => {
    // Check for auth errors in URL
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'auth_failed') {
      alert("⚠️ عذراً، انتهت صلاحية رمز المصادقة أو تم استخدامه مسبقاً (invalid_grant). حاول تسجيل الدخول مرة أخرى.");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('error') === 'auth_invalid_request') {
      alert("⚠️ طلب مصادقة غير صالح.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Check if user is connected
    fetch('/api/accounts')
      .then(res => res.json())
      .then(data => {
        if (data.connectedAccounts && data.connectedAccounts.length > 0) {
          setAccounts(data.connectedAccounts);
          fetchInbox();
        }
      })
      .catch(err => console.error("Error fetching accounts:", err))
      .finally(() => setIsLoadingAccounts(false));
  }, []);

  const fetchInbox = () => {
    setIsLoadingEmails(true);
    fetch('/api/emails/inbox')
      .then(res => {
        if (!res.ok) throw new Error('Not connected');
        return res.json();
      })
      .then(data => {
        setEmails(data);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoadingEmails(false));
  };

  const handleConnectProvider = (provider: string) => {
    if (provider === 'Gmail') {
      setShowOAuthWarning(true);
    } else {
      alert(`عذراً، ربط ${provider} قيد التطوير ولم نقم بإعداد المفاتيح له بعد.`);
    }
  };

  const handleLogout = () => {
    fetch('/api/auth/logout', { method: 'POST' }).then(() => {
      setAccounts([]);
      setEmails([]);
      setSelectedEmail(null);
    });
  };

  if (isLoadingAccounts) {
    return (
      <div className="h-screen bg-slate-50 flex items-center justify-center font-sans text-slate-800" dir="rtl">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={32} />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans" dir="rtl">
      
      {/* Sidebar - Accounts & Navigation */}
      <div className="w-64 bg-white border-l border-slate-200 flex flex-col hidden md:flex">
        <div className="p-4 border-b border-slate-200 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <MessageSquare size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-900">مدير البريد</h1>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          {/* Main Navigation */}
          <div className="space-y-1 mb-8">
            <button 
              onClick={() => { setCurrentView('inbox'); setSelectedEmail(null); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${currentView === 'inbox' ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100 text-slate-700'}`}
            >
              <Inbox size={18} />
              <span className="font-medium">صندوق الوارد</span>
            </button>
            <button 
              onClick={() => { setCurrentView('sent'); setSelectedEmail(null); }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${currentView === 'sent' ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-100 text-slate-700'}`}
            >
              <Send size={18} />
              <span className="font-medium">المرسلة</span>
            </button>
          </div>

          {/* Connected Accounts */}
          <div className="mb-4 flex items-center justify-between px-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">الحسابات المربوطة</span>
          </div>
          <div className="space-y-1 mb-6">
            <button 
              onClick={() => setSelectedAccount('all')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${selectedAccount === 'all' ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50 text-slate-600'}`}
            >
              <Mail size={16} />
              <span>كل الحسابات</span>
            </button>

            {accounts.map(acc => (
              <button 
                key={acc.id}
                onClick={() => setSelectedAccount(acc.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${selectedAccount === acc.id ? 'bg-slate-100 font-semibold' : 'hover:bg-slate-50 text-slate-600'}`}
              >
                <div className={`w-2 h-2 rounded-full ${acc.provider === 'gmail' ? 'bg-red-500' : 'bg-blue-500'}`}></div>
                <div className="flex flex-col text-right truncate">
                  <span>{acc.name}</span>
                  <span className="text-xs text-slate-400 truncate w-40" title={acc.email}>{acc.email}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Connect New Account */}
          <div className="mt-auto space-y-2">
            <button 
              onClick={() => handleConnectProvider('Gmail')}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-blue-200 bg-blue-50/50 rounded-lg hover:bg-blue-100 text-sm font-medium transition-colors text-blue-700"
            >
              <Plus size={16} /> ربط حساب Gmail
            </button>
             {accounts.length > 0 && (
                 <button 
                 onClick={handleLogout}
                 className="w-full flex items-center justify-center gap-2 px-3 py-2 mt-4 text-sm font-medium transition-colors text-red-600 hover:bg-red-50 rounded-lg"
               >
                 <LogOut size={16} /> تسجيل الخروج
               </button>
             )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-slate-500">
              <Menu size={24} />
            </button>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="البحث في البريد..." 
                className="w-full md:w-80 bg-slate-100 border-transparent focus:bg-white focus:border-blue-500 rounded-full py-2 pl-4 pr-10 outline-none text-sm transition-all"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsComposing(true)}
              disabled={accounts.length === 0}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus size={16} /> رسالة جديدة
            </button>
          </div>
        </header>

        {/* Dynamic Content: Inbox List or Email View */}
        <div className="flex-1 overflow-hidden flex relative">
          
          {/* Email List */}
          <div className={`flex-1 overflow-y-auto ${selectedEmail ? 'hidden lg:block lg:max-w-md border-l border-slate-200 bg-white' : 'bg-white'}`}>
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-lg text-slate-800">
                {currentView === 'inbox' ? 'صندوق الوارد' : 'الرسائل المرسلة'}
              </h2>
              {isLoadingEmails && <Loader2 className="animate-spin text-blue-600" size={16} />}
            </div>
            
            <div className="divide-y divide-slate-100">
              {accounts.length === 0 ? (
                <div className="p-8 text-center flex flex-col items-center justify-center">
                   <AlertCircle className="text-slate-400 mb-2" size={32} />
                   <p className="text-slate-500 text-sm">عليك ربط حساب بريد أولاً لعرض الرسائل.</p>
                   <button 
                    onClick={() => handleConnectProvider('Gmail')}
                    className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100"
                   >
                     ربط حساب Gmail الآن
                   </button>
                </div>
              ) : emails.length === 0 && !isLoadingEmails ? (
                <div className="p-8 text-center">
                   <p className="text-slate-500 text-sm">لا توجد رسائل.</p>
                </div>
              ) : (
                emails.map(email => (
                  <button 
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className={`w-full text-right p-4 hover:bg-slate-50 transition-colors flex flex-col gap-1 ${selectedEmail?.id === email.id ? 'bg-blue-50/50' : ''} ${!email.read ? 'bg-white' : 'opacity-70'}`}
                  >
                    <div className="flex justify-between items-center w-full mb-1">
                      <span className={`text-sm truncate ${!email.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                        {email.from.replace(/<.*>/, '').trim() || email.from}
                      </span>
                      <span className={`text-xs whitespace-nowrap mr-2 ${!email.read ? 'text-blue-600 font-semibold' : 'text-slate-400'}`} dir="ltr">
                        {new Date(email.date).toLocaleDateString('ar')}
                      </span>
                    </div>
                    <h4 className={`text-sm truncate ${!email.read ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>
                      {email.subject || '(بدون موضوع)'}
                    </h4>
                    <p className="text-sm text-slate-500 truncate mt-1">
                      {email.snippet}
                    </p>
                    {/* Show what account received it */}
                    {email.accountEmail && (
                      <span className="text-[10px] mt-2 inline-block px-2 py-0.5 bg-slate-100/80 text-blue-600 border border-slate-200 rounded-md w-max" dir="ltr">
                        {email.accountEmail}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Email Reader / Empty State */}
          <div className={`flex-1 overflow-y-auto bg-slate-50 ${!selectedEmail ? 'hidden lg:flex' : 'flex'}`}>
            {selectedEmail ? (
              <div className="p-6 lg:p-8 w-full max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 lg:p-8">
                  <div className="flex justify-between items-start mb-8">
                    <div className="flex-1 overflow-hidden">
                      <h2 className="text-2xl font-bold text-slate-900 mb-2 truncate">{selectedEmail.subject || '(بدون موضوع)'}</h2>
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold shrink-0">
                          {(selectedEmail.from.charAt(0) || 'U').toUpperCase()}
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-medium text-slate-900 truncate">{selectedEmail.from}</p>
                          <p className="text-xs text-slate-500">إلى: أنا</p>
                        </div>
                      </div>
                    </div>
                    <span className="text-sm text-slate-500 whitespace-nowrap mr-4" dir="ltr">
                      {new Date(selectedEmail.date).toLocaleString('ar')}
                    </span>
                  </div>
                  
                  <div className="prose prose-slate max-w-none bg-slate-50 p-4 rounded-lg border border-slate-100 min-h-[200px]">
                    <p className="text-slate-700 leading-relaxed">
                      {selectedEmail.snippet}...
                    </p>
                    <div className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-400 italic">
                      ملاحظة: هذا التطبيق يقوم حالياً بجلب مقتطف نصي (Snippet) فقط للسرعة. لفتح محتوى الـ HTML، نحتاج للتعديل على نوع الطلب البرمجي.
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t border-slate-100 space-x-2 space-x-reverse">
                    <button className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors">
                      رد
                    </button>
                    <button 
                      onClick={() => setSelectedEmail(null)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors lg:hidden"
                    >
                      عودة للقائمة
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <Mail size={48} className="mb-4 opacity-50" />
                <p className="text-lg font-medium">
                  {accounts.length > 0 ? 'اختر رسالة من القائمة لقراءتها' : 'الرجاء ربط حساب Gmail من القائمة الجانبية'}
                </p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Compose Email Modal Overlay */}
      {isComposing && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold">رسالة جديدة</h3>
              <button 
                onClick={() => setIsComposing(false)}
                className="text-slate-300 hover:text-white"
              >
                &times;
              </button>
            </div>
            
            <div className="p-4 flex flex-col gap-4">
              <div className="flex items-center border-b border-slate-100 pb-2">
                <span className="w-16 text-slate-500 text-sm">إلى:</span>
                <input type="email" className="flex-1 outline-none text-sm text-slate-800" placeholder="example@email.com" />
              </div>
              <div className="flex items-center border-b border-slate-100 pb-2">
                <span className="w-16 text-slate-500 text-sm">إرسال من:</span>
                <select className="flex-1 outline-none text-sm text-slate-800 bg-transparent">
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.email}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center border-b border-slate-100 pb-2">
                <span className="w-16 text-slate-500 text-sm">الموضوع:</span>
                <input type="text" className="flex-1 outline-none text-sm text-slate-800" />
              </div>
              
              <textarea 
                className="w-full h-64 outline-none resize-none text-sm text-slate-800 pt-2" 
                placeholder="اكتب رسالتك هنا..."
              ></textarea>
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
              <button 
                onClick={() => setIsComposing(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={() => {
                  alert('ميزة الإرسال تحتاج إضافة دالة Send في الـ Backend. حالياً جلب البيانات هو المفعل.');
                  setIsComposing(false);
                }}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                إرسال <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OAuth Warning Modal */}
      {showOAuthWarning && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
              <h3 className="font-bold">تنبيه قبل تسجيل الدخول</h3>
              <button onClick={() => setShowOAuthWarning(false)} className="text-slate-300 hover:text-white">&times;</button>
            </div>
            <div className="p-6 text-slate-700 text-sm leading-relaxed">
              <p className="mb-4">بما أن التطبيق قيد التطوير ولم يتم نشره رسمياً، <strong>سترفض Google تسجيل دخول أي حساب لم تقم بإضافته يدوياً بقائمة الاختبار</strong>.</p>
              
              <div className="bg-blue-50 border-r-4 border-blue-500 p-3 mb-6 rounded text-blue-900">
                1. اضغط على الزر أدناه لفتح لوحة تحكم Google.<br/>
                2. أضف البريد الذي تريد استخدامه.<br/>
                3. عد إلى هنا واضغط <strong>متابعة</strong>.
              </div>

              <a 
                href="https://console.cloud.google.com/auth/audience?project=fresh-yen-494303-h4" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block w-full text-center py-2 mb-2 bg-slate-100 text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Settings size={16} /> إضافة البريد في منصة Google
              </a>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 space-x-2 space-x-reverse">
              <button 
                onClick={() => setShowOAuthWarning(false)} 
                className="px-4 py-2 text-slate-600 hover:bg-slate-200 rounded-lg text-sm font-medium transition-colors"
              >
                إلغاء
              </button>
              <button 
                onClick={() => { window.location.href = '/api/auth/gmail'; }} 
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                متابعة لتسجيل الدخول
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
