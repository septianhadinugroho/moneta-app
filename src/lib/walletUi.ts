import { Banknote, Building2, Radio, Smartphone, Wallet } from 'lucide-react';

export function getWalletTypeBadge(type?: string) {
  switch (String(type || '').toUpperCase()) {
    case 'BANK':
      return { icon: Building2, iconBg: 'bg-sky-500/20 text-sky-400' };
    case 'E_WALLET':
      return { icon: Smartphone, iconBg: 'bg-purple-500/20 text-purple-400' };
    case 'E_MONEY':
      return { icon: Radio, iconBg: 'bg-lime-500/20 text-lime-400' };
    case 'CASH':
      return { icon: Banknote, iconBg: 'bg-emerald-500/20 text-emerald-400' };
    default:
      return { icon: Wallet, iconBg: 'bg-slate-500/20 text-slate-400' };
  }
}
