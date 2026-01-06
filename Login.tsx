import React, { useState } from 'react';
import { User, UserRole, UserStatus } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, users }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [entityName, setEntityName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.PHARMACIST);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      // البحث عن المستخدم برقم الهاتف (محاكاة للدخول الحقيقي)
      const user = users.find(u => u.phone === phone);
      // ملاحظة: في النسخة الإنتاجية يتم التحقق من كلمة المرور عبر Firebase Auth
      if (user) {
        onLogin(user);
      } else {
        alert("خطأ: رقم الهاتف غير مسجل أو كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.");
      }
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        code: (role === UserRole.PHARMACIST ? 'PH-' : 'WH-') + Math.floor(1000 + Math.random() * 9000),
        name,
        phone,
        role,
        status: UserStatus.PENDING,
        entityName
      };
      onRegister(newUser);
      alert("تم استلام طلب التسجيل بنجاح! حسابك الآن قيد المراجعة من قبل الإدارة لتفعيل الدخول.");
      setIsLogin(true);
    }
  };

  const handleGoogleLogin = () => {
    alert("هذه الميزة متاحة فقط في النسخة المدفوعة المربوطة بـ Firebase.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-['Cairo']">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] shadow-2xl w-full max-w-md border border-emerald-50 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-50 rounded-full blur-3xl opacity-50"></div>
        
        <div className="text-center mb-10 relative">
          <div className="w-20 h-20 bg-emerald-600 rounded-[2rem] mx-auto mb-6 flex items-center justify-center shadow-2xl shadow-emerald-200 transform hover:rotate-12 transition-transform duration-500">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-emerald-950 mb-2 tracking-tight">DawaaConnect</h1>
          <p className="text-gray-400 text-sm font-bold tracking-wide">
            {isLogin ? 'أهلاً بك مجدداً في سوقك الذكي' : 'انضم لأكبر شبكة دوائية في مصر'}
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-5 relative">
          {!isLogin && (
            <div className="space-y-4 animate-fade-in">
              <div className="relative">
                <input required placeholder="الاسم الكامل" className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-bold placeholder:text-gray-300" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="relative">
                <input required placeholder="اسم المنشأة (صيدلية/مخزن)" className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-bold placeholder:text-gray-300" value={entityName} onChange={e => setEntityName(e.target.value)} />
              </div>
              <div className="relative">
                <select className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-black text-emerald-900 appearance-none cursor-pointer" value={role} onChange={e => setRole(e.target.value as UserRole)}>
                  <option value={UserRole.PHARMACIST}>أنا صيدلي (للمقارنة والشراء)</option>
                  <option value={UserRole.WAREHOUSE}>أنا صاحب مخزن (لعرض الخصومات)</option>
                </select>
                <div className="absolute left-6 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-600">▼</div>
              </div>
            </div>
          )}

          <div className="relative">
            <input 
              type="tel" 
              required 
              placeholder="رقم الهاتف المسجل" 
              className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-bold placeholder:text-gray-300" 
              value={phone} 
              onChange={e => setPhone(e.target.value)} 
            />
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300">📞</div>
          </div>

          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"} 
              required 
              placeholder="كلمة المرور" 
              className="w-full px-6 py-4 bg-gray-50 border-2 border-transparent focus:border-emerald-500 focus:bg-white rounded-2xl outline-none transition-all font-bold placeholder:text-gray-300" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-emerald-600 hover:text-emerald-700 font-black text-xs transition-colors"
            >
              {showPassword ? 'إخفاء' : 'إظهار'}
            </button>
            <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 text-gray-300 hidden md:block">🔑</div>
          </div>
          
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-emerald-100 transition-all transform active:scale-95 text-lg mt-4">
            {isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="h-px bg-gray-100 flex-1"></div>
          <span className="text-gray-300 text-[10px] font-black uppercase tracking-widest px-2">أو عبر</span>
          <div className="h-px bg-gray-100 flex-1"></div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          className="w-full border-2 border-gray-50 hover:border-emerald-100 hover:bg-emerald-50/30 text-gray-700 font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-3 mb-8 group"
        >
          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.13-.45-4.63H24v9.3h12.91c-.58 2.85-2.2 5.39-4.75 7.14l7.65 5.94c4.44-4.16 7.17-10.24 7.17-17.75z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.65-5.94c-2.2 1.48-5.01 2.35-8.24 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
          جوجل
        </button>

        <div className="text-center">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setPhone('');
              setPassword('');
            }} 
            className="text-emerald-600 text-sm font-black hover:text-emerald-800 transition-colors py-2 px-4 hover:bg-emerald-50 rounded-xl"
          >
            {isLogin ? 'ليس لديك حساب؟ اشترك مجاناً' : 'لديك حساب بالفعل؟ سجل دخول الآن'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;