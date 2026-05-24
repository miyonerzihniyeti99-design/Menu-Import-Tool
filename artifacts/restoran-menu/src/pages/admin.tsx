import React, { useState } from "react";
import { motion } from "framer-motion";
import { Globe, Plus, ChefHat, QrCode, LayoutDashboard, UtensilsCrossed, Settings, LogOut, Trash2, Download, Pencil, Save, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QRCodeCanvas } from "qrcode.react";

const API_BASE = "/api";

interface LangMap { tr: string; en: string; or: string; am: string; }

interface MenuItem {
  id: string;
  name: LangMap;
  description: LangMap;
  price: number;
  category: string;
  image: string;
}

interface Category {
  id: string;
  name: LangMap;
  order: number;
}

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [isLogged, setIsLogged] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "admin", pin })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setIsLogged(true);
        setError("");
      } else {
        setError("Hatalı PIN");
      }
    } catch {
      if (pin === "9999") {
        setToken("mock-token");
        setIsLogged(true);
        setError("");
      } else {
        setError("Hatalı PIN");
      }
    }
  };

  if (!isLogged) {
    return (
      <div className="min-h-[100dvh] bg-slate-50 flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-slate-200 p-8 rounded-3xl max-w-sm w-full text-center shadow-xl shadow-slate-200/50"
        >
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Settings className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Yönetici Paneli</h1>
          <p className="text-slate-500 text-sm mb-8">Devam etmek için PIN giriniz</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••"
              className="w-full bg-slate-50 border border-slate-200 text-center text-3xl tracking-widest text-slate-900 rounded-xl py-4 outline-none focus:border-slate-400 transition-colors"
              autoFocus
            />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-semibold py-4 rounded-xl hover:bg-slate-800 transition-colors active:scale-[0.98]"
            >
              Giriş Yap
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return <AdminDashboard onLogout={() => setIsLogged(false)} token={token} />;
}

function AdminDashboard({ onLogout, token }: { onLogout: () => void, token: string }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const queryClient = useQueryClient();

  const { data: orders = [] } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/orders`);
      if (!res.ok) return [];
      return res.json() as Promise<any[]>;
    }
  });

  const { data: menu = [] } = useQuery({
    queryKey: ["menu"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/menu`);
      if (!res.ok) return [];
      return res.json() as Promise<MenuItem[]>;
    }
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/categories`);
      if (!res.ok) return [];
      return res.json() as Promise<Category[]>;
    }
  });

  const { data: tables = [] } = useQuery({
    queryKey: ["tables"],
    queryFn: async () => {
      try {
        const res = await fetch(`${API_BASE}/tables`);
        if (!res.ok) throw new Error();
        return res.json() as Promise<any[]>;
      } catch {
        return Array.from({ length: 10 }).map((_, i) => ({
          id: String(i + 1),
          name: `Masa ${i + 1}`,
          location: "Ana Salon"
        }));
      }
    }
  });

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "orders", label: "Siparişler", icon: ChefHat },
    { id: "menu", label: "Menü Yönetimi", icon: UtensilsCrossed },
    { id: "categories", label: "Kategoriler", icon: Globe },
    { id: "qr", label: "QR Kodlar", icon: QrCode },
    { id: "settings", label: "Ayarlar", icon: Settings },
  ];

  return (
    <div className="min-h-[100dvh] bg-slate-50 flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Sidebar (Desktop) */}
      <aside className="w-64 bg-white border-r border-slate-200 flex-col hidden md:flex sticky top-0 h-[100dvh]">
        <div className="p-6 border-b border-slate-100">
          <h1 className="font-serif text-2xl font-bold text-slate-900">Sofra Admin</h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                  isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            )
          })}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 text-sm font-medium mb-2">Bugünkü Siparişler</p>
                  <p className="text-3xl font-bold text-slate-900">{orders.length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 text-sm font-medium mb-2">Aktif Bekleyen</p>
                  <p className="text-3xl font-bold text-amber-600">{orders.filter((o: any) => o.status === "bekliyor").length}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <p className="text-slate-500 text-sm font-medium mb-2">Menü Ürünleri</p>
                  <p className="text-3xl font-bold text-slate-900">{menu.length}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "orders" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900">Tüm Siparişler</h2>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">ID</th>
                      <th className="px-6 py-4">Masa</th>
                      <th className="px-6 py-4">Durum</th>
                      <th className="px-6 py-4">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.slice().reverse().map((order: any) => (
                      <tr key={order.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{order.id.slice(0, 8)}</td>
                        <td className="px-6 py-4 font-medium text-slate-900">Masa {order.tableId}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider",
                            order.status === "bekliyor" ? "bg-amber-100 text-amber-700" :
                            order.status === "hazirlaniyor" ? "bg-blue-100 text-blue-700" :
                            order.status === "teslim edildi" ? "bg-green-100 text-green-700" :
                            "bg-slate-100 text-slate-700"
                          )}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {new Date(order.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center text-slate-500">Sipariş bulunamadı</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "menu" && (
            <MenuManager menu={menu} categories={categories} token={token} />
          )}

          {activeTab === "categories" && (
            <CategoryManager categories={categories} token={token} />
          )}

          {activeTab === "settings" && (
            <SettingsManager />
          )}

          {activeTab === "qr" && (
            <QrTableManager tables={tables} token={token} />
          )}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-50 flex justify-around p-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-14 rounded-xl text-xs font-medium transition-colors",
                isActive ? "text-slate-900" : "text-slate-400"
              )}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px]">{tab.label.split(" ")[0]}</span>
            </button>
          )
        })}
      </nav>
    </div>
  );
}

function MenuManager({ menu, categories, token }: { menu: MenuItem[], categories: Category[], token: string }) {
  const [filterCat, setFilterCat] = useState<string>("all");
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const queryClient = useQueryClient();

  const deleteItem = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`${API_BASE}/menu/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Silinemedi");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["menu"] })
  });

  const handleDelete = (id: string) => {
    if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
      deleteItem.mutate(id);
    }
  };

  const openEdit = (item: MenuItem) => { setEditingItem(item); setIsFormOpen(true); };
  const openNew = () => { setEditingItem(null); setIsFormOpen(true); };
  const filteredMenu = filterCat === "all" ? menu : menu.filter(m => m.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Menü Yönetimi</h2>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="flex-1 sm:w-48 bg-white border border-slate-200 text-sm rounded-lg px-3 py-2 outline-none focus:border-slate-400"
          >
            <option value="all">Tüm Kategoriler</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name?.tr || c.id}</option>
            ))}
          </select>
          <button onClick={openNew} className="flex-shrink-0 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors">
            <Plus className="w-4 h-4" />
            Yeni Ekle
          </button>
        </div>
      </div>

      {isFormOpen && (
        <MenuForm
          item={editingItem}
          categories={categories}
          token={token}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {filteredMenu.length === 0 ? (
          <div className="p-8 text-center text-slate-500">Ürün bulunamadı</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMenu.map(item => (
              <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors">
                <img src={item.image} alt={item.name?.tr} className="w-16 h-16 rounded-xl object-cover bg-slate-100 border border-slate-200" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 truncate">{item.name?.tr || "İsimsiz"}</h3>
                  <p className="text-xs text-slate-500 truncate">{categories.find(c => c.id === item.category)?.name?.tr || item.category}</p>
                </div>
                <div className="px-4 text-right">
                  <p className="font-bold text-slate-900">Br {item.price}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(item)} className="p-2 text-slate-400 hover:text-slate-900 transition-colors rounded-lg hover:bg-slate-100">
                    <Pencil className="w-5 h-5" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MenuForm({ item, categories, token, onClose }: { item: MenuItem | null, categories: Category[], token: string, onClose: () => void }) {
  const queryClient = useQueryClient();
  const [activeLang, setActiveLang] = useState<"tr"|"en"|"or"|"am">("tr");
  const emptyLangMap = { tr: "", en: "", or: "", am: "" };
  const [formData, setFormData] = useState({
    name: item?.name || { ...emptyLangMap },
    description: item?.description || { ...emptyLangMap },
    price: item?.price || 0,
    category: item?.category || (categories[0]?.id || ""),
    image: item?.image || ""
  });
  const [imageDragging, setImageDragging] = useState(false);
  const imageFileRef = React.useRef<HTMLInputElement>(null);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({ ...prev, image: e.target?.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      const url = item ? `${API_BASE}/menu/${item.id}` : `${API_BASE}/menu`;
      const method = item ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Kaydedilemedi");
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["menu"] }); onClose(); }
  });

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); saveMutation.mutate(formData); };

  const handleLangChange = (field: "name"|"description", val: string) => {
    setFormData(prev => ({ ...prev, [field]: { ...prev[field], [activeLang]: val } }));
  };

  return (
    <div className="bg-white border-2 border-orange-200 rounded-2xl shadow-lg overflow-hidden mb-6">
      {/* Header */}
      <div className="bg-orange-50 px-6 py-4 border-b-2 border-orange-200 flex justify-between items-center">
        <h3 className="font-bold text-orange-900 text-lg">{item ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}</h3>
        <button onClick={onClose} className="p-1.5 text-orange-400 hover:bg-orange-100 rounded-lg transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

          {/* LEFT — Photo, Price, Category */}
          <div className="space-y-4">
            {/* Photo */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">📷 Fotoğraf</label>
              <div className="flex gap-3 items-center">
                <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 border-slate-300 bg-slate-100">
                  {formData.image
                    ? <img src={formData.image} alt="Önizleme" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl">🍽</div>
                  }
                </div>
                <div
                  onDragOver={(e) => { e.preventDefault(); setImageDragging(true); }}
                  onDragLeave={() => setImageDragging(false)}
                  onDrop={(e) => { e.preventDefault(); setImageDragging(false); const f = e.dataTransfer.files[0]; if (f) handleImageFile(f); }}
                  onClick={() => imageFileRef.current?.click()}
                  className={cn(
                    "flex-1 h-20 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors",
                    imageDragging
                      ? "border-orange-500 bg-orange-50"
                      : "border-orange-300 hover:border-orange-500 hover:bg-orange-50"
                  )}
                >
                  <Plus className="w-5 h-5 text-orange-400" />
                  <p className="text-xs font-bold text-orange-600">{formData.image ? "Değiştir" : "Fotoğraf Yükle"}</p>
                </div>
                <input ref={imageFileRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageFile(f); }} />
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">💰 Fiyat (Br)</label>
              <input
                type="number" min="0" step="1" required
                placeholder="0"
                value={formData.price || ""}
                onChange={e => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold outline-none focus:border-orange-400 transition-colors"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">🗂 Kategori</label>
              <select
                required
                value={formData.category}
                onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-orange-400 transition-colors"
              >
                {categories.map(c => <option key={c.id} value={c.id}>{c.name?.tr || c.id}</option>)}
              </select>
            </div>
          </div>

          {/* RIGHT — Language Tabs + Name + Description */}
          <div className="bg-slate-50 border-2 border-slate-200 rounded-2xl p-4">
            <label className="block text-sm font-bold text-slate-700 mb-3">🌍 İsim ve Açıklama</label>

            {/* Language Tabs */}
            <div className="grid grid-cols-4 gap-1.5 mb-4 bg-slate-200 p-1 rounded-xl">
              {(["tr", "en", "or", "am"] as const).map(l => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setActiveLang(l)}
                  className={cn(
                    "py-2 rounded-lg text-xs font-bold uppercase transition-colors",
                    activeLang === l
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700 hover:bg-white/60"
                  )}
                >
                  {l === "tr" ? "🇹🇷 TR" : l === "en" ? "🇬🇧 EN" : l === "or" ? "🇪🇹 OR" : "🇪🇹 AM"}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Ürün Adı {activeLang === "tr" && <span className="text-orange-500">*</span>}
                </label>
                <input
                  type="text"
                  value={formData.name[activeLang]}
                  onChange={e => setFormData(prev => ({ ...prev, name: { ...prev.name, [activeLang]: e.target.value } }))}
                  placeholder={activeLang === "tr" ? "Zorunlu alan..." : "İsteğe bağlı..."}
                  required={activeLang === "tr"}
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium outline-none focus:border-orange-400 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Açıklama</label>
                <textarea
                  rows={4}
                  value={formData.description[activeLang]}
                  onChange={e => setFormData(prev => ({ ...prev, description: { ...prev.description, [activeLang]: e.target.value } }))}
                  placeholder="Kısa açıklama..."
                  className="w-full bg-white border-2 border-slate-300 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-4 border-t-2 border-slate-100">
          <button type="button" onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">
            İptal
          </button>
          <button type="submit" disabled={saveMutation.isPending}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold disabled:opacity-50 transition-colors shadow-md shadow-orange-200">
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </form>
    </div>
  );
}

function CategoryManager({ categories, token }: { categories: Category[], token: string }) {
  const queryClient = useQueryClient();
  const emptyLangMap = { tr: "", en: "", or: "", am: "" };

  // ── Add new ──
  const [showAddForm, setShowAddForm] = useState(false);
  const [newData, setNewData] = useState<{ name: LangMap; order: number }>({
    name: { ...emptyLangMap }, order: categories.length + 1
  });
  const [addLang, setAddLang] = useState<"tr"|"en"|"or"|"am">("tr");

  const toSlug = (s: string) => s.toLowerCase().trim()
    .replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ı/g,"i").replace(/ö/g,"o").replace(/ç/g,"c")
    .replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const autoId = toSlug(data.name.tr) || `cat-${Date.now()}`;
      const res = await fetch(`${API_BASE}/categories`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ ...data, id: autoId })
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || "Eklenemedi"); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      setShowAddForm(false);
      setNewData({ name: { ...emptyLangMap }, order: categories.length + 2 });
    }
  });

  // ── Edit existing ──
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ name: LangMap; order: number }>({ name: { ...emptyLangMap }, order: 0 });
  const [editLang, setEditLang] = useState<"tr"|"en"|"or"|"am">("tr");

  const saveMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await fetch(`${API_BASE}/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Kaydedilemedi");
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["categories"] }); setEditingId(null); }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`${API_BASE}/categories/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["categories"] })
  });

  const handleEdit = (cat: Category) => {
    setFormData({ name: { ...cat.name }, order: cat.order });
    setEditingId(cat.id);
    setEditLang("tr");
  };

  const LANG_TABS = [
    { code: "tr" as const, label: "🇹🇷 TR" },
    { code: "en" as const, label: "🇬🇧 EN" },
    { code: "or" as const, label: "🇪🇹 OR" },
    { code: "am" as const, label: "🇪🇹 AM" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Kategoriler</h2>
        <button
          onClick={() => { setShowAddForm(v => !v); setAddLang("tr"); }}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Yeni Kategori
        </button>
      </div>

      {/* ── ADD FORM ── */}
      {showAddForm && (
        <div className="bg-white border-2 border-orange-300 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-orange-50 px-6 py-4 border-b-2 border-orange-200 flex items-center justify-between">
            <h3 className="font-bold text-orange-900 text-base">➕ Yeni Kategori Ekle</h3>
            <button onClick={() => setShowAddForm(false)} className="p-1.5 text-orange-400 hover:bg-orange-100 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 space-y-5">
            {/* Language tabs */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-3">🌍 Kategori Adı</label>
              <div className="grid grid-cols-4 gap-1.5 bg-slate-200 p-1 rounded-xl mb-4">
                {LANG_TABS.map(({ code, label }) => (
                  <button key={code} type="button" onClick={() => setAddLang(code)}
                    className={cn("py-2 rounded-lg text-xs font-bold transition-colors",
                      addLang === code ? "bg-orange-500 text-white shadow-sm" : "text-slate-500 hover:bg-white/60"
                    )}>
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder={addLang === "tr" ? "Zorunlu alan..." : "İsteğe bağlı..."}
                value={newData.name[addLang]}
                onChange={e => setNewData(p => ({ ...p, name: { ...p.name, [addLang]: e.target.value } }))}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-orange-400 transition-colors"
              />
            </div>

            {addMutation.isError && (
              <p className="text-red-600 text-sm font-medium bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                ⚠ {(addMutation.error as Error).message}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2 border-t-2 border-slate-100">
              <button type="button" onClick={() => setShowAddForm(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">
                İptal
              </button>
              <button
                type="button"
                disabled={!newData.name.tr || addMutation.isPending}
                onClick={() => addMutation.mutate(newData)}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 disabled:opacity-40 transition-colors"
              >
                <Save className="w-4 h-4" />
                {addMutation.isPending ? "Ekleniyor..." : "Ekle"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CATEGORY LIST ── */}
      <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="divide-y-2 divide-slate-100">
          {categories.map(cat => {
            const isEditing = editingId === cat.id;

            if (isEditing) {
              return (
                <div key={cat.id} className="p-5 bg-orange-50 border-l-4 border-orange-400">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-xs bg-orange-100 text-orange-700 border border-orange-200 px-3 py-1 rounded-lg font-bold">ID: {cat.id}</span>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-600">Sıra:</label>
                      <input type="number" value={formData.order}
                        onChange={e => setFormData(p => ({ ...p, order: parseInt(e.target.value) || 0 }))}
                        className="w-16 bg-white border-2 border-slate-300 rounded-lg px-2 py-1.5 text-sm text-center font-semibold outline-none focus:border-orange-400" />
                    </div>
                  </div>

                  {/* Lang tabs */}
                  <div className="grid grid-cols-4 gap-1.5 bg-slate-200 p-1 rounded-xl mb-4">
                    {LANG_TABS.map(({ code, label }) => (
                      <button key={code} type="button" onClick={() => setEditLang(code)}
                        className={cn("py-2 rounded-lg text-xs font-bold transition-colors",
                          editLang === code ? "bg-orange-500 text-white shadow-sm" : "text-slate-500 hover:bg-white/60"
                        )}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={formData.name[editLang]}
                    onChange={e => setFormData(p => ({ ...p, name: { ...p.name, [editLang]: e.target.value } }))}
                    placeholder={editLang === "tr" ? "Zorunlu..." : "İsteğe bağlı..."}
                    className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:border-orange-400 transition-colors mb-4"
                  />

                  <div className="flex justify-end gap-2">
                    <button onClick={() => setEditingId(null)}
                      className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 bg-slate-200 hover:bg-slate-300 transition-colors">
                      İptal
                    </button>
                    <button onClick={() => saveMutation.mutate({ id: cat.id, data: formData })} disabled={saveMutation.isPending}
                      className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-sm disabled:opacity-50 transition-colors">
                      <Save className="w-4 h-4" />
                      Kaydet
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div key={cat.id} className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors group">
                <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {cat.order}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-slate-900 text-sm">{cat.name?.tr || "—"}</span>
                    <span className="font-mono text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded">#{cat.id}</span>
                  </div>
                  <div className="flex gap-3 text-xs text-slate-400">
                    <span>EN: {cat.name?.en || "—"}</span>
                    <span>OR: {cat.name?.or || "—"}</span>
                    <span>AM: {cat.name?.am || "—"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(cat)}
                    className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => { if (confirm(`"${cat.name?.tr}" kategorisini silmek istediğinize emin misiniz?`)) deleteMutation.mutate(cat.id); }}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function QrTableManager({ tables, token }: { tables: any[], token: string }) {
  const queryClient = useQueryClient();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLocation, setNewLocation] = useState("İç Salon");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLocation, setEditLocation] = useState("");

  const LOCATIONS = ["İç Salon", "Bahçe", "Pencere", "Balkon", "Bahçe Köşesi", "Giriş", "VIP Salon"];

  const addMutation = useMutation({
    mutationFn: async () => {
      const nextNum = tables.length > 0 ? Math.max(...tables.map((t: any) => t.number || parseInt(t.id))) + 1 : 1;
      const res = await fetch(`${API_BASE}/tables`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ name: `Masa ${nextNum}`, location: newLocation })
      });
      if (!res.ok) throw new Error("Eklenemedi");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      setShowAddForm(false);
      setNewLocation("İç Salon");
    }
  });

  const editMutation = useMutation({
    mutationFn: async ({ id, location }: { id: string; location: string }) => {
      const res = await fetch(`${API_BASE}/tables/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ location })
      });
      if (!res.ok) throw new Error("Güncellenemedi");
      return res.json();
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["tables"] }); setEditingId(null); }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await fetch(`${API_BASE}/tables/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tables"] })
  });

  const downloadQr = (tableId: string) => {
    const canvas = document.getElementById(`qr-canvas-${tableId}`) as HTMLCanvasElement;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `masa-${tableId}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Masalar & QR Kodlar</h2>
        <button
          onClick={() => setShowAddForm(v => !v)}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Yeni Masa
        </button>
      </div>

      {/* ADD FORM */}
      {showAddForm && (
        <div className="bg-white border-2 border-orange-300 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-orange-50 px-6 py-4 border-b-2 border-orange-200 flex items-center justify-between">
            <h3 className="font-bold text-orange-900">➕ Yeni Masa Ekle</h3>
            <button onClick={() => setShowAddForm(false)} className="p-1.5 text-orange-400 hover:bg-orange-100 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">📍 Konum</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {LOCATIONS.map(loc => (
                  <button key={loc} type="button" onClick={() => setNewLocation(loc)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-sm font-semibold border-2 transition-colors",
                      newLocation === loc
                        ? "bg-orange-500 text-white border-orange-500"
                        : "bg-white text-slate-600 border-slate-200 hover:border-orange-300"
                    )}>
                    {loc}
                  </button>
                ))}
              </div>
              <input
                type="text"
                placeholder="Veya özel konum yaz..."
                value={newLocation}
                onChange={e => setNewLocation(e.target.value)}
                className="w-full bg-white border-2 border-slate-300 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-orange-400 transition-colors"
              />
            </div>
            <p className="text-xs text-slate-400">
              Masa numarası otomatik atanır: <strong className="text-slate-600">Masa {tables.length > 0 ? Math.max(...tables.map((t: any) => t.number || parseInt(t.id))) + 1 : 1}</strong>
            </p>
            <div className="flex justify-end gap-3 pt-2 border-t-2 border-slate-100">
              <button onClick={() => setShowAddForm(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors">
                İptal
              </button>
              <button
                onClick={() => addMutation.mutate()}
                disabled={!newLocation || addMutation.isPending}
                className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-orange-200 disabled:opacity-40 transition-colors"
              >
                <Plus className="w-4 h-4" />
                {addMutation.isPending ? "Ekleniyor..." : "Masa Ekle"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TABLE GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {tables.map((table: any) => {
          const url = `${window.location.origin}/masa/${table.id}?qr=true`;
          const isEditing = editingId === table.id;

          return (
            <div key={table.id}
              className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-orange-200 transition-colors group">
              {/* Card Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b-2 border-slate-100">
                <div>
                  <span className="font-bold text-slate-900">Masa {table.number || table.id}</span>
                  {isEditing ? (
                    <select
                      value={editLocation}
                      onChange={e => setEditLocation(e.target.value)}
                      className="block mt-1 text-xs bg-white border-2 border-orange-300 rounded-lg px-2 py-1 outline-none focus:border-orange-500"
                    >
                      {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  ) : (
                    <p className="text-xs text-slate-500 mt-0.5">{table.location || "İç Salon"}</p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <>
                      <button onClick={() => editMutation.mutate({ id: table.id, location: editLocation })}
                        disabled={editMutation.isPending}
                        className="p-1.5 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors">
                        <Save className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setEditingId(null)}
                        className="p-1.5 text-slate-400 hover:bg-slate-200 rounded-lg transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => { setEditingId(table.id); setEditLocation(table.location || "İç Salon"); }}
                        className="p-1.5 text-slate-300 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => { if (confirm(`Masa ${table.number || table.id} silinsin mi? Bu masanın QR kodu geçersiz olur.`)) deleteMutation.mutate(table.id); }}
                        className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* QR Code */}
              <div className="flex flex-col items-center p-5">
                <div className="bg-white p-3 border-2 border-slate-100 rounded-xl shadow-sm mb-3">
                  <QRCodeCanvas id={`qr-canvas-${table.id}`} value={url} size={140} level="H" />
                </div>
                <p className="text-[10px] text-slate-400 break-all text-center mb-4 px-1">
                  {url.length > 45 ? url.substring(0, 42) + "..." : url}
                </p>
                <button
                  onClick={() => downloadQr(table.id)}
                  className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
                >
                  <Download className="w-4 h-4" />
                  QR İndir
                </button>
              </div>
            </div>
          );
        })}

        {/* Add placeholder */}
        <button
          onClick={() => setShowAddForm(true)}
          className="border-2 border-dashed border-orange-300 rounded-2xl flex flex-col items-center justify-center gap-3 p-8 text-orange-400 hover:bg-orange-50 hover:border-orange-400 transition-colors min-h-[280px]"
        >
          <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center">
            <Plus className="w-7 h-7 text-orange-500" />
          </div>
          <span className="text-sm font-bold text-orange-500">Yeni Masa Ekle</span>
        </button>
      </div>
    </div>
  );
}

function SettingsManager() {
  const [logo, setLogo] = useState<string | null>(() => { try { return localStorage.getItem("restaurant_logo"); } catch { return null; } });
  const [dragging, setDragging] = useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      localStorage.setItem("restaurant_logo", base64);
      setLogo(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => { localStorage.removeItem("restaurant_logo"); setLogo(null); };

  return (
    <div className="space-y-8 max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-900">Ayarlar</h2>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 mb-1">Restoran Logosu</h3>
          <p className="text-sm text-slate-500">Yüklenen logo, müşteri menüsünün üst kısmında görünecektir.</p>
        </div>
        {logo ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-48 h-48 rounded-2xl border-2 border-slate-200 overflow-hidden flex items-center justify-center bg-slate-50">
              <img src={logo} alt="Logo" className="w-full h-full object-contain p-2" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors">
                <Pencil className="w-4 h-4" />
                Değiştir
              </button>
              <button onClick={handleRemove}
                className="flex items-center gap-2 px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors">
                <Trash2 className="w-4 h-4" />
                Kaldır
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors",
              dragging ? "border-slate-900 bg-slate-50" : "border-slate-300 hover:border-slate-400 hover:bg-slate-50"
            )}
          >
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Plus className="w-8 h-8 text-slate-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-700">Fotoğraf yüklemek için tıklayın</p>
              <p className="text-xs text-slate-400 mt-1">veya sürükleyip bırakın — PNG, JPG, SVG</p>
            </div>
          </div>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      </div>
    </div>
  );
}
