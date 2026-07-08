import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, Legend, LineChart, Line, ComposedChart
} from 'recharts';
import { TrendingUp, ShieldAlert, Award, Package, DollarSign, Wrench } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '../components/ui/CustomUI';
import { Branch, CatalogItem, RawBranchStock } from '../services/InventorySync';
import { RepairRequest } from '../services/ServiceBroker';

interface AnalyticsProps {
  branches: Branch[];
  catalog: CatalogItem[];
  stocks: RawBranchStock[];
  orders: any[];
  repairs: RepairRequest[];
  activeRole: string;
}

export const Analytics: React.FC<AnalyticsProps> = ({
  branches, catalog, stocks, orders, repairs, activeRole
}) => {
  const isMaster = activeRole === 'master_admin';

  // --- Chart 1: Branch Performance (Revenue, COGS, Stock Count) ---
  const branchChartData = branches.map(br => {
    const branchOrders = orders.filter(o => o.branchCode === br.code);
    const branchStocks = stocks.filter(s => s.branchId === br.id);
    
    return {
      name: br.name.split(' ')[0],
      revenue: branchOrders.reduce((sum, o) => sum + o.totalAmount, 0),
      cogs: branchOrders.reduce((sum, o) => sum + (o.cogs || 0), 0),
      stockCount: branchStocks.reduce((sum, s) => sum + s.quantity, 0)
    };
  });

  // --- Chart 2: Category Spread (Pie Chart) ---
  const categoryDataMap: { [cat: string]: { qty: number, value: number } } = {};
  stocks.forEach(s => {
    const item = catalog.find(c => c.sku === s.sku);
    if (item) {
      if (!categoryDataMap[item.category]) {
        categoryDataMap[item.category] = { qty: 0, value: 0 };
      }
      categoryDataMap[item.category].qty += s.quantity;
      categoryDataMap[item.category].value += s.quantity * item.basePrice;
    }
  });

  const categoryChartData = Object.keys(categoryDataMap).map(cat => ({
    name: cat,
    value: categoryDataMap[cat].qty,
    valuation: categoryDataMap[cat].value
  }));

  const COLORS = ['#d98c10', '#38bdf8', '#34d399', '#a78bfa', '#f43f5e', '#a8a29e'];

  // --- Chart 3: Repair Tickets Financial Breakdown ---
  const repairChartData = repairs.map(r => ({
    ticket: r.ticketNumber.replace('REP-2026-', '#'),
    customerPrice: r.financials.agreedCustomerPrice,
    techPayout: r.financials.technicianPayout,
    netProfit: r.financials.netMargin
  }));

  // --- Chart 4: Sales Method (UPI vs Cash vs Gateways) ---
  const paymentMethodsMap: { [method: string]: number } = {};
  orders.forEach(o => {
    paymentMethodsMap[o.paymentMethod] = (paymentMethodsMap[o.paymentMethod] || 0) + o.totalAmount;
  });
  const paymentChartData = Object.keys(paymentMethodsMap).map(method => ({
    name: method,
    value: paymentMethodsMap[method]
  }));

  const tooltipStyle = {
    contentStyle: { 
      backgroundColor: '#1e293b', 
      borderColor: '#334155', 
      borderRadius: '8px', 
      color: '#f8fafc', 
      fontSize: '12px' 
    },
    cursor: { fill: 'rgba(255,255,255,0.03)' }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-brand-500" />
            Enterprise Analytics Suite
          </h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Examine deep product margins, sales performance vectors, material allocations, and contractor metrics.
          </p>
        </div>
        {!isMaster && (
          <Badge variant="warning" className="py-1 px-3">
            <ShieldAlert className="w-4 h-4 mr-1.5" /> Restricted Branch Analytics
          </Badge>
        )}
      </div>

      {/* Grid of Diagrams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Chart A: Sales Profitability Margins (Revenue vs COGS) */}
        <Card className="relative overflow-hidden">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Sales Profitability Margin (COGS vs Revenue)</CardTitle>
              {!isMaster && <Badge variant="danger">Restricted</Badge>}
            </div>
            <CardDescription>Breakdown of sales revenue vs manufacturing cost of goods per branch.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {!isMaster && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50/95 dark:bg-slate-950/80 backdrop-blur-md rounded-b-xl p-4 text-center z-10">
                <ShieldAlert className="w-8 h-8 text-amber-500 mb-2" />
                <h4 className="font-bold text-stone-700 dark:text-slate-200 text-sm">RBAC Protected Financials</h4>
                <p className="text-xs text-stone-500 dark:text-slate-400 max-w-sm mt-1">
                  Profit margins require Master Administrator status. Branch managers are restricted to local inventory counts.
                </p>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={branchChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d98c10" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#d98c10" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCogs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-800" vertical={false} />
                <XAxis dataKey="name" stroke="#a8a29e" fontSize={11} tickLine={false} />
                <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" name="Sales Revenue (INR)" dataKey="revenue" stroke="#d98c10" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                <Area type="monotone" name="COGS (Cost of Goods)" dataKey="cogs" stroke="#f43f5e" fillOpacity={1} fill="url(#colorCogs)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart B: Stock Allocation vs Store Output */}
        <Card>
          <CardHeader>
            <CardTitle>Branch Stock Volume Allocations</CardTitle>
            <CardDescription>Live comparative stock units allocated to each branch warehouse.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-800" vertical={false} />
                <XAxis dataKey="name" stroke="#a8a29e" fontSize={11} tickLine={false} />
                <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar name="Stock Allocated (Units)" dataKey="stockCount" fill="#38bdf8" radius={[4, 4, 0, 0]} barSize={35} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Chart C: Asset Portfolio (Category Spread Value) */}
        <Card>
          <CardHeader>
            <CardTitle>Inventory Category Spread & Valuation</CardTitle>
            <CardDescription>Total valuation (INR) of physical store assets categorized by sculpture material.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="h-[180px] w-full md:w-[60%]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="valuation">
                    {categoryChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-[40%] space-y-2.5 text-xs text-stone-500 dark:text-slate-400">
              {categoryChartData.map((entry, i) => (
                <div key={entry.name} className="flex items-center justify-between border-b border-stone-100 dark:border-slate-800 pb-1.5 last:border-0">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="truncate max-w-[100px]">{entry.name}</span>
                  </div>
                  <span className="font-semibold text-stone-700 dark:text-slate-200">₹{entry.valuation.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart D: Brokered Repair Ticket Margins */}
        <Card className="relative overflow-hidden">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Brokered Repair Margins & Partner Splits</CardTitle>
              {!isMaster && <Badge variant="danger">Restricted</Badge>}
            </div>
            <CardDescription>Artisan commission payout vs total restoration quote charged to client.</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {!isMaster && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-50/95 dark:bg-slate-950/80 backdrop-blur-md rounded-b-xl p-4 text-center z-10">
                <ShieldAlert className="w-8 h-8 text-amber-500 mb-2" />
                <h4 className="font-bold text-stone-700 dark:text-slate-200 text-sm">RBAC Protected Repair Data</h4>
                <p className="text-xs text-stone-500 dark:text-slate-400 max-w-sm mt-1">
                  Commission payouts and margins for third-party artisans require Master Administrator credentials.
                </p>
              </div>
            )}
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={repairChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-slate-800" vertical={false} />
                <XAxis dataKey="ticket" stroke="#a8a29e" fontSize={11} tickLine={false} />
                <YAxis stroke="#a8a29e" fontSize={11} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar name="Customer Invoice (INR)" dataKey="customerPrice" fill="#d98c10" radius={[4, 4, 0, 0]} barSize={25} />
                <Bar name="Artisan Payout (INR)" dataKey="techPayout" fill="#a78bfa" radius={[4, 4, 0, 0]} barSize={15} />
                <Line name="Gyan Ganga Margin" type="monotone" dataKey="netProfit" stroke="#34d399" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};
