import React, { useState } from 'react';
import { Users, Plus, Search, Mail, Phone, Award } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge, Dialog, Input, Label, Select } from '../components/ui/CustomUI';
import { Customer } from '../services/mockData';
import { Branch } from '../services/InventorySync';

interface CustomersProps {
  branches: Branch[];
  customers: Customer[];
  activeRole: string;
  onAddCustomer: (customer: any) => void;
}

export const Customers: React.FC<CustomersProps> = ({
  branches, customers, activeRole, onAddCustomer
}) => {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(activeRole === 'master_admin' ? 'all' : activeRole);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [tier, setTier] = useState<'Classic' | 'Silver' | 'Gold' | 'Platinum'>('Classic');
  const [regBranch, setRegBranch] = useState(branches[0]?.id || '');
  const [notes, setNotes] = useState('');

  const isMaster = activeRole === 'master_admin';

  React.useEffect(() => {
    if (!isMaster) setSelectedBranch(activeRole);
  }, [activeRole, isMaster]);

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.phone.includes(search) || 
                          c.email.toLowerCase().includes(search.toLowerCase()) || 
                          c.city.toLowerCase().includes(search.toLowerCase());

    const matchesBranch = selectedBranch === 'all' || c.registeredBranchId === selectedBranch;

    return matchesSearch && matchesBranch;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    onAddCustomer({
      id: `cust-${Math.floor(100 + Math.random() * 900)}`,
      name,
      phone,
      email,
      city,
      loyaltyTier: tier,
      totalSpent: 0,
      ordersCount: 0,
      registeredBranchId: isMaster ? regBranch : activeRole,
      notes
    });

    setIsAddModalOpen(false);
    setName(''); setPhone(''); setEmail(''); setCity(''); setNotes('');
  };

  const getTierColor = (loyalty: Customer['loyaltyTier']) => {
    switch(loyalty) {
      case 'Platinum': return 'danger';
      case 'Gold': return 'warning';
      case 'Silver': return 'info';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 flex items-center gap-3">
            <Users className="w-8 h-8 text-brand-500" />
            CRM Customer Database
          </h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Maintain customer relationship profiles, monitor historical branch spent, and track loyalty programs.
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="w-full md:w-auto">
          <Plus className="w-4 h-4" /> Add Customer Profile
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400 dark:text-slate-500" />
            <Input 
              placeholder="Search by client name, telephone, email, city location..." 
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
              {isMaster && <option value="all">All Preferred Branches</option>}
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Grid of Customers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCustomers.map(c => (
          <Card key={c.id} className="gold-glow-hover flex flex-col justify-between border border-stone-200 dark:border-slate-800">
            <CardHeader className="bg-stone-50/50 dark:bg-slate-900/10 p-5">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-slate-100 text-base">{c.name}</h3>
                  <span className="text-[10px] text-stone-400 dark:text-slate-500 font-mono mt-0.5 block">ID: {c.id}</span>
                </div>
                <Badge variant={getTierColor(c.loyaltyTier)} className="flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {c.loyaltyTier}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-5 flex-1 space-y-3.5 text-xs text-stone-600 dark:text-slate-300">
              <div className="space-y-1.5 font-mono">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
                  <span>{c.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
                  <span className="truncate">{c.email || 'No email registered'}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center bg-stone-50 dark:bg-slate-900/40 p-2.5 rounded border border-stone-100 dark:border-slate-800">
                <div>
                  <div className="text-[10px] text-stone-400 dark:text-slate-500 uppercase">Total spent</div>
                  <div className="font-bold text-stone-900 dark:text-slate-100 font-mono text-sm mt-0.5">
                    ₹{c.totalSpent.toLocaleString('en-IN')}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 dark:text-slate-500 uppercase">Orders</div>
                  <div className="font-semibold text-stone-900 dark:text-slate-100 font-mono text-sm mt-0.5">
                    {c.ordersCount}
                  </div>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div>City: <strong className="text-stone-800 dark:text-slate-200">{c.city || 'Chhasttisgarh'}</strong></div>
                <div>Registered: <strong className="text-brand-600 dark:text-brand-300">{branches.find(b => b.id === c.registeredBranchId)?.name.split(' ')[0]}</strong></div>
              </div>

              {c.notes && (
                <div className="text-[11px] text-stone-500 dark:text-slate-400 italic bg-stone-100/50 dark:bg-slate-950/20 p-2 rounded border border-stone-100 dark:border-slate-900">
                  Notes: {c.notes}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {filteredCustomers.length === 0 && (
          <div className="col-span-full py-12 text-center text-stone-400 dark:text-slate-500">
            No customer profiles matched the search filters.
          </div>
        )}
      </div>

      {/* Add customer modal */}
      <Dialog 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        title="Add CRM Customer Account"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSubmit}>Create Profile</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Client Full Name</Label>
              <Input id="name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramesh Agrawal" />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 93000 00123" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ramesh@gmail.com" />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Raipur" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tier">Loyalty Tier</Label>
              <Select id="tier" value={tier} onChange={e => setTier(e.target.value as any)}>
                <option value="Classic">Classic Segment</option>
                <option value="Silver">Silver Segment</option>
                <option value="Gold">Gold VIP Segment</option>
                <option value="Platinum">Platinum VVIP Segment</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="regBranch">Home Branch Preferred</Label>
              <Select id="regBranch" value={regBranch} onChange={e => setRegBranch(e.target.value)}>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="notes">CRM Client Profile Notes</Label>
            <Input id="notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Highly values gold carvings. Prefers phone updates." />
          </div>
        </div>
      </Dialog>
    </div>
  );
};
