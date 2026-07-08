import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { RefreshCw, Shield, AlertTriangle, Package, DollarSign, Wrench, LayoutGrid } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '../components/ui/CustomUI';
import { Branch, CatalogItem, RawBranchStock, InventorySyncService, GlobalSyncResult, SyncLog } from '../services/InventorySync';

interface DashboardProps {
  branches: Branch[];
  catalog: CatalogItem[];
  stocks: RawBranchStock[];
  orders: any[];
  repairs: any[];
  activeRole: string;
  onSyncComplete: (syncedData: any[]) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  branches, catalog, stocks, orders, repairs, activeRole, onSyncComplete
}) => {
  const [syncing, setSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [syncResult, setSyncResult] = useState<Partial<GlobalSyncResult> | null>(null);

  const isMaster = activeRole === 'master_admin';
  const roleBranch = branches.find(b => b.id === activeRole);

  const filteredStocks = isMaster ? stocks : stocks.filter(s => s.branchId === activeRole);
  const filteredOrders = isMaster ? orders : orders.filter(o => o.branchCode === roleBranch?.code);
  const filteredRepairs = isMaster ? repairs : repairs.filter(r => r.receivedBranchId === activeRole);

  const totalStockQty = filteredStocks.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = filteredStocks.filter(item => item.quantity < item.minThreshold).length;
  const totalRevenue = filteredOrders.reduce((sum, item) => sum + item.totalAmount, 0);
  const totalCOGS = filteredOrders.reduce((sum, item) => sum + (item.cogs || 0), 0);
  const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalCOGS) / totalRevenue) * 100 : 0;
  const activeRepairsCount = filteredRepairs.filter(r => r.currentStage !== 'completed').length;

  const stockByBranchData = branches.map(br => ({
    name: br.name.split(' ')[0],
    stock: stocks.filter(s => s.branchId === br.id).reduce((sum, s) => sum + s.quantity, 0)
  }));

  const categoryDataMap: { [cat: string]: number } = {};
  filteredStocks.forEach(s => {
    const item = catalog.find(c => c.sku === s.sku);
    if (item) categoryDataMap[item.category] = (categoryDataMap[item.category] || 0) + s.quantity;
  });
  const categoryChartData = Object.keys(categoryDataMap).map(cat => ({ name: cat, value: categoryDataMap[cat] }));
  const COLORS = ['#d98c10', '#38bdf8', '#34d399', '#a78bfa', '#f43f5e', '#e2e8f0'];

  const salesTrendData = [
    { day: 'Mon', sales: isMaster ? 42000 : 15000 },
    { day: 'Tue', sales: isMaster ? 58000 : 22000 },
    { day: 'Wed', sales: isMaster ? 35000 : 12000 },
    { day: 'Thu', sales: isMaster ? 67000 : 31000 },
    { day: 'Fri', sales: isMaster ? 89000 : 45000 },
    { day: 'Sat', sales: isMaster ? 112000 : 54000 },
    { day: 'Sun', sales: isMaster ? 95000 : 38000 },
  ];

  const handleSync = async () => {
    setSyncing(true);
    setSyncLogs([]);
    setSyncResult(null);

    const fetchBranchStocks = async (branchId: string): Promise<RawBranchStock[]> => {
      await new Promise(resolve => setTimeout(resolve, 800));
      return stocks.filter(s => s.branchId === branchId);
    };

    const result = await InventorySyncService.runGlobalSync(
      branches,
      catalog.map(c => ({ sku: c.sku, name: c.name, category: c.category, basePrice: c.basePrice, cogs: c.cogs })),
      fetchBranchStocks
    );

    for (let i = 0; i < result.logs.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setSyncLogs(prev => [...prev, result.logs[i]]);
    }
    setSyncResult(result);
    setSyncing(false);
    onSyncComplete(result.aggregatedData);
  };

  const tooltipStyle = {
    contentStyle: { backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '12px' },
    cursor: { fill: 'rgba(255,255,255,0.03)' }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 flex items-center gap-3">
            <LayoutGrid className="w-7 h-7 text-brand-500" />
            Gyan Ganga CRM
            <span className="text-brand-600 dark:text-brand-400 font-light text-xl">Overview</span>
          </h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Real-time operations for Bhilai, Durg, Raipur and Online portals.
          </p>
        </div>
        <Button onClick={handleSync} disabled={syncing} className="w-full md:w-auto">
          <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Synchronizing...' : 'Sync Global Inventory'}
        </Button>
      </div>

      {/* Sync Log Panel */}
      {(syncing || syncLogs.length > 0) && (
        <Card className="border border-brand-400/20 dark:border-brand-500/20 shadow-xl">
          <CardHeader className="bg-stone-50/60 dark:bg-slate-900/40">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm flex items-center gap-2">
                <RefreshCw className={`w-4 h-4 text-brand-500 ${syncing ? 'animate-spin' : ''}`} />
                Global Synchronization Terminal
              </CardTitle>
              {syncing
                ? <Badge variant="warning">Syncing Branches...</Badge>
                : <Badge variant="success">Sync Completed</Badge>
              }
            </div>
            <CardDescription>Live aggregation streams from all registered franchise locations.</CardDescription>
          </CardHeader>
          <CardContent className="bg-slate-950 p-4 rounded-b-xl max-h-[160px] overflow-y-auto space-y-1.5 border-t border-slate-900">
            {syncLogs.map((log, i) => (
              <div key={i} className={`flex gap-3 py-0.5 text-xs font-mono border-b border-slate-900/30 last:border-b-0 ${
                log.level === 'warn' ? 'text-amber-400' : log.level === 'success' ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                <span className="text-slate-600 shrink-0">[{log.timestamp.split('T')[1].substring(0, 8)}]</span>
                <span>{log.message}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Stock */}
        <Card className="gold-glow-hover">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-400 dark:text-slate-400 uppercase tracking-wider">Total Stock Count</p>
              <h3 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 mt-2">
                {totalStockQty} <span className="text-xs text-stone-400 dark:text-slate-500 font-normal">units</span>
              </h3>
              <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">Across filtered branches</p>
            </div>
            <div className="p-3 bg-brand-50 dark:bg-slate-900/60 rounded-xl border border-brand-200 dark:border-slate-800">
              <Package className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            </div>
          </CardContent>
        </Card>

        {/* Low Stock */}
        <Card className="gold-glow-hover">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-400 dark:text-slate-400 uppercase tracking-wider">Low Stock Warnings</p>
              <h3 className={`text-3xl font-extrabold mt-2 ${lowStockCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-stone-900 dark:text-slate-100'}`}>
                {lowStockCount}
              </h3>
              <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">Requires immediate order</p>
            </div>
            <div className={`p-3 rounded-xl border ${lowStockCount > 0 ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/40' : 'bg-stone-100 dark:bg-slate-900/60 border-stone-200 dark:border-slate-800'}`}>
              <AlertTriangle className={`w-6 h-6 ${lowStockCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-stone-400 dark:text-slate-500'}`} />
            </div>
          </CardContent>
        </Card>

        {/* Revenue */}
        <Card className="gold-glow-hover relative overflow-hidden">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-400 dark:text-slate-400 uppercase tracking-wider">Financial Revenue</p>
              {isMaster ? (
                <>
                  <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">₹{totalRevenue.toLocaleString('en-IN')}</h3>
                  <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">Margin: {profitMargin.toFixed(1)}%</p>
                </>
              ) : (
                <div className="mt-2">
                  <h3 className="text-lg font-bold text-stone-400 dark:text-slate-400 blur-sm select-none">₹99,99,999</h3>
                  <p className="text-[10px] text-amber-600 dark:text-amber-500 flex items-center gap-1 mt-1">
                    <Shield className="w-3 h-3" /> RBAC RESTRICTED
                  </p>
                </div>
              )}
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-slate-900/60 rounded-xl border border-emerald-200 dark:border-slate-800">
              <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        {/* Active Repairs */}
        <Card className="gold-glow-hover">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-stone-400 dark:text-slate-400 uppercase tracking-wider">Active Repairs</p>
              <h3 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-2">
                {activeRepairsCount} <span className="text-xs text-stone-400 dark:text-slate-500 font-normal">tickets</span>
              </h3>
              <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">Brokered to freelancers</p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-slate-900/60 rounded-xl border border-blue-200 dark:border-slate-800">
              <Wrench className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Bar Chart: Stock by Branch */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Branch Stock Distribution</CardTitle>
            <CardDescription>Live comparative stock levels between registered locations.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockByBranchData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#a8a29e" fontSize={11} tickLine={false} />
                <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="stock" fill="#d98c10" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart: Category Spread */}
        <Card>
          <CardHeader>
            <CardTitle>Category Spread</CardTitle>
            <CardDescription>Visual catalog division by statue types.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] flex flex-col justify-between">
            {categoryChartData.length > 0 ? (
              <>
                <div className="h-[180px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                        {categoryChartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip {...tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-stone-500 dark:text-slate-400 mt-2 max-h-[80px] overflow-y-auto no-scrollbar">
                  {categoryChartData.map((entry, i) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="truncate max-w-[80px]">{entry.name}</span>
                      <span className="font-semibold text-stone-700 dark:text-slate-200">({entry.value})</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-stone-400 dark:text-slate-500">
                <Package className="w-10 h-10 mb-2 stroke-1" />
                <p className="text-xs">No stock data in current filter</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Area Chart: Revenue Trend */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row justify-between items-center">
            <div>
              <CardTitle>Revenue Analytics Trend</CardTitle>
              <CardDescription>Daily order transaction value across the enterprise.</CardDescription>
            </div>
            {!isMaster && <Badge variant="warning"><Shield className="w-3 h-3 mr-1" /> Restricted to Master Admin</Badge>}
          </CardHeader>
          <CardContent className="h-[200px] relative">
            {!isMaster && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50/90 dark:bg-slate-950/80 backdrop-blur-md rounded-b-xl p-4 text-center z-10">
                <Shield className="w-8 h-8 text-amber-500 mb-2" />
                <h4 className="font-bold text-stone-700 dark:text-slate-200 text-sm">RBAC Protected Content</h4>
                <p className="text-xs text-stone-500 dark:text-slate-400 max-w-sm mt-1">
                  Franchise branch managers can only view local inventory quantities. Global revenue statistics require Master Admin privileges.
                </p>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#a8a29e" fontSize={11} tickLine={false} />
                <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="sales" stroke="#34d399" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
