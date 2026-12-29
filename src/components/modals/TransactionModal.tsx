'use client';

import { useState, useEffect, useRef } from 'react';
import { X, DollarSign, Wallet, Sparkles, Loader2, AlertCircle, Camera } from 'lucide-react';
import api from '@/lib/api';
import { getWalletTypeBadge } from '@/lib/walletUi';
import { toast } from '@/lib/toast';
import {
  combineLocalDateWithTime,
  formatLocalDateInput,
  formatRupiah,
  getYesterdayLocalDateInput,
} from '@/lib/utils';
import CustomDropdown from '@/components/ui/CustomDropdown';
import QuickAmountChips from './transaction-fields/QuickAmountChips';
import CategoryGridSelector from './transaction-fields/CategoryGridSelector';
import QuickDatePicker from './transaction-fields/QuickDatePicker';
import CategoryModal from '@/components/modals/CategoryModal';
import AmountInput from '@/components/ui/AmountInput';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactionToEdit?: any;
  onSuccess: () => void;
  wallets?: any[];
}

const getTodayString = () => formatLocalDateInput();
const getYesterdayString = () => getYesterdayLocalDateInput();

export default function TransactionModal({
  isOpen,
  onClose,
  transactionToEdit,
  onSuccess,
  wallets: initialWallets,
}: TransactionModalProps) {
  const [type, setType] = useState<'EXPENSE' | 'INCOME'>('EXPENSE');
  const [amount, setAmount] = useState('');
  const [walletId, setWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayString());
  const [dateType, setDateType] = useState<'today' | 'yesterday' | 'custom'>('today');

  // STATE KHUSUS AI
  const [aiPrompt, setAiPrompt] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [aiLoadingText, setAiLoadingText] = useState('Proses...');
  const [aiError, setAiError] = useState<string | null>(null);
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const [wallets, setWallets] = useState<any[]>(initialWallets || []);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loading, setLoading] = useState(false);
  const [multiAiItems, setMultiAiItems] = useState<any[]>([]);
  const [savingMulti, setSavingMulti] = useState(false);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      const cRes = await api.get('/categories');
      setCategories(cRes.data.data || []);
      return cRes.data.data || [];
    } catch (err) {
      console.error('Gagal mengambil data kategori:', err);
      return [];
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setFormErrors({});
    setServerError(null);
    setAiError(null);
    setCategorySearch('');
    setAiPrompt('');
    setMultiAiItems([]);

    const fetchModalData = async () => {
      setLoadingCategories(true);
      try {
        const [wRes, cRes] = await Promise.all([
          api.get('/wallets'),
          api.get('/categories')
        ]);
        setWallets(wRes.data.data || []);
        setCategories(cRes.data.data || []);
      } catch (err) {
        console.error('Gagal mengambil data wallet/kategori:', err);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchModalData();

    if (transactionToEdit) {
      setType(transactionToEdit.type || 'EXPENSE');
      setAmount(transactionToEdit.amount?.toString() || '');
      setWalletId(transactionToEdit.walletId?.toString() || '');
      setCategoryId(transactionToEdit.categoryId?.toString() || '');
      setNotes(transactionToEdit.notes || transactionToEdit.description || '');
      
      const txDateStr = transactionToEdit.date
        ? formatLocalDateInput(transactionToEdit.date)
        : getTodayString();
      setDate(txDateStr);
      if (txDateStr === getTodayString()) setDateType('today');
      else if (txDateStr === getYesterdayString()) setDateType('yesterday');
      else setDateType('custom');
    } else {
      setType('EXPENSE'); setAmount(''); setWalletId(''); setCategoryId(''); setNotes('');
      setDate(getTodayString()); setDateType('today');
    }
  }, [transactionToEdit, isOpen]);

  const compressReceiptImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 1024;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas tidak didukung'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => reject(new Error('Gagal membaca gambar struk'));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('Gagal memuat file gambar'));
      reader.readAsDataURL(file);
    });
  };

  const applyParsedAiResult = (parsed: any) => {
    if (parsed.type) setType(parsed.type);
    if (parsed.amount) setAmount(String(parsed.amount));
    if (parsed.walletId) setWalletId(String(parsed.walletId));
    if (parsed.categoryId) setCategoryId(String(parsed.categoryId));
    if (parsed.notes) setNotes(parsed.notes);

    if (parsed.date) {
      setDate(parsed.date);
      if (parsed.date === getTodayString()) setDateType('today');
      else if (parsed.date === getYesterdayString()) setDateType('yesterday');
      else setDateType('custom');
    }

    setFormErrors({});
  };

  const handleAiResponseItems = (resData: any) => {
    const items =
      Array.isArray(resData?.items) && resData.items.length > 0
        ? resData.items
        : resData?.data
        ? [resData.data]
        : [];

    if (items.length > 1) {
      const defaultWalletId = wallets[0]?.id ? String(wallets[0].id) : '';
      setMultiAiItems(
        items.map((item: any, idx: number) => ({
          _key: `${Date.now()}-${idx}`,
          type: String(item.type || 'EXPENSE').toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE',
          amount: Number(item.amount || 0),
          walletId: item.walletId ? String(item.walletId) : defaultWalletId,
          categoryId: item.categoryId ? String(item.categoryId) : '',
          date: item.date || getTodayString(),
          notes: item.notes || '',
        }))
      );
      toast.success(`${items.length} transaksi terdeteksi! Periksa lalu klik Simpan Semua.`);
      return;
    }

    setMultiAiItems([]);
    if (items[0]) {
      applyParsedAiResult(items[0]);
    }
  };

  // HANDLER AI PARSE TEKS
  const handleAiParse = async () => {
    if (!aiPrompt.trim()) return;
    setIsParsing(true);
    setAiError(null);
    setServerError(null);
    setAiLoadingText('Memproses...');

    const timer1 = setTimeout(() => setAiLoadingText('Menganalisis...'), 1500);
    const timer2 = setTimeout(() => setAiLoadingText('Mencocokkan...'), 3500);

    try {
      const res = await api.post('/transactions/parse-ai', {
        text: aiPrompt,
        tzOffset: new Date().getTimezoneOffset(),
      });
      handleAiResponseItems(res.data);
    } catch (err: any) {
      console.error('Gagal mengekstrak teks transaksi:', err);
      const msg = err.response?.data?.message || 'Gagal mengurai teks. Coba gunakan frasa yang lebih jelas.';
      setAiError(msg);
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      setIsParsing(false);
    }
  };

  // HANDLER AI SCAN STRUK KAMERA / GALERI
  const handleReceiptSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsParsing(true);
    setAiError(null);
    setServerError(null);
    setAiLoadingText('Membaca struk...');

    try {
      const compressedBase64 = await compressReceiptImage(file);
      const res = await api.post('/transactions/parse-ai', {
        imageBase64: compressedBase64,
        mimeType: 'image/jpeg',
        text: aiPrompt.trim() || undefined,
        tzOffset: new Date().getTimezoneOffset(),
      });
      handleAiResponseItems(res.data);
      if ((res.data?.items?.length || 0) <= 1) {
        toast.success('Struk berhasil dibaca AI! Periksa kembali sebelum simpan.');
      }
    } catch (err: any) {
      console.error('Gagal memindai struk:', err);
      const msg = err.response?.data?.message || 'Gagal membaca struk. Pastikan foto cukup jelas.';
      setAiError(msg);
    } finally {
      setIsParsing(false);
    }
  };

  const handleSaveAllMultiAi = async () => {
    if (multiAiItems.length === 0 || savingMulti) return;
    const validItems = multiAiItems.filter((item) => item.amount > 0 && item.walletId);
    if (validItems.length === 0) {
      setServerError('Pastikan nominal dan dompet transaksi valid sebelum menyimpan.');
      return;
    }

    setSavingMulti(true);
    setServerError(null);
    try {
      for (const item of validItems) {
        await api.post('/transactions', {
          type: item.type,
          amount: Number(item.amount),
          walletId: Number(item.walletId),
          categoryId: item.categoryId ? Number(item.categoryId) : null,
          notes: item.notes,
          description: item.notes,
          date: combineLocalDateWithTime(item.date || getTodayString()),
          tzOffset: new Date().getTimezoneOffset(),
        });
      }
      toast.success(`${validItems.length} transaksi berhasil disimpan!`);
      setMultiAiItems([]);
      onSuccess();
      onClose();
    } catch {
      setServerError('Sebagian transaksi gagal disimpan. Coba lagi.');
    } finally {
      setSavingMulti(false);
    }
  };

  if (!isOpen) return null;

  const walletOptions = wallets.map((w) => ({
    id: w.id,
    name: w.name,
    ...getWalletTypeBadge(w.type),
  }));

  const filteredCategories = categories.filter(
    (c) => String(c.type).toUpperCase() === type
  );

  const handleCategoryCreated = async (newCat?: any) => {
    const updatedList = await fetchCategories();
    if (newCat?.id) {
      setCategoryId(String(newCat.id));
      setFormErrors((p) => ({ ...p, categoryId: '' }));
    } else if (updatedList.length > 0) {
      setCategoryId(String(updatedList[updatedList.length - 1].id));
      setFormErrors((p) => ({ ...p, categoryId: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    const errors: Record<string, string> = {};

    if (!amount || parseFloat(amount) <= 0) errors.amount = 'Nominal wajib diisi';
    if (!date) errors.date = 'Tanggal wajib diisi';
    if (!walletId) errors.walletId = 'Dompet wajib dipilih';
    if (!categoryId) errors.categoryId = 'Kategori wajib dipilih';

    if (Object.keys(errors).length > 0) return setFormErrors(errors);

    setLoading(true);
    try {
      const payload = {
        type,
        amount: parseFloat(amount),
        walletId: Number(walletId),
        categoryId: Number(categoryId),
        notes,
        description: notes,
        date: combineLocalDateWithTime(date, transactionToEdit?.date),
        tzOffset: new Date().getTimezoneOffset(),
      };

      if (transactionToEdit) await api.put(`/transactions/${transactionToEdit.id}`, payload);
      else await api.post('/transactions', payload);

      onSuccess();
      onClose();
    } catch {
      setServerError('Gagal menyimpan transaksi. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* OVERLAY / BACKDROP DENGAN Z-INDEX TINGGI (z-50) */}
      <div className="motion-backdrop fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 z-50 font-sans text-slate-900 dark:text-slate-100">
        
        {/* CONTAINER MODAL (Origin dari tombol + di bawah) */}
        <div className="motion-sheet-bottom bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full border border-slate-100 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar flex flex-col transition-colors">
          
          {/* HEADER MODAL FIX STICKY & SOLID BACKGROUND (z-20 agar menutup isi scroll) */}
          <div className="sticky top-0 bg-white dark:bg-slate-900 px-5 pt-4 pb-3 z-20 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {transactionToEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-slate-400 dark:text-slate-300 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* KONTEN BODY MODAL */}
          <div className="p-5 space-y-3.5">
            
            {/* BOX INPUT AI QUICK PARSER (TERISOLASI) */}
            {!transactionToEdit && (
              <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl space-y-1.5 w-full">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400 animate-pulse shrink-0" />
                    <span>Input Cepat dengan AI</span>
                  </label>
                  {isParsing && (
                    <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 animate-pulse">
                      {aiLoadingText}
                    </span>
                  )}
                </div>

                {/* Input & Tombol Sejajar (Inline) */}
                <div className="flex gap-1.5 w-full items-center">
                  <input
                    type="text"
                    placeholder='Contoh: somay 5rb pake cash'
                    value={aiPrompt}
                    onChange={(e) => {
                      setAiPrompt(e.target.value);
                      if (aiError) setAiError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAiParse();
                      }
                    }}
                    disabled={isParsing}
                    className="flex-1 min-w-0 px-2.5 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-60"
                  />
                  <input
                    ref={receiptInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleReceiptSelected}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => receiptInputRef.current?.click()}
                    disabled={isParsing}
                    title="Scan / Foto Struk Belanja"
                    aria-label="Scan Struk Belanja"
                    className="p-1.5 bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 rounded-xl transition active:scale-95 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleAiParse}
                    disabled={isParsing || !aiPrompt.trim()}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition active:scale-95 cursor-pointer shrink-0 shadow-xs"
                  >
                    {isParsing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>{isParsing ? 'Proses' : 'Isi'}</span>
                  </button>
                </div>

                {/* Banner Error AI */}
                {aiError && (
                  <div className="flex items-center gap-1.5 p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{aiError}</span>
                  </div>
                )}

                {/* PREVIEW MULTI-TRANSAKSI AI */}
                {multiAiItems.length > 0 && (
                  <div className="pt-1.5 space-y-2 border-t border-emerald-500/20">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-emerald-800 dark:text-emerald-300">
                        {multiAiItems.length} Transaksi Terdeteksi
                      </span>
                      <button
                        type="button"
                        onClick={() => setMultiAiItems([])}
                        className="text-[10px] font-bold text-slate-500 hover:text-rose-500 cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5 custom-scrollbar">
                      {multiAiItems.map((item) => {
                        const walletName =
                          wallets.find((w) => String(w.id) === String(item.walletId))?.name ||
                          'Dompet Default';
                        const catName =
                          categories.find((c) => String(c.id) === String(item.categoryId))?.name ||
                          'Tanpa Kategori';
                        const isInc = item.type === 'INCOME';

                        return (
                          <div
                            key={item._key}
                            className="p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">
                                {item.notes || catName}
                              </p>
                              <p className="text-[9px] text-slate-500 dark:text-slate-400 font-semibold truncate">
                                {walletName} • {catName}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`text-[11px] font-black ${
                                  isInc
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {isInc ? '+' : '-'}
                                {formatRupiah(item.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMultiAiItems((prev) =>
                                    prev.filter((x) => x._key !== item._key)
                                  )
                                }
                                className="p-0.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                                aria-label="Hapus item"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveAllMultiAi}
                      disabled={savingMulti}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-50"
                    >
                      {savingMulti && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>
                        {savingMulti
                          ? 'Menyimpan...'
                          : `Simpan Semua (${multiAiItems.length} Transaksi)`}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {serverError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-200 dark:border-rose-900/60">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              {/* TYPE SWITCHER */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setType('EXPENSE'); setCategoryId(''); setCategorySearch(''); }}
                  className={`py-2 rounded-lg font-extrabold transition cursor-pointer ${
                    type === 'EXPENSE' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => { setType('INCOME'); setCategoryId(''); setCategorySearch(''); }}
                  className={`py-2 rounded-lg font-extrabold transition cursor-pointer ${
                    type === 'INCOME' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Pemasukan
                </button>
              </div>

              {/* INPUT NOMINAL + QUICK CHIPS */}
              <div className="space-y-1.5">
                <label className="text-slate-700 dark:text-slate-300 font-bold block">
                  Nominal (Rp) <span className="text-rose-500">*</span>
                </label>
                <AmountInput
                  placeholder="0"
                  value={amount}
                  onChange={(val) => { setAmount(val); setFormErrors((p) => ({ ...p, amount: '' })); }}
                  className={`w-full px-3.5 py-2.5 rounded-xl font-black text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-400 transition ${
                    formErrors.amount
                      ? 'bg-rose-50/60 dark:bg-rose-950/40 border border-rose-500 ring-1 ring-rose-500'
                      : 'bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80'
                  }`}
                />
                {formErrors.amount && <p className="text-[11px] text-rose-600 dark:text-rose-400 font-extrabold">{formErrors.amount}</p>}

                <QuickAmountChips
                  onAddAmount={(val) => {
                    const current = parseFloat(amount) || 0;
                    setAmount((current + val).toString());
                    setFormErrors((p) => ({ ...p, amount: '' }));
                  }}
                  onReset={() => setAmount('')}
                />
              </div>

              {/* SELECTOR KATEGORI */}
              <CategoryGridSelector
                categories={filteredCategories}
                selectedCategoryId={categoryId}
                categorySearch={categorySearch}
                onSearchChange={setCategorySearch}
                onSelectCategory={(id) => {
                  setCategoryId(id);
                  setFormErrors((p) => ({ ...p, categoryId: '' }));
                }}
                onOpenCreateCategory={() => setIsCreateCategoryOpen(true)}
                loading={loadingCategories}
                error={formErrors.categoryId}
              />

              {/* DROPDOWN DOMPET */}
              <CustomDropdown
                label="Dompet / Rekening"
                required
                isOpen={isWalletOpen}
                onToggle={() => setIsWalletOpen(!isWalletOpen)}
                selectedOption={walletOptions.find((w) => String(w.id) === walletId)}
                options={walletOptions}
                onSelect={(id) => { setWalletId(id); setIsWalletOpen(false); setFormErrors((p) => ({ ...p, walletId: '' })); }}
                placeholder="-- Pilih Dompet --"
                error={formErrors.walletId}
                defaultIcon={Wallet}
              />

              {/* QUICK DATE PICKER */}
              <QuickDatePicker
                date={date}
                dateType={dateType}
                onQuickSelect={(mode) => {
                  setDateType(mode);
                  if (mode === 'today') setDate(getTodayString());
                  if (mode === 'yesterday') setDate(getYesterdayString());
                  setFormErrors((p) => ({ ...p, date: '' }));
                }}
                onCustomDateChange={(val) => {
                  setDate(val);
                  setFormErrors((p) => ({ ...p, date: '' }));
                }}
                error={formErrors.date}
              />

              {/* CATATAN */}
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-bold mb-1">Catatan (Opsional)</label>
                <input
                  type="text"
                  placeholder="Misal: Kopi Kenangan"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-xl font-medium text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-400 transition"
                />
              </div>

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 font-extrabold rounded-xl transition text-xs shadow-xs disabled:opacity-50 mt-2 cursor-pointer active:scale-95"
              >
                {loading ? 'Menyimpan...' : transactionToEdit ? 'Perbarui Transaksi' : 'Simpan Transaksi'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* SUB-MODAL TAMBAH KATEGORI LANGSUNG */}
      <CategoryModal
        isOpen={isCreateCategoryOpen}
        onClose={() => setIsCreateCategoryOpen(false)}
        defaultType={type}
        onSuccess={(newCat: any) => {
          handleCategoryCreated(newCat);
        }}
      />
    </>
  );
}