import React, { useState } from 'react';
import { ShoppingBag, Plus, Search, Filter, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge, Dialog, Input, Label, Select } from '../components/ui/CustomUI';
import { Branch } from '../services/InventorySync';

interface OrdersProps {
  branches: Branch[];
  orders: any[];
  activeRole: string;
  onAddOrder: (order: any) => void;
}

export const Orders: React.FC<OrdersProps> = ({
  branches, orders, activeRole, onAddOrder
}) => {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(activeRole === 'master_admin' ? 'all' : activeRole);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [itemsText, setItemsText] = useState('');
  const [amount, setAmount] = useState('');
  const [cogsVal, setCogsVal] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [orderStatus, setOrderStatus] = useState('completed');
  const [orderBranch, setOrderBranch] = useState(branches[0]?.id || '');

  const isMaster = activeRole === 'master_admin';

  React.useEffect(() => {
    if (!isMaster) setSelectedBranch(activeRole);
  }, [activeRole, isMaster]);

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.customerName.toLowerCase().includes(search.toLowerCase()) || 
                          o.items.toLowerCase().includes(search.toLowerCase()) ||
                          o.id.toLowerCase().includes(search.toLowerCase());
    
    const branchObj = branches.find(b => b.id === selectedBranch);
    const matchesBranch = selectedBranch === 'all' || o.branchCode === branchObj?.code;

    return matchesSearch && matchesBranch;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !itemsText || !amount) return;

    const bId = isMaster ? orderBranch : activeRole;
    const branchObj = branches.find(b => b.id === bId);

    onAddOrder({
      id: `ord-${Math.floor(100 + Math.random() * 900)}`,
      branchCode: branchObj?.code || 'RAI',
      branchName: branchObj?.name.split(' ')[0] || 'Raipur',
      customerName,
      items: itemsText,
      totalAmount: parseFloat(amount) || 0,
      cogs: parseFloat(cogsVal) || Math.round((parseFloat(amount) || 0) * 0.45),
      status: orderStatus,
      paymentMethod,
      createdAt: new Date().toISOString()
    });

    setIsAddModalOpen(false);
    setCustomerName(''); setItemsText(''); setAmount(''); setCogsVal('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-brand-500" />
            Sales & Orders Ledger
          </h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Track customer invoices, retail sales figures, and register new customer orders.
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="w-full md:w-auto">
          <Plus className="w-4 h-4" /> Log New Purchase
        </Button>
      </div>

      {/* Filter panel */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400 dark:text-slate-500" />
            <Input 
              placeholder="Search by customer name, order ID, or product names..." 
              className="pl-9" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
          <div className="w-full md:w-[240px]">
            <Select 
              value={selectedBranch} 
              onChange={e => setSelectedBranch(e.target.value)} 
              disabled={!isMaster}
            >
              {isMaster && <option value="all">All Store Branches</option>}
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Transactions ({filteredOrders.length})</CardTitle>
          <CardDescription>Verified sales records from physical terminals and the e-commerce store.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-stone-50 dark:bg-slate-900/40 text-xs font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider border-b border-stone-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Order ID / Date</th>
                <th className="p-4">Branch</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Purchased Items</th>
                <th className="p-4 text-right">Amount (INR)</th>
                <th className="p-4 text-center">Payment</th>
                <th className="p-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800/40 text-stone-700 dark:text-slate-300">
              {filteredOrders.map(o => (
                <tr key={o.id} className="hover:bg-stone-50/85 dark:hover:bg-slate-900/10 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-stone-900 dark:text-slate-200 font-mono text-xs">{o.id}</div>
                    <div className="text-[10px] text-stone-400 dark:text-slate-500 font-mono mt-0.5">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <Badge variant="brand">{o.branchCode}</Badge>
                  </td>
                  <td className="p-4 font-semibold text-stone-900 dark:text-slate-200">{o.customerName}</td>
                  <td className="p-4 text-xs max-w-[200px] truncate">{o.items}</td>
                  <td className="p-4 text-right font-mono font-bold text-stone-850 dark:text-slate-100">
                    ₹{o.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4 text-center font-semibold text-xs text-stone-500 dark:text-slate-400">{o.paymentMethod}</td>
                  <td className="p-4 text-center">
                    <Badge variant={o.status === 'completed' ? 'success' : 'warning'}>
                      {o.status}
                    </Badge>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-400 dark:text-slate-500">
                    No order transactions recorded in current view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Add Order Dialog */}
      <Dialog 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title="Log Store Purchase Receipt"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSubmit}>Save Receipt</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="custName">Customer Name</Label>
              <Input 
                id="custName" 
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)} 
                placeholder="e.g. Priyanshu Sharma" 
              />
            </div>
            <div>
              <Label htmlFor="orderBranch">Store Branch</Label>
              <Select 
                id="orderBranch" 
                value={orderBranch} 
                onChange={e => setOrderBranch(e.target.value)}
                disabled={!isMaster}
              >
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="items">Purchased Products (Description)</Label>
            <Input 
              id="items" 
              value={itemsText} 
              onChange={e => setItemsText(e.target.value)} 
              placeholder="e.g. Akhand Diya (2x), Marble Ganesha Murti (1x)" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Sale Amount (INR)</Label>
              <Input 
                id="amount" 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                placeholder="e.g. 58600" 
              />
            </div>
            <div>
              <Label htmlFor="cogs">Cost of Goods (COGS - Optional)</Label>
              <Input 
                id="cogs" 
                type="number" 
                value={cogsVal} 
                onChange={e => setCogsVal(e.target.value)} 
                placeholder="Auto-calculated if blank" 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="payment">Payment Mode</Label>
              <Select 
                id="payment" 
                value={paymentMethod} 
                onChange={e => setPaymentMethod(e.target.value)}
              >
                <option value="UPI">UPI (BHIM/PhonePe/GPay)</option>
                <option value="Cash">Cash Currency</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="Razorpay">Razorpay Gateway</option>
                <option value="Cheque">Bank Cheque</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="status">Execution Status</Label>
              <Select 
                id="status" 
                value={orderStatus} 
                onChange={e => setOrderStatus(e.target.value)}
              >
                <option value="completed">Completed / Handed Over</option>
                <option value="processing">Processing / Shipping</option>
              </Select>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
};
