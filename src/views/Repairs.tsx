import React, { useState } from 'react';
import { Wrench, UserPlus, Clipboard, Eye, Plus, Send, ShieldCheck, PhoneCall } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, Button, Badge, Dialog, Input, Label, Select, Textarea } from '../components/ui/CustomUI';
import { ServiceBroker, RepairRequest, Technician } from '../services/ServiceBroker';
import { Branch } from '../services/InventorySync';

interface RepairsProps {
  branches: Branch[];
  repairs: RepairRequest[];
  technicians: Technician[];
  activeRole: string;
  onAddRepair: (repair: any) => void;
  onAssignTech: (repairId: string, technicianId: string, payout: number) => void;
  onUpdateStage: (repairId: string, stage: RepairRequest['currentStage'], notes: string) => void;
  onAddChat: (repairId: string, message: string, author: string, isCustomer: boolean) => void;
}

export const Repairs: React.FC<RepairsProps> = ({
  branches, repairs, technicians, activeRole,
  onAddRepair, onAssignTech, onUpdateStage, onAddChat
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [activeRepairId, setActiveRepairId] = useState<string | null>(null);

  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [itemCat, setItemCat] = useState('Marble Murti');
  const [itemDesc, setItemDesc] = useState('');
  const [recBranch, setRecBranch] = useState(branches[0]?.id || '');
  const [custPrice, setCustPrice] = useState('3000');
  const [estMaterials, setEstMaterials] = useState('500');

  const [selectedTechId, setSelectedTechId] = useState(technicians[0]?.id || '');
  const [techPayout, setTechPayout] = useState('1500');
  const [newStage, setNewStage] = useState<RepairRequest['currentStage']>('received');
  const [stageNotes, setStageNotes] = useState('');
  const [chatInputs, setChatInputs] = useState<{ [repairId: string]: string }>({});
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const isMaster = activeRole === 'master_admin';
  const filteredRepairs = isMaster ? repairs : repairs.filter(r => r.receivedBranchId === activeRole);

  const handleCopyLink = (token: string) => {
    const portalUrl = `${window.location.origin}/portal/repair/${token}`;
    navigator.clipboard.writeText(portalUrl).then(() => {
      setCopiedToken(token);
      setTimeout(() => setCopiedToken(null), 2500);
    });
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone || !itemDesc) return;
    onAddRepair({
      customerName: custName, customerPhone: custPhone, customerEmail: custEmail,
      itemCategory: itemCat, itemDescription: itemDesc,
      receivedBranchId: recBranch,
      receivedBranchName: branches.find(b => b.id === recBranch)?.name || '',
      currentStage: 'received',
      financials: {
        agreedCustomerPrice: parseFloat(custPrice) || 0,
        technicianPayout: 0,
        materialsCost: parseFloat(estMaterials) || 0,
        netMargin: parseFloat(custPrice) - (parseFloat(estMaterials) || 0)
      }
    });
    setIsAddModalOpen(false);
    setCustName(''); setCustPhone(''); setCustEmail(''); setItemDesc('');
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRepairId || !selectedTechId) return;
    onAssignTech(activeRepairId, selectedTechId, parseFloat(techPayout) || 0);
    setIsAssignModalOpen(false); setActiveRepairId(null);
  };

  const handleStageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRepairId) return;
    onUpdateStage(activeRepairId, newStage, stageNotes || `Stage updated to ${newStage}`);
    setIsStageModalOpen(false); setStageNotes(''); setActiveRepairId(null);
  };

  const handleSendAdminMessage = (repairId: string) => {
    const msg = chatInputs[repairId];
    if (!msg) return;
    const author = isMaster ? 'Master Admin' : branches.find(b => b.id === activeRole)?.name || 'Branch Manager';
    onAddChat(repairId, msg, author, false);
    setChatInputs(prev => ({ ...prev, [repairId]: '' }));
  };

  const stageBadgeVariant = (stage: RepairRequest['currentStage']) => {
    switch (stage) {
      case 'received': return 'neutral';
      case 'inspected': return 'info';
      case 'in_repair': return 'warning';
      case 'quality_check': return 'brand';
      case 'ready_for_pickup': return 'success';
      case 'completed': return 'success';
      default: return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100">Brokered Repair Service Manager</h1>
          <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
            Track customer restore tickets, assign independent artisans, and distribute private portal links.
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}><Plus className="w-4 h-4" /> Log Repair Request</Button>
      </div>

      {/* Repair Cards */}
      <div className="space-y-4">
        {filteredRepairs.map(repair => (
          <Card key={repair.id} className="border border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700/60 transition-all gold-glow-hover">
            <CardHeader className="bg-stone-50/60 dark:bg-slate-900/10 flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 pb-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-stone-900 dark:text-slate-200 text-base">{repair.ticketNumber}</span>
                  <Badge variant={stageBadgeVariant(repair.currentStage)}>{repair.currentStage.replace('_', ' ')}</Badge>
                  <span className="text-xs text-stone-400 dark:text-slate-500 font-mono">Logged: {new Date(repair.createdAt).toLocaleDateString()}</span>
                </div>
                <CardDescription className="mt-1">Received at: <strong className="text-stone-700 dark:text-slate-300">{repair.receivedBranchName}</strong></CardDescription>
              </div>
              <div className="flex items-center gap-2.5">
                <Button variant="outline" size="sm" onClick={() => handleCopyLink(repair.privatePortalToken)}>
                  <Clipboard className="w-3.5 h-3.5" />
                  {copiedToken === repair.privatePortalToken ? 'Copied URL!' : 'Copy Portal Link'}
                </Button>
                <a href={`/portal/repair/${repair.privatePortalToken}`} target="_blank" rel="noopener noreferrer">
                  <Button variant="secondary" size="sm"><Eye className="w-3.5 h-3.5" /> View Portal</Button>
                </a>
              </div>
            </CardHeader>

            <CardContent className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Col 1: Customer & Item */}
              <div className="space-y-3.5">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block">Customer Details</span>
                  <div className="font-semibold text-stone-900 dark:text-slate-100 mt-1">{repair.customerName}</div>
                  <div className="text-xs text-stone-500 dark:text-slate-400 mt-0.5">{repair.customerPhone} | {repair.customerEmail || 'No Email'}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block">Item & Damage Description</span>
                  <div className="text-xs text-stone-600 dark:text-slate-300 font-medium mt-1">
                    <Badge variant="brand" className="mr-1.5">{repair.itemCategory}</Badge>
                    {repair.itemDescription}
                  </div>
                </div>
              </div>

              {/* Col 2: Technician & Financials */}
              <div className="space-y-3.5 bg-stone-50 dark:bg-slate-950/40 p-4 rounded-lg border border-stone-200 dark:border-slate-900">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
                    Technician Assignment (Secure Admin View)
                  </span>
                  {repair.technicianAssignment ? (
                    <div className="mt-2 text-xs space-y-1 text-stone-600 dark:text-slate-300">
                      <div className="font-semibold text-stone-900 dark:text-slate-100">{repair.technicianAssignment.fullName}</div>
                      <div>Specialty: {repair.technicianAssignment.specialization}</div>
                      <div>Agency: {repair.technicianAssignment.agency}</div>
                      <div className="text-stone-400 dark:text-slate-400 flex items-center gap-1 font-mono text-[10px] bg-stone-100 dark:bg-slate-900/60 py-0.5 px-1.5 rounded w-fit mt-1">
                        <PhoneCall className="w-2.5 h-2.5" /> {repair.technicianAssignment.phone}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs text-amber-600 dark:text-amber-500 font-semibold italic">Unassigned Partner</span>
                      <Button variant="primary" size="sm" onClick={() => { setActiveRepairId(repair.id); setIsAssignModalOpen(true); }} className="py-1 text-xs">
                        <UserPlus className="w-3 h-3" /> Assign Tech
                      </Button>
                    </div>
                  )}
                </div>
                <div className="border-t border-stone-200 dark:border-slate-900 pt-2">
                  <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block">Internal Financial Ledger</span>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-center text-xs">
                    <div>
                      <div className="text-[10px] text-stone-400 dark:text-slate-500">Retail Price</div>
                      <div className="font-semibold text-stone-800 dark:text-slate-200">₹{repair.financials.agreedCustomerPrice}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400 dark:text-slate-500">Tech Payout</div>
                      <div className="font-semibold text-amber-600 dark:text-amber-500">₹{repair.financials.technicianPayout}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-stone-400 dark:text-slate-500">Net Profit</div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">₹{repair.financials.netMargin}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Col 3: Chat */}
              <div className="flex flex-col h-full justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider block">Portal Logs & Live Chat</span>
                  <div className="mt-2 max-h-[100px] overflow-y-auto no-scrollbar space-y-1.5 text-[11px]">
                    {repair.communicationLogs.map(log => (
                      <div key={log.id} className="bg-stone-100 dark:bg-slate-900/60 p-1.5 rounded border border-stone-200 dark:border-slate-800/30">
                        <div className="flex justify-between text-[9px] text-stone-400 dark:text-slate-500 font-mono">
                          <span>{log.author}</span>
                          <span>{new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className="text-stone-700 dark:text-slate-300 mt-0.5 leading-relaxed">{log.message}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2 items-center border-t border-stone-200 dark:border-slate-900 pt-2">
                  <Input
                    placeholder="Message customer..."
                    className="h-8 text-xs py-1"
                    value={chatInputs[repair.id] || ''}
                    onChange={e => setChatInputs(prev => ({ ...prev, [repair.id]: e.target.value }))}
                    onKeyDown={e => { if (e.key === 'Enter') handleSendAdminMessage(repair.id); }}
                  />
                  <Button size="sm" className="h-8 py-0 px-2.5" onClick={() => handleSendAdminMessage(repair.id)}>
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </CardContent>

            {/* Footer bar */}
            <div className="px-5 py-3 border-t border-stone-200 dark:border-slate-900/60 flex justify-between items-center bg-stone-50/40 dark:bg-slate-900/10 text-xs">
              <span className="text-stone-400 dark:text-slate-500">
                Portal Token: <span className="font-mono text-stone-500 dark:text-slate-400 select-all">{repair.privatePortalToken}</span>
              </span>
              <Button variant="outline" size="sm" onClick={() => { setActiveRepairId(repair.id); setNewStage(repair.currentStage); setIsStageModalOpen(true); }} className="h-7 text-[11px] py-0 px-2.5">
                <Wrench className="w-3 h-3" /> Update Status Stage
              </Button>
            </div>
          </Card>
        ))}
        {filteredRepairs.length === 0 && (
          <div className="text-center text-stone-400 dark:text-slate-500 py-12 bg-stone-100/50 dark:bg-slate-900/10 border border-dashed border-stone-300 dark:border-slate-800 rounded-xl">
            No repair tickets assigned or logged under this branch.
          </div>
        )}
      </div>

      {/* Modal: Log Repair */}
      <Dialog isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Register Repair Request Ticket"
        footer={<><Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button><Button onClick={handleAddSubmit}>Generate Ticket & Token</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label htmlFor="custName">Customer Full Name</Label><Input id="custName" value={custName} onChange={e => setCustName(e.target.value)} placeholder="e.g. Anil Dewangan" /></div>
            <div><Label htmlFor="custPhone">Customer Phone</Label><Input id="custPhone" value={custPhone} onChange={e => setCustPhone(e.target.value)} placeholder="+91 98271 22334" /></div>
          </div>
          <div><Label htmlFor="custEmail">Customer Email (Optional)</Label><Input id="custEmail" value={custEmail} onChange={e => setCustEmail(e.target.value)} placeholder="customer@gmail.com" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="itemCat">Item Category</Label>
              <Select id="itemCat" value={itemCat} onChange={e => setItemCat(e.target.value)}>
                <option value="Marble Murti">Marble Murti / Idol</option>
                <option value="Brass Statue">Brass Statue</option>
                <option value="Wooden Temple">Wooden Temple</option>
                <option value="Other Antique">Other Antique</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="recBranch">Receiving Branch</Label>
              <Select id="recBranch" value={recBranch} onChange={e => setRecBranch(e.target.value)} disabled={!isMaster}>
                {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </Select>
            </div>
          </div>
          <div><Label htmlFor="itemDesc">Item Damage & Restoration Details</Label><Textarea id="itemDesc" value={itemDesc} onChange={e => setItemDesc(e.target.value)} placeholder="e.g. 18-inch Brass Nataraja: Polish oxidized, weld the hand joints." /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label htmlFor="custPrice">Agreed Customer Quote (INR)</Label><Input id="custPrice" type="number" value={custPrice} onChange={e => setCustPrice(e.target.value)} /></div>
            <div><Label htmlFor="estMaterials">Est. Materials Cost (INR)</Label><Input id="estMaterials" type="number" value={estMaterials} onChange={e => setEstMaterials(e.target.value)} /></div>
          </div>
        </div>
      </Dialog>

      {/* Modal: Assign Technician */}
      <Dialog isOpen={isAssignModalOpen} onClose={() => setIsAssignModalOpen(false)} title="Assign Independent Specialist (ServiceBroker)"
        footer={<><Button variant="secondary" onClick={() => setIsAssignModalOpen(false)}>Cancel</Button><Button onClick={handleAssignSubmit}>Confirm Assignment</Button></>}>
        <div className="space-y-4">
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 p-3 rounded-lg text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
            <span className="font-semibold block mb-0.5">Technician Anonymization Protocol (Task 2)</span>
            Admin logs full business details. Customer portal will only see the alias: <strong>{technicians.find(t => t.id === selectedTechId)?.anonymizedAlias}</strong>
          </div>
          <div>
            <Label htmlFor="selectTech">Choose Registered Artisan Partner</Label>
            <Select id="selectTech" value={selectedTechId} onChange={e => setSelectedTechId(e.target.value)}>
              {technicians.map(tech => <option key={tech.id} value={tech.id}>{tech.fullName} ({tech.specialization}) - {tech.agency}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="payout">Negotiated Technician Payout (INR)</Label>
            <Input id="payout" type="number" value={techPayout} onChange={e => setTechPayout(e.target.value)} />
            <p className="text-[10px] text-stone-400 dark:text-slate-500 mt-1">This will deduct from margins on completion.</p>
          </div>
        </div>
      </Dialog>

      {/* Modal: Update Stage */}
      <Dialog isOpen={isStageModalOpen} onClose={() => setIsStageModalOpen(false)} title="Update Repair Lifecycle Stage"
        footer={<><Button variant="secondary" onClick={() => setIsStageModalOpen(false)}>Cancel</Button><Button onClick={handleStageSubmit}>Save Update</Button></>}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="stageSelect">Lifecycle Stage</Label>
            <Select id="stageSelect" value={newStage} onChange={e => setNewStage(e.target.value as any)}>
              <option value="received">Received / Logged</option>
              <option value="inspected">Inspected & Quoted</option>
              <option value="in_repair">In Repair</option>
              <option value="quality_check">Quality Check & Polish</option>
              <option value="ready_for_pickup">Ready for Pickup</option>
              <option value="completed">Completed & Handed Over</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="notes">Stage Progress Notes (Shown in Customer Portal)</Label>
            <Textarea id="notes" value={stageNotes} onChange={e => setStageNotes(e.target.value)} placeholder="e.g. Composite cure complete. Moving to final bronze polish." />
          </div>
        </div>
      </Dialog>
    </div>
  );
};
