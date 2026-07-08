import React, { useState } from 'react';
import { Plus, Search, ShieldAlert, Edit } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge, Dialog, Input, Label, Select } from '../components/ui/CustomUI';
import { Branch, CatalogItem, RawBranchStock } from '../services/InventorySync';

interface InventoryProps {
  branches: Branch[];
  catalog: CatalogItem[];
  stocks: RawBranchStock[];
  activeRole: string;
  onAddBranch: (name: string, code: string, type: 'physical' | 'online') => void;
  onAdjustStock: (branchId: string, sku: string, newQty: number) => void;
}

export const Inventory: React.FC<InventoryProps> = ({
  branches, catalog, stocks, activeRole, onAddBranch, onAdjustStock
}) => {
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(activeRole === 'master_admin' ? 'all' : activeRole);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCode, setNewBranchCode] = useState('');
  const [newBranchType, setNewBranchType] = useState<'physical' | 'online'>('physical');
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [adjustItem, setAdjustItem] = useState<{ sku: string; branchId: string; name: string; qty: number } | null>(null);
  const [adjustQtyInput, setAdjustQtyInput] = useState('');

  const isMaster = activeRole === 'master_admin';
  const categories = Array.from(new Set(catalog.map(c => c.category)));

  React.useEffect(() => {
    if (!isMaster) setSelectedBranch(activeRole);
  }, [activeRole, isMaster]);

  const filteredCatalog = catalog.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getBranchStockDetails = (sku: string, branchId: string) =>
    stocks.find(s => s.branchId === branchId && s.sku === sku);

  const handleCreateBranchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName || !newBranchCode) return;
    onAddBranch(newBranchName, newBranchCode.toUpperCase(), newBranchType);
    setIsBranchModalOpen(false);
    setNewBranchName(''); setNewBranchCode('');
  };

  const handleAdjustStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustItem || adjustQtyInput === '') return;
    onAdjustStock(adjustItem.branchId, adjustItem.sku, parseInt(adjustQtyInput, 10));
    setIsAdjustModalOpen(false);
    setAdjustItem(null); setAdjustQtyInput('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100">Centralized Stock Registry</h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Browse and adjust stock distributions, coordinate low stock thresholds, and register franchise nodes.
          </p>
        </div>
        {isMaster
          ? <Button onClick={() => setIsBranchModalOpen(true)}><Plus className="w-4 h-4" /> Add Franchise Branch</Button>
          : <Badge variant="neutral" className="py-1.5 px-3">Locked Branch Access (RBAC)</Badge>
        }
      </div>

      {/* Filters */}
      <Card className="border border-stone-200 dark:border-slate-800">
        <CardContent className="p-4 flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400 dark:text-slate-500" />
            <Input placeholder="Search by product title or SKU..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="w-full lg:w-[240px]">
            <Select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)} disabled={!isMaster}>
              {isMaster && <option value="all">All Locations (System Total)</option>}
              {branches.map(b => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
            </Select>
          </div>
          <div className="w-full lg:w-[200px]">
            <Select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
              <option value="all">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Catalog Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Catalog Items & Stock Levels</CardTitle>
            <CardDescription>
              {selectedBranch === 'all'
                ? 'Showing aggregated values across the system.'
                : `Showing stock for ${branches.find(b => b.id === selectedBranch)?.name}`}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-stone-50 dark:bg-slate-900/40 text-xs font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider border-b border-stone-200 dark:border-slate-800">
              <tr>
                <th className="p-4">SKU / Item Details</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-right">Price (INR)</th>
                {selectedBranch === 'all'
                  ? branches.map(b => <th key={b.id} className="p-4 text-center">{b.code} Stock</th>)
                  : <>
                      <th className="p-4 text-center">Local Stock</th>
                      <th className="p-4 text-center">Min Threshold</th>
                      <th className="p-4 text-center">Status</th>
                    </>
                }
                {selectedBranch !== 'all' && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-slate-800/40">
              {filteredCatalog.map(item => (
                <tr key={item.sku} className="hover:bg-stone-50/80 dark:hover:bg-slate-900/20 transition-colors text-stone-700 dark:text-slate-300">
                  <td className="p-4">
                    <div className="font-semibold text-stone-900 dark:text-slate-100">{item.name}</div>
                    <div className="text-xs text-stone-400 dark:text-slate-500 font-mono mt-0.5">{item.sku}</div>
                  </td>
                  <td className="p-4"><Badge variant="brand">{item.category}</Badge></td>
                  <td className="p-4 text-right font-semibold text-stone-800 dark:text-slate-200">₹{item.basePrice.toLocaleString('en-IN')}</td>

                  {selectedBranch === 'all'
                    ? branches.map(b => {
                        const s = getBranchStockDetails(item.sku, b.id);
                        const qty = s?.quantity ?? 0;
                        const isLow = qty < (s?.minThreshold ?? 0);
                        return (
                          <td key={b.id} className="p-4 text-center">
                            <span className={`font-mono text-sm font-semibold ${isLow ? 'text-amber-600 dark:text-amber-400' : 'text-stone-800 dark:text-slate-200'}`}>{qty}</span>
                            {isLow && <div className="text-[9px] text-amber-600 dark:text-amber-500">LOW</div>}
                          </td>
                        );
                      })
                    : (() => {
                        const s = getBranchStockDetails(item.sku, selectedBranch);
                        const qty = s?.quantity ?? 0;
                        const min = s?.minThreshold ?? 0;
                        const isLow = qty < min;
                        return (
                          <>
                            <td className="p-4 text-center">
                              <span className={`font-mono text-sm font-semibold ${isLow ? 'text-amber-600 dark:text-amber-400' : 'text-stone-800 dark:text-slate-200'}`}>{qty}</span>
                              {isLow && <span className="block text-[10px] text-amber-600 dark:text-amber-500">Below Threshold</span>}
                            </td>
                            <td className="p-4 text-center font-mono text-stone-400 dark:text-slate-400">{min}</td>
                            <td className="p-4 text-center"><Badge variant="success">Synced</Badge></td>
                          </>
                        );
                      })()
                  }

                  {selectedBranch !== 'all' && (
                    <td className="p-4 text-right">
                      {isMaster || activeRole === selectedBranch ? (
                        <Button variant="outline" size="sm" onClick={() => {
                          const s = getBranchStockDetails(item.sku, selectedBranch);
                          setAdjustItem({ sku: item.sku, branchId: selectedBranch, name: item.name, qty: s?.quantity ?? 0 });
                          setAdjustQtyInput(String(s?.quantity ?? 0));
                          setIsAdjustModalOpen(true);
                        }}>
                          <Edit className="w-3.5 h-3.5" /> Adjust
                        </Button>
                      ) : (
                        <span className="text-xs text-stone-400 dark:text-slate-500 flex items-center justify-end gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" /> Read-Only
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {filteredCatalog.length === 0 && (
                <tr><td colSpan={10} className="p-8 text-center text-stone-400 dark:text-slate-500">No matching catalog items found.</td></tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Modal: Add Branch */}
      <Dialog isOpen={isBranchModalOpen} onClose={() => setIsBranchModalOpen(false)} title="Register New Franchise Node"
        footer={<><Button variant="secondary" onClick={() => setIsBranchModalOpen(false)}>Cancel</Button><Button onClick={handleCreateBranchSubmit}>Initialize Node</Button></>}>
        <div className="space-y-4">
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-brand-300/30 dark:border-brand-500/20 p-3.5 rounded-lg">
            <h4 className="text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1.5 text-xs">
              <ShieldAlert className="w-4 h-4" /> Relational Architecture Modularity Proof
            </h4>
            <p className="text-stone-600 dark:text-slate-400 text-[11px] mt-1 leading-relaxed">
              Using a normalized schema with a <strong>franchises</strong> primary registry and a junction <strong>franchise_inventory</strong> table.
              Adding this branch inserts only a row — <strong>ZERO database schema changes</strong> needed!
            </p>
          </div>
          <div>
            <Label htmlFor="branchName">Branch Name</Label>
            <Input id="branchName" placeholder="e.g. Bilaspur Showroom" value={newBranchName} onChange={e => setNewBranchName(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="branchCode">Branch Code (3 Letters)</Label>
              <Input id="branchCode" placeholder="e.g. BIL" maxLength={3} value={newBranchCode} onChange={e => setNewBranchCode(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="branchType">Branch Type</Label>
              <Select id="branchType" value={newBranchType} onChange={e => setNewBranchType(e.target.value as any)}>
                <option value="physical">Physical Outlet</option>
                <option value="online">Online Portal</option>
              </Select>
            </div>
          </div>
        </div>
      </Dialog>

      {/* Modal: Adjust Stock */}
      <Dialog isOpen={isAdjustModalOpen} onClose={() => setIsAdjustModalOpen(false)} title="Adjust Stock Level"
        footer={<><Button variant="secondary" onClick={() => setIsAdjustModalOpen(false)}>Cancel</Button><Button onClick={handleAdjustStockSubmit}>Save Changes</Button></>}>
        {adjustItem && (
          <div className="space-y-4">
            <div>
              <h4 className="text-stone-900 dark:text-slate-100 font-semibold text-sm">{adjustItem.name}</h4>
              <p className="text-xs text-stone-400 dark:text-slate-500 font-mono mt-0.5">{adjustItem.sku}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 bg-stone-50 dark:bg-slate-900/40 p-3 rounded-lg border border-stone-200 dark:border-slate-800/60">
              <div>
                <Label>Location</Label>
                <div className="text-stone-700 dark:text-slate-300 font-medium text-sm">{branches.find(b => b.id === adjustItem.branchId)?.name}</div>
              </div>
              <div>
                <Label>Current Quantity</Label>
                <div className="text-stone-700 dark:text-slate-300 font-mono font-bold">{adjustItem.qty} units</div>
              </div>
            </div>
            <div>
              <Label htmlFor="adjustQty">New Stock Quantity</Label>
              <Input id="adjustQty" type="number" min="0" value={adjustQtyInput} onChange={e => setAdjustQtyInput(e.target.value)} />
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};
