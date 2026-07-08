import React from 'react';
import { ShieldAlert, Truck, ArrowRightLeft, ShieldX } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '../components/ui/CustomUI';
import { Branch } from '../services/InventorySync';

interface FinancesProps {
  branches: Branch[];
  orders: any[];
  activeRole: string;
}

export const Finances: React.FC<FinancesProps> = ({ branches, orders, activeRole }) => {
  const isMaster = activeRole === 'master_admin';

  const logisticsTransits = [
    {
      id: 'trn-101',
      item: 'Makrana Marble Radha Krishna Pair (36")',
      qty: 1,
      fromBranch: 'Bhilai Warehouse & Center',
      toBranch: 'Raipur HQ & Showroom',
      status: 'in_transit',
      driver: 'Satish Dewangan (GG-Logistics)',
      eta: '2026-07-08T18:00:00Z'
    },
    {
      id: 'trn-102',
      item: 'Decorative Brass Puja Thali Set',
      qty: 25,
      fromBranch: 'Bhilai Warehouse & Center',
      toBranch: 'Durg Retail Outlet',
      status: 'dispatched',
      driver: 'Vinod Chandrakar (GG-Logistics)',
      eta: '2026-07-07T16:30:00Z'
    }
  ];

  const branchFinances = branches.map(br => {
    const branchOrders = orders.filter(o => o.branchCode === br.code);
    const totalRev = branchOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalCogs = branchOrders.reduce((sum, o) => sum + (o.cogs || 0), 0);
    return {
      id: br.id, name: br.name, code: br.code,
      ordersCount: branchOrders.length,
      revenue: totalRev, cogs: totalCogs,
      profit: totalRev - totalCogs,
      isPermitted: isMaster || activeRole === br.id
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100">ERP Ledger & Logistics Coordinator</h1>
        <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
          Monitor enterprise cash flows, COGS calculations, branch profit ledgers, and inventory logistics in transit.
        </p>
      </div>

      {/* Financial Ledger */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <CardTitle>Branch Profitability Ledgers (COGS & Sales)</CardTitle>
              <CardDescription>Enterprise ledger displaying exact branch sales margins and Cost of Goods Sold tracking.</CardDescription>
            </div>
            {!isMaster && (
              <Badge variant="warning" className="w-fit">
                <ShieldAlert className="w-3.5 h-3.5 mr-1" /> RBAC Restrictions Active
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-stone-50 dark:bg-slate-900/40 text-xs font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider border-b border-stone-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Franchise Branch</th>
                <th className="p-4 text-center">Orders Synced</th>
                <th className="p-4 text-right">Revenue</th>
                <th className="p-4 text-right">Cost of Goods (COGS)</th>
                <th className="p-4 text-right">Net Operating Profit</th>
                <th className="p-4 text-center">RBAC Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800/40">
              {branchFinances.map(bf => (
                <tr key={bf.id} className={`transition-colors ${bf.isPermitted ? 'hover:bg-stone-50/80 dark:hover:bg-slate-900/20' : 'opacity-70'}`}>
                  <td className="p-4 font-semibold text-stone-900 dark:text-slate-100">{bf.name} ({bf.code})</td>
                  {bf.isPermitted ? (
                    <>
                      <td className="p-4 text-center font-mono text-stone-600 dark:text-slate-300">{bf.ordersCount}</td>
                      <td className="p-4 text-right font-mono font-semibold text-stone-800 dark:text-slate-200">₹{bf.revenue.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right font-mono text-stone-500 dark:text-slate-400">₹{bf.cogs.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">₹{bf.profit.toLocaleString('en-IN')}</td>
                      <td className="p-4 text-center"><Badge variant="success">AUTHORIZED</Badge></td>
                    </>
                  ) : (
                    <>
                      <td className="p-4 text-center font-mono text-stone-300 dark:text-slate-600 blur-[3px] select-none">99</td>
                      <td className="p-4 text-right font-mono text-stone-300 dark:text-slate-600 blur-[4px] select-none">₹9,99,999</td>
                      <td className="p-4 text-right font-mono text-stone-300 dark:text-slate-600 blur-[4px] select-none">₹9,99,999</td>
                      <td className="p-4 text-right font-mono text-stone-300 dark:text-slate-600 blur-[4px] select-none">₹9,99,999</td>
                      <td className="p-4 text-center select-none">
                        <span className="text-[10px] text-red-600 dark:text-red-500 font-semibold bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 py-0.5 px-2 rounded-lg flex items-center justify-center gap-1">
                          <ShieldX className="w-3.5 h-3.5" /> RESTRICTED
                        </span>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Logistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-brand-500" />
            Inter-Branch Fleet Logistics
          </CardTitle>
          <CardDescription>Live fleet assignments transferring high-value statues between warehouses.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {logisticsTransits.map(transit => (
            <div key={transit.id} className="bg-stone-50 dark:bg-slate-900/30 border border-stone-200 dark:border-slate-800 p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-brand-600 dark:text-brand-300 font-mono text-xs">{transit.id}</span>
                  <span className="text-stone-900 dark:text-slate-100 font-semibold text-sm">{transit.item} ({transit.qty}x)</span>
                  <Badge variant="info">{transit.status.replace('_', ' ')}</Badge>
                </div>
                <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-slate-400">
                  <span>{transit.fromBranch}</span>
                  <ArrowRightLeft className="w-3.5 h-3.5 text-brand-500/70" />
                  <span className="text-brand-600 dark:text-brand-300 font-medium">{transit.toBranch}</span>
                </div>
              </div>
              <div className="text-right text-xs space-y-1">
                <div>Courier: <strong className="text-stone-700 dark:text-slate-300">{transit.driver}</strong></div>
                <div className="text-stone-400 dark:text-slate-500">ETA: {new Date(transit.eta).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
