import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldAlert, Send, Wrench, ArrowLeft, CheckCircle2, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../components/ui/CustomUI';
import { ServiceBroker, RepairRequest, AnonymizedCustomerRepairView } from '../services/ServiceBroker';

interface CustomerPortalProps {
  repairs: RepairRequest[];
  onAddChat: (repairId: string, message: string, author: string, isCustomer: boolean) => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({ repairs, onAddChat }) => {
  const { token } = useParams<{ token: string }>();
  const [customerMessage, setCustomerMessage] = useState('');

  const dbRequest = repairs.find(r => r.privatePortalToken === token);

  if (!dbRequest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#faf8f3] dark:bg-slate-950 text-stone-900 dark:text-slate-100">
        <Card className="max-w-md w-full text-center p-6">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-stone-900 dark:text-slate-100">Invalid Private Access Token</h2>
          <p className="text-sm text-stone-500 dark:text-slate-400 mt-2">
            The secure portal link you followed is invalid or has expired. Please contact Gyan Ganga support to verify your ticket token.
          </p>
          <div className="mt-6">
            <Link to="/"><Button variant="secondary" size="sm"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Admin</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  // ── Anonymization (Task 2 in action) ──
  const clientView: AnonymizedCustomerRepairView = ServiceBroker.anonymizeForCustomer(dbRequest);

  const handleSendMessage = () => {
    if (!customerMessage.trim()) return;
    onAddChat(dbRequest.id, customerMessage, 'Customer', true);
    setCustomerMessage('');
  };

  const stagesOrdered: RepairRequest['currentStage'][] = [
    'received', 'inspected', 'in_repair', 'quality_check', 'ready_for_pickup', 'completed'
  ];
  const currentStageIndex = stagesOrdered.indexOf(clientView.currentStage);

  return (
    <div className="min-h-screen bg-[#faf8f3] dark:bg-slate-950 text-stone-900 dark:text-slate-100 py-10 px-4 md:px-8 max-w-4xl mx-auto space-y-6">

      {/* Demo back banner */}
      <div className="flex justify-between items-center bg-white dark:bg-slate-900/40 border border-stone-200 dark:border-slate-800/80 p-3 px-4 rounded-xl text-xs shadow-sm">
        <span className="text-stone-500 dark:text-slate-400">
          Demo Customer Portal — <strong className="text-stone-700 dark:text-slate-300">Secure Anonymized Sandboxing Active</strong>
        </span>
        <Link to="/">
          <Button variant="outline" size="sm" className="h-7 text-[10px] py-0 px-2">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Admin Panel
          </Button>
        </Link>
      </div>

      {/* Brand Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight gold-text-gradient">
          Gyan Ganga Om Murti Mala Kendra
        </h2>
        <h3 className="text-stone-500 dark:text-slate-400 text-sm font-semibold tracking-wider uppercase">
          Private Restoration Tracking Portal
        </h3>
        <p className="text-xs text-stone-400 dark:text-slate-500 font-mono">Secure Ticket Ref: {clientView.ticketNumber}</p>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Left 2 Cols */}
        <div className="md:col-span-2 space-y-6">
          {/* Restoration Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Restoration Timeline Status</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="relative pl-6 border-l border-stone-200 dark:border-slate-800 space-y-6">
                {stagesOrdered.map((stage, idx) => {
                  const isPassed = idx <= currentStageIndex;
                  const isCurrent = idx === currentStageIndex;
                  const histItem = clientView.stagesHistory.find(h => h.stage === stage);
                  return (
                    <div key={stage} className="relative flex flex-col items-start gap-1">
                      <span className={`absolute -left-[31px] top-0.5 rounded-full p-0.5 border ${
                        isCurrent
                          ? 'bg-brand-500 border-brand-400 text-white animate-pulse'
                          : isPassed
                          ? 'bg-white dark:bg-slate-900 border-emerald-500 text-emerald-500'
                          : 'bg-stone-100 dark:bg-slate-950 border-stone-300 dark:border-slate-800 text-stone-400'
                      }`}>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold capitalize ${
                          isCurrent ? 'text-brand-600 dark:text-brand-300' : isPassed ? 'text-stone-800 dark:text-slate-200' : 'text-stone-400 dark:text-slate-600'
                        }`}>{stage.replace('_', ' ')}</span>
                        {histItem && <span className="text-[10px] text-stone-400 dark:text-slate-500 font-mono">{new Date(histItem.timestamp).toLocaleDateString()}</span>}
                      </div>
                      {histItem
                        ? <p className="text-xs text-stone-500 dark:text-slate-400 mt-0.5 leading-relaxed">{histItem.notes}</p>
                        : <p className="text-xs text-stone-300 dark:text-slate-600 mt-0.5">Awaiting status milestone.</p>
                      }
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Restoration Specs */}
          <Card>
            <CardHeader><CardTitle>Restoration Specifications</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-stone-400 dark:text-slate-500 block">Item Classification</span>
                  <span className="font-semibold text-stone-800 dark:text-slate-200">{clientView.itemCategory}</span>
                </div>
                <div>
                  <span className="text-stone-400 dark:text-slate-500 block">Total Restoration Quote</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">₹{clientView.totalPrice.toLocaleString('en-IN')}</span>
                </div>
              </div>
              <div className="border-t border-stone-100 dark:border-slate-900 pt-3">
                <span className="text-stone-400 dark:text-slate-500 text-xs block">Damage Report Details</span>
                <p className="text-xs text-stone-600 dark:text-slate-300 mt-1 leading-relaxed">{clientView.itemDescription}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Artisan & Chat */}
        <div className="space-y-6">
          {/* Anonymized Artisan Card */}
          <Card className="border border-brand-200 dark:border-brand-500/10">
            <CardHeader className="bg-stone-50/60 dark:bg-slate-900/30">
              <CardTitle className="text-xs uppercase tracking-wider text-stone-400 dark:text-slate-400">Assigned Restorer</CardTitle>
            </CardHeader>
            <CardContent className="p-5 text-center space-y-4">
              <div className="w-14 h-14 bg-brand-50 dark:bg-slate-900 rounded-full border border-brand-300 dark:border-brand-500/30 flex items-center justify-center mx-auto text-brand-600 dark:text-brand-400">
                <Wrench className="w-6 h-6 stroke-1.5" />
              </div>
              {clientView.technician ? (
                <div>
                  <h4 className="font-bold text-stone-900 dark:text-slate-200 text-sm">{clientView.technician.alias}</h4>
                  <p className="text-xs text-brand-600 dark:text-brand-400 mt-0.5">{clientView.technician.specialty}</p>
                  <div className="mt-4 bg-stone-100 dark:bg-slate-950 p-2.5 rounded border border-stone-200 dark:border-slate-900 text-[10px] text-stone-400 dark:text-slate-500 leading-relaxed">
                    🛡️ <strong>Broker Anonymization Shield:</strong> Contractor details are masked to preserve operational privacy.
                  </div>
                </div>
              ) : (
                <div>
                  <h4 className="font-bold text-amber-600 text-xs italic">Awaiting Assignment</h4>
                  <p className="text-xs text-stone-400 dark:text-slate-500 mt-1">Our masters are selecting the best artisan specialist for this restoration.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Broker Chat */}
          <Card className="flex flex-col h-[320px]">
            <CardHeader className="p-4 border-b border-stone-200 dark:border-slate-800/40">
              <CardTitle className="text-xs flex items-center gap-1.5 text-stone-600 dark:text-slate-300">
                <MessageSquare className="w-4 h-4 text-brand-500" />
                Artisan Broker Message Desk
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 overflow-y-auto no-scrollbar flex-1 space-y-2.5 bg-stone-50/60 dark:bg-slate-950/20 text-xs">
              {clientView.communicationLogs.map(log => {
                const isCust = log.sender === 'customer';
                const isSys = log.sender === 'system';
                if (isSys) {
                  return <div key={log.id} className="text-center text-[10px] text-stone-400 dark:text-slate-600 font-mono py-1">{log.message}</div>;
                }
                return (
                  <div key={log.id} className={`flex flex-col max-w-[85%] rounded-lg p-2.5 border ${
                    isCust
                      ? 'bg-brand-50 dark:bg-slate-900 border-brand-200 dark:border-slate-800 text-stone-800 dark:text-slate-200 ml-auto items-end'
                      : 'bg-white dark:bg-brand-950/30 border-stone-200 dark:border-brand-900/40 text-stone-800 dark:text-slate-200 mr-auto items-start'
                  }`}>
                    <span className="text-[9px] text-stone-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                      {isCust ? 'You (Customer)' : log.sender}
                    </span>
                    <p className="mt-0.5 leading-relaxed">{log.message}</p>
                    <span className="text-[8px] text-stone-300 dark:text-slate-600 font-mono mt-1">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}
            </CardContent>
            <div className="p-3 border-t border-stone-200 dark:border-slate-800/40 flex gap-2 bg-white/60 dark:bg-slate-900/10">
              <Input placeholder="Type reply to artisan..." className="h-8 text-xs py-1" value={customerMessage}
                onChange={e => setCustomerMessage(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSendMessage(); }}
              />
              <Button size="sm" className="h-8 py-0 px-2.5" onClick={handleSendMessage}><Send className="w-3.5 h-3.5" /></Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
