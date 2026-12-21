'use client';

import { useMemo, useState } from 'react';
import { X, SlidersHorizontal, RotateCcw, Wallet as WalletIcon, Tag, Search } from 'lucide-react';
import CustomDropdown from '@/components/ui/CustomDropdown';
import CustomDatePicker from '@/components/ui/CustomDatePicker';
import CategoryIcon from '@/components/ui/CategoryIcon';

interface TransactionFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  typeFilter: 'ALL' | 'EXPENSE' | 'INCOME';
  setTypeFilter: (type: 'ALL' | 'EXPENSE' | 'INCOME') => void;
  selectedWallet: string;
  setSelectedWallet: (walletId: string) => void;
  wallets: any[];
  selectedCategory: string;
  setSelectedCategory: (categoryId: string) => void;
  categories: any[];
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  isWalletDropdownOpen: boolean;
  setIsWalletDropdownOpen: (open: boolean) => void;
  onApply: () => void;
  onReset: () => void;
}

export default function TransactionFilterDrawer({
  isOpen,
  onClose,
  typeFilter,
  setTypeFilter,
  selectedWallet,
  setSelectedWallet,
  wallets,
  selectedCategory,
  setSelectedCategory,
  categories,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  isWalletDropdownOpen,
  setIsWalletDropdownOpen,
  onApply,
  onReset,
}: TransactionFilterDrawerProps) {
  const [categorySearch, setCategorySearch] = useState('');

  const filteredCategories = useMemo(() => {
    const byType =
      typeFilter === 'ALL'
        ? categories
        : categories.filter((c) => String(c.type).toUpperCase() === typeFilter);
    const q = categorySearch.trim().toLowerCase();
    if (!q) return byType;
    return byType.filter((c) => String(c.name || '').toLowerCase().includes(q));
  }, [categories, typeFilter, categorySearch]);

  if (!isOpen) return null;

  const handleTypeChange = (nextType: 'ALL' | 'EXPENSE' | 'INCOME') => {
    setTypeFilter(nextType);
    if (nextType !== 'ALL' && selectedCategory) {
      const currentCat = categories.find((c) => String(c.id) === String(selectedCategory));
      if (currentCat && String(currentCat.type).toUpperCase() !== nextType) {
        setSelectedCategory('');
      }
    }
  };

  const walletOptions = [
    { id: '', name: 'Semua Dompet', icon: WalletIcon },
    ...wallets.map((w) => ({
      id: String(w.id),
      name: w.name,
      color: w.color || '#10b981',
    })),
  ];

  const selectedWalletOption = walletOptions.find(
    (opt) => String(opt.id) === String(selectedWallet)
  );

  return (
    <div className="motion-backdrop fixed inset-0 z-100 flex items-start justify-center pt-28 px-4 pb-4 bg-slate-950/70 backdrop-blur-xs font-sans">
      <div
        style={{ transformOrigin: 'top right' }}
        className="motion-dropdown bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden transition-colors text-slate-900 dark:text-slate-100"
      >
        
        {/* DRAWER HEADER */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-xs font-black text-slate-900 dark:text-white">Filter Transaksi</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 dark:text-slate-300 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* DRAWER BODY */}
        <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* TIPE TRANSAKSI */}
          <div className="space-y-1.5">
            <label className="block text-slate-700 dark:text-slate-300 font-extrabold text-xs">Tipe Transaksi</label>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-extrabold">
              <button
                type="button"
                onClick={() => handleTypeChange('ALL')}
                className={`py-2 rounded-lg transition text-xs cursor-pointer ${
                  typeFilter === 'ALL'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('EXPENSE')}
                className={`py-2 rounded-lg transition text-xs cursor-pointer ${
                  typeFilter === 'EXPENSE'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('INCOME')}
                className={`py-2 rounded-lg transition text-xs cursor-pointer ${
                  typeFilter === 'INCOME'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Pemasukan
              </button>
            </div>
          </div>

          {/* KATEGORI SELECTION (COMPACT CHIPS + SEARCH) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-700 dark:text-slate-300 font-extrabold text-xs flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Pilih Kategori</span>
              </label>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('')}
                  className="text-[10px] font-extrabold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Reset Kategori
                </button>
              )}
            </div>

            {categories.length > 6 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Cari kategori..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 rounded-xl text-[11px] font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500 transition"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-0.5 custom-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`pressable px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition cursor-pointer ${
                  !selectedCategory
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Semua Kategori
              </button>

              {filteredCategories.map((cat) => {
                const isSelected = String(cat.id) === String(selectedCategory);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(isSelected ? '' : String(cat.id))}
                    className={`pressable px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-md flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: cat.color || '#64748b' }}
                    >
                      <CategoryIcon name={cat.icon || 'Tag'} className="w-2.5 h-2.5" />
                    </span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DOMPET SELECTION */}
          <div className="space-y-1">
            <CustomDropdown
              label="Pilih Dompet"
              isOpen={isWalletDropdownOpen}
              onToggle={() => setIsWalletDropdownOpen(!isWalletDropdownOpen)}
              selectedOption={selectedWalletOption}
              options={walletOptions}
              onSelect={(id) => {
                setSelectedWallet(id);
                setIsWalletDropdownOpen(false);
              }}
              placeholder="Semua Dompet"
              defaultIcon={WalletIcon}
            />
          </div>

          {/* DATE RANGE */}
          <div className="space-y-1.5">
            <label className="block text-slate-700 dark:text-slate-300 font-extrabold text-xs">Rentang Tanggal</label>
            <div className="grid grid-cols-2 gap-2">
              <CustomDatePicker
                value={startDate}
                onChange={setStartDate}
                placeholder="Dari Tanggal"
              />
              <CustomDatePicker
                value={endDate}
                onChange={setEndDate}
                placeholder="Sampai Tanggal"
              />
            </div>
          </div>
        </div>

        {/* DRAWER FOOTER */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-2 text-rose-600 dark:text-rose-400 font-extrabold text-xs hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onApply}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md shadow-emerald-600/20 transition cursor-pointer active:scale-95"
          >
            Terapkan Filter
          </button>
        </div>

      </div>
    </div>
  );
}