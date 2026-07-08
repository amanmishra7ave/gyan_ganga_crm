import React, { useState } from 'react';
import { Hammer, Search, ShieldCheck, Mail, ShieldAlert, Award, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge, Input } from '../components/ui/CustomUI';
import { Technician, RepairRequest } from '../services/ServiceBroker';

interface TechniciansProps {
  technicians: Technician[];
  repairs: RepairRequest[];
  activeRole: string;
}

export const Technicians: React.FC<TechniciansProps> = ({
  technicians, repairs, activeRole
}) => {
  const [search, setSearch] = useState('');
  const isMaster = activeRole === 'master_admin';

  const filteredTechs = technicians.filter(t => 
    t.fullName.toLowerCase().includes(search.toLowerCase()) ||
    t.specialization.toLowerCase().includes(search.toLowerCase()) ||
    t.agency.toLowerCase().includes(search.toLowerCase())
  );

  const getTechStats = (techId: string) => {
    const techRepairs = repairs.filter(r => r.technicianAssignment?.id === techId);
    const active = techRepairs.filter(r => r.currentStage !== 'completed').length;
    const completed = techRepairs.filter(r => r.currentStage === 'completed').length;
    const totalPayouts = techRepairs.reduce((sum, r) => sum + r.financials.technicianPayout, 0);

    return { active, completed, totalPayouts };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-stone-900 dark:text-slate-100 flex items-center gap-3">
          <Hammer className="w-8 h-8 text-brand-500" />
          Artisan Partner Directory
        </h1>
        <p className="text-stone-500 dark:text-slate-400 text-sm mt-1">
          Monitor independent restoration specialists, track active assignments, and review contractor payouts.
        </p>
      </div>

      {/* Security Info Banner */}
      <Card className="border border-emerald-500/20 bg-emerald-50/20 dark:bg-emerald-950/10">
        <CardContent className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-550 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-stone-900 dark:text-slate-200 text-xs">PII Anonymization Protocol (Broker Shield)</h4>
              <p className="text-[11px] text-stone-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                Contact information, real names, and payouts are restricted to internal dashboards. 
                Private customer portals map technicians to randomized aliases (e.g., <strong>Master Artisan #GG-RC44</strong>) automatically.
              </p>
            </div>
          </div>
          <Badge variant="success" className="shrink-0 flex items-center gap-1">
            Secure Broker Active
          </Badge>
        </CardContent>
      </Card>

      {/* Search Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400 dark:text-slate-500" />
            <Input 
              placeholder="Search by artisan name, specialization, workshop agency..." 
              className="pl-9" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </CardContent>
      </Card>

      {/* Technicians list */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTechs.map(t => {
          const stats = getTechStats(t.id);
          return (
            <Card key={t.id} className="border border-stone-200 dark:border-slate-800 hover:border-brand-400/20 dark:hover:border-brand-500/20 transition-all gold-glow-hover flex flex-col justify-between">
              <CardHeader className="bg-stone-50/50 dark:bg-slate-900/10 p-5">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-bold text-stone-900 dark:text-slate-100 text-base">{t.fullName}</h3>
                    <p className="text-xs text-brand-600 dark:text-brand-400 font-semibold mt-0.5">{t.specialization}</p>
                    <span className="text-[10px] text-stone-400 dark:text-slate-500 mt-1 block font-mono">{t.agency}</span>
                  </div>
                  <Badge variant="brand" className="text-[10px] font-mono shrink-0">
                    {t.anonymizedAlias}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs">
                {/* Stats grid */}
                <div className="grid grid-cols-3 gap-2 text-center bg-stone-50 dark:bg-slate-950/50 p-3 rounded-lg border border-stone-100 dark:border-slate-900">
                  <div>
                    <div className="text-[9px] text-stone-400 dark:text-slate-500 uppercase tracking-wider">Active Tasks</div>
                    <div className="font-bold text-stone-850 dark:text-slate-200 text-sm mt-0.5">{stats.active}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-stone-400 dark:text-slate-500 uppercase tracking-wider">Restored</div>
                    <div className="font-bold text-stone-850 dark:text-slate-200 text-sm mt-0.5">{stats.completed}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-stone-400 dark:text-slate-500 uppercase tracking-wider">Paid Out</div>
                    {isMaster ? (
                      <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm mt-0.5">₹{stats.totalPayouts.toLocaleString('en-IN')}</div>
                    ) : (
                      <div className="text-red-500 dark:text-red-400 font-semibold mt-1 text-[10px] flex items-center justify-center gap-0.5">
                        <ShieldAlert className="w-3 h-3" /> Hidden
                      </div>
                    )}
                  </div>
                </div>

                {/* Details list */}
                <div className="space-y-1.5 font-mono text-[11px] border-t border-stone-150 dark:border-slate-900/60 pt-3">
                  <div className="flex justify-between">
                    <span className="text-stone-400 dark:text-slate-500">Contact Number:</span>
                    <span className="font-medium text-stone-800 dark:text-slate-200">{t.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400 dark:text-slate-500">Secure Alias Speciality:</span>
                    <span className="font-medium text-stone-800 dark:text-slate-200">{t.anonymizedSpecialty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-400 dark:text-slate-500">Contractor Tier:</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-500 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Premium Artisan
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filteredTechs.length === 0 && (
          <div className="col-span-full py-12 text-center text-stone-400 dark:text-slate-500">
            No registered artisan records found matching search query.
          </div>
        )}
      </div>
    </div>
  );
};
