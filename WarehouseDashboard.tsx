
import React, { useState, useMemo } from 'react';
import { Medicine, Order, User, FlashSale, OrderStatus } from '../types';
import { parseMedicineList } from '../services/geminiService';

interface WarehouseDashboardProps {
  currentUser: User;
  medicines: Medicine[];
  flashSales: FlashSale[];
  orders: Order[];
  onUpload: (newMeds: Medicine[]) => void;
  onUpdateFlashSales: (sales: FlashSale[]) => void;
}

const WarehouseDashboard: React.FC<WarehouseDashboardProps> = ({ currentUser, medicines, flashSales, orders, onUpload, onUpdateFlashSales }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [view, setView] = useState<'inventory' | 'orders' | 'flash' | 'analytics'>('analytics');

  const myInventory = medicines.filter(m => m.warehouseId === currentUser.id);
  const myOrders = orders.filter(o => o.warehouseId === currentUser.id);
  
  const analytics = useMemo(() => {
    const totalSales = myOrders.filter(o => o.status !== OrderStatus.CANCELLED).reduce((sum, o) => sum + o.totalPrice, 0);
    const pendingCount = myOrders.filter(o => o.status === OrderStatus.PENDING).length;
    const itemsVolume = myOrders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
    return { totalSales, pendingCount, itemsVolume };
  }, [myOrders]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        const parsed = await parseMedicineList(base64);
        const newMeds: Medicine[] = parsed.map((item: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: item.name,
          officialPrice: item.officialPrice,
          discount: item.discount,
          warehouseId: currentUser.id,
          warehouseName: currentUser.entityName
        }));
        onUpload(newMeds);
        alert(`تم رفع ${newMeds.length} صنف بنجاح!`);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("حدث خطأ أثناء معالجة الصورة، يرجى المحاولة مرة أخرى.");
    } finally { setIsUploading(false); }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-emerald-900">{currentUser.entityName}</h2>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest">كود: {currentUser.code}</p>
          </div>
          <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">🏢</div>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl overflow-x-auto no-scrollbar">
          {['analytics', 'orders', 'inventory'].map((v) => (
            <button 
              key={v}
              onClick={() => setView(v as any)} 
              className={`flex-1 px-4 py-2 rounded-lg text-[10px] font-black transition-all whitespace-nowrap ${view === v ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
            >
              {v === 'analytics' ? 'التحليلات' : v === 'orders' ? 'الطلبات' : 'المخزون'}
            </button>
          ))}
        </div>
      </div>

      {view === 'analytics' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-emerald-50">
              <p className="text-gray-400 text-[9px] font-black uppercase mb-1">المبيعات</p>
              <p className="text-lg font-black text-emerald-600">{analytics.totalSales.toLocaleString()} ج.م</p>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-emerald-50">
              <p className="text-gray-400 text-[9px] font-black uppercase mb-1">طلبات جديدة</p>
              <p className="text-lg font-black text-emerald-600">{analytics.pendingCount}</p>
            </div>
          </div>
          
          <div className="bg-emerald-900 p-8 rounded-[2.5rem] text-white space-y-4">
            <h3 className="text-lg font-black">تحديث المخزون الذكي</h3>
            <p className="text-emerald-200 text-xs font-bold leading-relaxed">صور قائمة الأدوية الورقية أو ارفع ملف PDF وسيقوم الذكاء الاصطناعي باستخراج الأسعار فوراً.</p>
            <label className={`w-full py-4 rounded-2xl cursor-pointer bg-white text-emerald-900 font-black flex items-center justify-center gap-2 shadow-xl ${isUploading ? 'opacity-50' : ''}`}>
              {isUploading ? 'جاري التحليل...' : '📷 تصوير القائمة'}
              <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
            </label>
          </div>
        </div>
      )}

      {view === 'orders' && (
        <div className="space-y-4">
          {myOrders.map(order => (
            <div key={order.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-black text-emerald-900 text-sm">{order.pharmacistName}</h4>
                <span className="text-[9px] bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg font-black">{order.status}</span>
              </div>
              <div className="pt-4 border-t border-dashed border-gray-100 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] font-black">الإجمالي</span>
                <span className="text-lg font-black text-emerald-600">{order.totalPrice.toFixed(2)} ج.م</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'inventory' && (
        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
            <span className="text-xs font-black text-gray-500">قائمة الأصناف ({myInventory.length})</span>
          </div>
          <div className="divide-y divide-gray-50">
            {myInventory.map(item => (
              <div key={item.id} className="p-4 flex justify-between items-center">
                <div>
                  <p className="font-black text-sm text-gray-800">{item.name}</p>
                  <p className="text-[10px] text-emerald-600 font-bold">خصم %{item.discount}</p>
                </div>
                <p className="font-black text-gray-900 text-sm">{(item.officialPrice * (1 - item.discount / 100)).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseDashboard;
