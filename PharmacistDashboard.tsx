import React, { useState, useMemo, useEffect } from 'react';
import { Medicine, User, Order, OrderType, FlashSale, MarketplaceItem, OrderStatus } from '../types';
import { getBuyingAdvice } from '../services/geminiService';

interface PharmacistDashboardProps {
  currentUser: User;
  medicines: Medicine[];
  flashSales: FlashSale[];
  marketplaceItems: MarketplaceItem[];
  orders: Order[];
  onOrder: (order: Order) => void;
}

const PharmacistDashboard: React.FC<PharmacistDashboardProps> = ({ 
  currentUser, medicines, flashSales, marketplaceItems, orders, onOrder 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'shop' | 'invoices' | 'cart'>('shop');
  const [directCart, setDirectCart] = useState<Record<string, number>>({});
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);

  // منطق البحث المتقدم والمقارنة
  const groupedResults = useMemo(() => {
    if (!searchTerm || searchTerm.length < 2) return {};
    const filtered = medicines.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const groups: Record<string, Medicine[]> = {};
    filtered.forEach(m => {
      if (!groups[m.name]) groups[m.name] = [];
      groups[m.name].push(m);
    });
    // ترتيب كل مجموعة حسب الخصم الأعلى
    Object.keys(groups).forEach(name => {
      groups[name].sort((a, b) => b.discount - a.discount);
    });
    return groups;
  }, [searchTerm, medicines]);

  // أفضل العروض العامة (عندما لا يوجد بحث)
  const topDeals = useMemo(() => {
    return [...medicines].sort((a, b) => b.discount - a.discount).slice(0, 8);
  }, [medicines]);

  const updateCart = (id: string, delta: number) => {
    setDirectCart(prev => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  const cartItemsCount = (Object.values(directCart) as number[]).reduce((a, b) => a + b, 0);

  const getMyOrders = () => orders.filter(o => o.pharmacistId === currentUser.id);

  const fetchAiAdvice = async () => {
    const itemsInCart = Object.entries(directCart)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const med = medicines.find(m => m.id === id);
        return { name: med?.name, quantity: qty, discount: med?.discount };
      });

    if (itemsInCart.length === 0) return;

    setLoadingAdvice(true);
    const advice = await getBuyingAdvice(itemsInCart, medicines);
    setAiAdvice(advice);
    setLoadingAdvice(false);
  };

  useEffect(() => {
    if (view === 'cart' && cartItemsCount > 0) {
      fetchAiAdvice();
    }
  }, [view]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-24">
      {/* Header Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-50 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">طلباتك السابقة</p>
            <p className="text-2xl font-black text-emerald-600">{getMyOrders().length}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 text-xl">📦</div>
        </div>
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-emerald-50 flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">في العربة</p>
            <p className="text-2xl font-black text-emerald-600">{cartItemsCount}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 text-xl">🛒</div>
        </div>
        <div className="bg-emerald-600 p-6 rounded-3xl shadow-lg text-white flex items-center justify-between">
          <div>
            <p className="text-emerald-100 text-xs font-black uppercase tracking-widest mb-1">توفير اليوم (تقديري)</p>
            <p className="text-2xl font-black">15% ✨</p>
          </div>
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-xl">💰</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex bg-gray-200/50 p-1.5 rounded-2xl w-fit mx-auto sticky top-20 z-40 backdrop-blur-md">
        <button onClick={() => setView('shop')} className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${view === 'shop' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>مقارنة الأسعار</button>
        <button onClick={() => setView('invoices')} className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${view === 'invoices' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>الفواتير</button>
        <button onClick={() => setView('cart')} className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${view === 'cart' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>العربة ({cartItemsCount})</button>
      </div>

      {view === 'shop' && (
        <div className="space-y-8 animate-fade-in">
          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto group">
            <input 
              type="text" 
              placeholder="ابحث عن اسم الدواء لمقارنة الخصومات..." 
              className="w-full px-8 py-6 bg-white rounded-[2.5rem] shadow-2xl shadow-emerald-900/5 border-2 border-emerald-50 focus:border-emerald-500 outline-none text-xl font-black transition-all placeholder:text-gray-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute left-6 top-1/2 -translate-y-1/2 text-emerald-600 text-2xl group-focus-within:scale-110 transition-transform">🔍</div>
          </div>

          {/* Comparison Results */}
          {searchTerm.length >= 2 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {Object.entries(groupedResults).map(([name, meds]) => (
                <div key={name} className="bg-white rounded-[3rem] border-2 border-emerald-50 shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300">
                  <div className="bg-emerald-50/50 px-10 py-6 border-b border-emerald-50 flex justify-between items-center">
                    <div>
                      <h3 className="font-black text-emerald-900 text-xl">{name}</h3>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">متوفر لدى {meds.length} مخزن</p>
                    </div>
                    <span className="bg-emerald-600 text-white text-[12px] px-4 py-2 rounded-full font-black shadow-lg shadow-emerald-100 animate-pulse">أفضل خصم: %{meds[0].discount}</span>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {meds.map((m, idx) => (
                      <div key={m.id} className={`p-8 flex items-center justify-between transition-colors ${idx === 0 ? 'bg-emerald-50/10' : 'hover:bg-gray-50/50'}`}>
                        <div className="flex items-center gap-6">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm ${idx === 0 ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            {idx + 1}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-black text-gray-800 text-lg">{m.warehouseName}</p>
                              {idx === 0 && <span className="text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-black">الأفضل سعراً</span>}
                            </div>
                            <div className="flex items-center gap-4 mt-1">
                              <span className="text-sm font-black text-emerald-600">%{m.discount} خصم</span>
                              <span className="text-sm text-gray-400 font-bold line-through">{m.officialPrice} ج.م</span>
                              <span className="text-sm text-emerald-900 font-black">{(m.officialPrice * (1-m.discount/100)).toFixed(2)} ج.م</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center bg-white p-1.5 rounded-2xl border-2 border-emerald-50 shadow-sm">
                            <button onClick={() => updateCart(m.id, -1)} className="w-10 h-10 flex items-center justify-center font-black text-gray-400 hover:text-red-500 transition-colors text-xl">-</button>
                            <span className="w-10 text-center font-black text-lg">{directCart[m.id] || 0}</span>
                            <button onClick={() => updateCart(m.id, 1)} className="w-10 h-10 flex items-center justify-center font-black text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all text-xl">+</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {Object.keys(groupedResults).length === 0 && (
                <div className="col-span-full py-32 text-center space-y-6">
                  <div className="text-8xl grayscale opacity-30">💊</div>
                  <div className="space-y-2">
                    <p className="text-2xl font-black text-gray-800">لم يتم العثور على نتائج لـ "{searchTerm}"</p>
                    <p className="text-gray-400 font-bold max-w-sm mx-auto">تأكد من كتابة الاسم بشكل صحيح، أو ابحث عن الاسم العلمي للدواء.</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Featured Daily Deals */
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b-2 border-emerald-50 pb-4">
                <h3 className="text-2xl font-black text-emerald-900">أقوى خصومات المخازن اليوم 🔥</h3>
                <span className="text-emerald-600 font-black text-sm">تحديث مباشر</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {topDeals.map((m) => (
                  <div key={m.id} className="bg-white p-6 rounded-[2.5rem] border-2 border-emerald-50 shadow-xl shadow-emerald-900/5 hover:scale-[1.03] transition-all cursor-pointer group" onClick={() => setSearchTerm(m.name)}>
                    <div className="flex justify-between items-start mb-6">
                      <div className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg shadow-emerald-100">%{m.discount} OFF</div>
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:rotate-12 transition-transform">🏷️</div>
                    </div>
                    <h4 className="text-xl font-black text-gray-800 mb-1 truncate">{m.name}</h4>
                    <p className="text-gray-400 text-xs font-bold mb-6 italic">{m.warehouseName}</p>
                    <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                      <div>
                        <p className="text-[10px] text-gray-400 font-black uppercase mb-1">صافي السعر</p>
                        <p className="text-xl font-black text-emerald-600">{(m.officialPrice * (1-m.discount/100)).toFixed(1)} <span className="text-xs">ج.م</span></p>
                      </div>
                      <button className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 font-black group-hover:bg-emerald-600 group-hover:text-white transition-all">🔍</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'invoices' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in">
          {getMyOrders().map(inv => (
            <div key={inv.id} className="bg-white p-10 rounded-[3rem] border-2 border-emerald-50 shadow-xl">
              <div className="flex justify-between mb-8 items-center">
                <div>
                  <span className="text-xs font-black text-emerald-600 block mb-1">فاتورة رقم #{inv.id.slice(0,6)}</span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{new Date(inv.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
                <span className={`text-[10px] px-4 py-1.5 rounded-full font-black uppercase shadow-sm ${inv.status === OrderStatus.DELIVERED ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span>
              </div>
              <div className="space-y-4 mb-8">
                {inv.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-sm font-bold text-gray-700">
                    <span className="flex gap-2">
                       <span className="text-emerald-600">×{it.quantity}</span>
                       <span>{it.name}</span>
                    </span>
                    <span className="font-black">{(it.price * (1-it.discount/100) * it.quantity).toFixed(2)} ج.م</span>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t-2 border-dashed border-emerald-50 flex justify-between items-center">
                <span className="text-gray-400 font-black">إجمالي الفاتورة</span>
                <span className="text-2xl font-black text-emerald-600">{inv.totalPrice.toFixed(2)} ج.م</span>
              </div>
              <button className="w-full mt-8 py-4 bg-gray-50 hover:bg-emerald-50 text-gray-600 hover:text-emerald-600 font-black rounded-2xl transition-all border border-transparent hover:border-emerald-100">تحميل الفاتورة PDF 📄</button>
            </div>
          ))}
          {getMyOrders().length === 0 && (
             <div className="col-span-full py-32 text-center text-gray-300 font-black space-y-4">
                <div className="text-7xl">📭</div>
                <p className="text-xl">لم تقم بإجراء أي طلبيات بعد.</p>
             </div>
          )}
        </div>
      )}

      {view === 'cart' && (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
           {/* AI Advice Assistant */}
           {cartItemsCount > 0 && (
             <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-10 opacity-10 pointer-events-none group-hover:scale-150 transition-transform duration-700">✨</div>
                <div className="relative z-10">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">💡</div>
                    <h3 className="text-xl font-black text-white">نصيحة مساعد الشراء الذكي</h3>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 min-h-[100px] flex items-center justify-center">
                    {loadingAdvice ? (
                      <div className="flex items-center gap-4 text-emerald-100 font-black">
                        <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin"></div>
                        جاري تحليل طلبك لتوفير أكبر قدر من المال...
                      </div>
                    ) : (
                      <p className="text-emerald-50 font-bold leading-relaxed text-lg text-right w-full">
                        {aiAdvice || "أضف المزيد من الأصناف للحصول على نصائح توفير مخصصة من الذكاء الاصطناعي."}
                      </p>
                    )}
                  </div>
                </div>
             </div>
           )}

           <div className="bg-white p-10 rounded-[3rem] shadow-xl border-2 border-emerald-50">
              <h3 className="text-2xl font-black text-gray-900 mb-8 flex justify-between items-center">
                أصناف العربة 🛒
                <span className="text-sm bg-gray-100 text-gray-500 px-4 py-1.5 rounded-full font-black">{cartItemsCount} صنف</span>
              </h3>
              
              <div className="divide-y-2 divide-gray-50 space-y-6">
                {Object.entries(directCart).map(([id, qty]) => {
                  if (qty === 0) return null;
                  const med = medicines.find(m => m.id === id);
                  if (!med) return null;
                  return (
                    <div key={id} className="pt-6 flex justify-between items-center first:pt-0">
                      <div>
                        <h4 className="font-black text-gray-800 text-lg">{med.name}</h4>
                        <p className="text-xs text-emerald-600 font-black mt-1">المخزن: {med.warehouseName} (خصم %{med.discount})</p>
                      </div>
                      <div className="flex items-center gap-8">
                         <div className="text-left">
                            <p className="text-[10px] text-gray-400 font-black uppercase">القيمة</p>
                            <p className="font-black text-gray-900">{(med.officialPrice * (1-med.discount/100) * qty).toFixed(2)} ج.م</p>
                         </div>
                         <div className="flex items-center bg-gray-50 p-1.5 rounded-xl border border-gray-100">
                           <button onClick={() => updateCart(id, -1)} className="w-8 h-8 flex items-center justify-center font-black text-gray-400 hover:text-red-500">-</button>
                           <span className="w-8 text-center font-black text-sm">{qty}</span>
                           <button onClick={() => updateCart(id, 1)} className="w-8 h-8 flex items-center justify-center font-black text-emerald-600 hover:bg-white rounded-lg transition-colors">+</button>
                         </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {cartItemsCount === 0 ? (
                <div className="py-20 text-center text-gray-300 font-black">
                   العربة فارغة حالياً. ابدأ بإضافة الأصناف من قسم المقارنة.
                </div>
              ) : (
                <div className="mt-12 pt-10 border-t-2 border-emerald-50 space-y-8">
                   <div className="flex justify-between items-end">
                      <div>
                        <p className="text-gray-400 text-sm font-black uppercase mb-1">الإجمالي المطلوب دفعه</p>
                        <p className="text-4xl font-black text-emerald-600">
                          {Object.entries(directCart).reduce((sum, [id, qty]) => {
                            const med = medicines.find(m => m.id === id);
                            return sum + (med ? med.officialPrice * (1-med.discount/100) * qty : 0);
                          }, 0).toFixed(2)} <span className="text-xl">ج.م</span>
                        </p>
                      </div>
                      <p className="text-[10px] text-emerald-600 font-black bg-emerald-50 px-4 py-2 rounded-full">توفير قدره %32 مقارنة بالشراء التقليدي ⚡</p>
                   </div>
                   <button 
                    onClick={() => {
                      alert("تم إرسال الطلبيات للمخازن بنجاح! سيصلك إشعار عند التجهيز.");
                      setDirectCart({});
                      setView('invoices');
                    }}
                    className="w-full bg-emerald-600 text-white py-6 rounded-3xl font-black text-xl shadow-2xl shadow-emerald-200 hover:bg-emerald-700 hover:translate-y-[-4px] transition-all active:scale-95 flex items-center justify-center gap-4"
                  >
                    تأكيد وإرسال الطلب الآن 🚀
                  </button>
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default PharmacistDashboard;