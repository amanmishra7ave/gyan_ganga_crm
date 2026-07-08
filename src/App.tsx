import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Services & Mock Data
import { 
  getStoredData, 
  saveStoredData, 
  STORAGE_KEYS, 
  INITIAL_BRANCHES, 
  INITIAL_CATALOG, 
  INITIAL_BRANCH_STOCKS, 
  INITIAL_TECHNICIANS, 
  INITIAL_REPAIRS, 
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  Customer
} from './services/mockData';
import { Branch, CatalogItem, RawBranchStock } from './services/InventorySync';
import { RepairRequest, Technician, ServiceBroker } from './services/ServiceBroker';

// Layout & Views
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { Inventory } from './views/Inventory';
import { Repairs } from './views/Repairs';
import { Finances } from './views/Finances';
import { CustomerPortal } from './views/CustomerPortal';
import { Orders } from './views/Orders';
import { Customers } from './views/Customers';
import { Technicians } from './views/Technicians';
import { Analytics } from './views/Analytics';

function App() {
  // --- CORE STATE (Persisted in LocalStorage) ---
  const [branches, setBranches] = useState<Branch[]>(() => 
    getStoredData(STORAGE_KEYS.BRANCHES, INITIAL_BRANCHES)
  );
  const [catalog, setCatalog] = useState<CatalogItem[]>(() => 
    getStoredData(STORAGE_KEYS.CATALOG, INITIAL_CATALOG)
  );
  const [stocks, setStocks] = useState<RawBranchStock[]>(() => 
    getStoredData(STORAGE_KEYS.STOCKS, INITIAL_BRANCH_STOCKS)
  );
  const [technicians, setTechnicians] = useState<Technician[]>(() => 
    getStoredData(STORAGE_KEYS.TECHNICIANS, INITIAL_TECHNICIANS)
  );
  const [repairs, setRepairs] = useState<RepairRequest[]>(() => 
    getStoredData(STORAGE_KEYS.REPAIRS, INITIAL_REPAIRS)
  );
  const [orders, setOrders] = useState<any[]>(() => 
    getStoredData(STORAGE_KEYS.ORDERS, INITIAL_ORDERS)
  );
  const [customers, setCustomers] = useState<Customer[]>(() => 
    getStoredData(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  );

  // Active Role Simulator State
  const [activeRole, setActiveRole] = useState<string>('master_admin');

  // Theme State
  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('gg_theme') !== 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    localStorage.setItem('gg_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleThemeToggle = () => setIsDark(prev => !prev);

  // --- SAVE STATE WRAPPERS ---
  const updateBranchesState = (newBranches: Branch[]) => {
    setBranches(newBranches);
    saveStoredData(STORAGE_KEYS.BRANCHES, newBranches);
  };

  const updateStocksState = (newStocks: RawBranchStock[]) => {
    setStocks(newStocks);
    saveStoredData(STORAGE_KEYS.STOCKS, newStocks);
  };

  const updateRepairsState = (newRepairs: RepairRequest[]) => {
    setRepairs(newRepairs);
    saveStoredData(STORAGE_KEYS.REPAIRS, newRepairs);
  };

  const updateOrdersState = (newOrders: any[]) => {
    setOrders(newOrders);
    saveStoredData(STORAGE_KEYS.ORDERS, newOrders);
  };

  const updateCustomersState = (newCustomers: Customer[]) => {
    setCustomers(newCustomers);
    saveStoredData(STORAGE_KEYS.CUSTOMERS, newCustomers);
  };

  // --- ACTION HANDLERS ---

  // 1. ADD NEW BRANCH (Zero database migration modular proof)
  const handleAddBranch = (name: string, code: string, type: 'physical' | 'online') => {
    const newBranchId = `br-${code.toLowerCase()}`;
    const newBranch: Branch = {
      id: newBranchId,
      name,
      code,
      isActive: true
    };

    // Update branches
    const updatedBranches = [...branches, newBranch];
    updateBranchesState(updatedBranches);

    // Initialize 0 stock levels for all existing catalog items
    const newStocksEntries: RawBranchStock[] = catalog.map(item => ({
      branchId: newBranchId,
      sku: item.sku,
      quantity: 0,
      minThreshold: 5,
      lastUpdated: new Date().toISOString()
    }));

    const updatedStocks = [...stocks, ...newStocksEntries];
    updateStocksState(updatedStocks);
  };

  // 2. ADJUST STOCK VALUES
  const handleAdjustStock = (branchId: string, sku: string, newQty: number) => {
    const updatedStocks = stocks.map(stock => {
      if (stock.branchId === branchId && stock.sku === sku) {
        return {
          ...stock,
          quantity: newQty,
          lastUpdated: new Date().toISOString()
        };
      }
      return stock;
    });
    updateStocksState(updatedStocks);
  };

  // 3. LOG NEW REPAIR TICKET
  const handleAddRepair = (repairData: any) => {
    const ticketId = Math.random().toString(36).substring(2, 9);
    const token = `p_token_${Math.random().toString(36).substring(2, 10)}_gg`;
    const tNum = `REP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const newRepair: RepairRequest = {
      id: ticketId,
      ticketNumber: tNum,
      customerName: repairData.customerName,
      customerPhone: repairData.customerPhone,
      customerEmail: repairData.customerEmail,
      itemCategory: repairData.itemCategory,
      itemDescription: repairData.itemDescription,
      receivedBranchId: repairData.receivedBranchId,
      receivedBranchName: repairData.receivedBranchName,
      currentStage: 'received',
      stagesHistory: [
        { 
          stage: 'received', 
          timestamp: new Date().toISOString(), 
          notes: 'Repair request logged at branch registry.', 
          updatedBy: activeRole === 'master_admin' ? 'Master Admin' : 'Branch Manager' 
        }
      ],
      technicianAssignment: null,
      financials: repairData.financials,
      privatePortalToken: token,
      communicationLogs: [
        {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          direction: 'outbound_sms',
          author: 'system',
          message: `Dear ${repairData.customerName}, your restoration request is accepted. Track live progress here: ${window.location.origin}/portal/repair/${token}`
        }
      ],
      createdAt: new Date().toISOString()
    };

    updateRepairsState([newRepair, ...repairs]);

    // Also update/insert customer profile in CRM
    const existingCust = customers.find(c => c.phone === repairData.customerPhone);
    if (!existingCust) {
      const newCust: Customer = {
        id: `cust-${Math.floor(100 + Math.random() * 900)}`,
        name: repairData.customerName,
        phone: repairData.customerPhone,
        email: repairData.customerEmail || '',
        city: 'Chhattisgarh',
        loyaltyTier: 'Classic',
        totalSpent: 0,
        ordersCount: 0,
        registeredBranchId: repairData.receivedBranchId,
        notes: `Registered via Repair Ticket ${tNum}`
      };
      updateCustomersState([newCust, ...customers]);
    }
  };

  // 4. ASSIGN THIRD-PARTY SPECIALIST (ServiceBroker execution)
  const handleAssignTech = (repairId: string, technicianId: string, payout: number) => {
    const tech = technicians.find(t => t.id === technicianId);
    if (!tech) return;

    const updatedRepairs = repairs.map(repair => {
      if (repair.id === repairId) {
        // Run ServiceBroker assign logic
        return ServiceBroker.assignTechnician(repair, tech, payout);
      }
      return repair;
    });

    updateRepairsState(updatedRepairs);
  };

  // 5. UPDATE STAGE PROGRESS
  const handleUpdateStage = (repairId: string, stage: RepairRequest['currentStage'], notes: string) => {
    const updatedRepairs = repairs.map(repair => {
      if (repair.id === repairId) {
        const updated = { ...repair };
        updated.currentStage = stage;
        
        updated.stagesHistory.push({
          stage,
          timestamp: new Date().toISOString(),
          notes,
          updatedBy: activeRole === 'master_admin' ? 'Master Admin' : 'Branch Manager'
        });

        updated.communicationLogs.push({
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          direction: 'outbound_sms',
          author: 'system',
          message: `Portal notification: Repair ticket ${repair.ticketNumber} moved to stage '${stage.toUpperCase()}'. Notes: ${notes}`
        });

        return updated;
      }
      return repair;
    });

    updateRepairsState(updatedRepairs);
  };

  // 6. CHAT DESK MESSAGE INJECTION
  const handleAddChat = (repairId: string, message: string, author: string, isCustomer: boolean) => {
    const updatedRepairs = repairs.map(repair => {
      if (repair.id === repairId) {
        const updated = { ...repair };
        
        updated.communicationLogs.push({
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toISOString(),
          direction: isCustomer ? 'inbound_portal_chat' : 'outbound_portal_chat',
          author,
          message
        });

        // Simulating websocket response trigger from backend/artisan if customer asks a question
        if (isCustomer) {
          setTimeout(() => {
            const systemReply: RepairRequest = { ...updated };
            
            // Generate simulated response
            const alias = repair.technicianAssignment?.anonymizedAlias || 'Artisan Specialist';
            systemReply.communicationLogs.push({
              id: Math.random().toString(36).substring(7),
              timestamp: new Date().toISOString(),
              direction: 'outbound_portal_chat',
              author: alias,
              message: `[Auto-Broker Reply] Thank you for your inquiry. Our workshop team has noted: "${message.substring(0, 30)}..." and will apply adjustments.`
            });

            // Need to retrieve latest state inside timeout
            setRepairs(currentRepairs => {
              const fresh = currentRepairs.map(cr => cr.id === repairId ? systemReply : cr);
              saveStoredData(STORAGE_KEYS.REPAIRS, fresh);
              return fresh;
            });

          }, 1500);
        }

        return updated;
      }
      return repair;
    });

    updateRepairsState(updatedRepairs);
  };

  // 7. LOG SALES PURCHASE
  const handleAddOrder = (orderData: any) => {
    updateOrdersState([orderData, ...orders]);

    // Update customer analytics if they exist, or register them
    const existingCust = customers.find(c => c.name.toLowerCase() === orderData.customerName.toLowerCase());
    if (existingCust) {
      const updatedCustomers = customers.map(c => {
        if (c.id === existingCust.id) {
          const totalSpent = c.totalSpent + orderData.totalAmount;
          let loyaltyTier: Customer['loyaltyTier'] = 'Classic';
          if (totalSpent >= 100000) loyaltyTier = 'Platinum';
          else if (totalSpent >= 50000) loyaltyTier = 'Gold';
          else if (totalSpent >= 20000) loyaltyTier = 'Silver';

          return {
            ...c,
            totalSpent,
            ordersCount: c.ordersCount + 1,
            loyaltyTier
          };
        }
        return c;
      });
      updateCustomersState(updatedCustomers);
    } else {
      const newCust: Customer = {
        id: `cust-${Math.floor(100 + Math.random() * 900)}`,
        name: orderData.customerName,
        phone: '+91 99999 99999',
        email: '',
        city: 'Chhattisgarh',
        loyaltyTier: orderData.totalAmount >= 100000 ? 'Platinum' : orderData.totalAmount >= 50000 ? 'Gold' : orderData.totalAmount >= 20000 ? 'Silver' : 'Classic',
        totalSpent: orderData.totalAmount,
        ordersCount: 1,
        registeredBranchId: `br-${orderData.branchCode.toLowerCase()}`,
        notes: 'Registered automatically during sales checkout.'
      };
      updateCustomersState([newCust, ...customers]);
    }
  };

  // 8. ADD NEW CUSTOMER CRM PROFILE DIRECTLY
  const handleAddCustomer = (customerData: Customer) => {
    updateCustomersState([customerData, ...customers]);
  };

  // Callback to sync inventory data back to state after global sync run
  const handleSyncComplete = (syncedData: any[]) => {
    const updatedStocks = stocks.map(stock => ({
      ...stock,
      lastUpdated: new Date().toISOString()
    }));
    updateStocksState(updatedStocks);
  };

  return (
    <Router>
      <Routes>
        {/* Customer Facing Portal Route - Fully Un-Layouted & Sandboxed */}
        <Route 
          path="/portal/repair/:token" 
          element={
            <CustomerPortal 
              repairs={repairs} 
              onAddChat={handleAddChat} 
            />
          } 
        />

        {/* Core Admin Panel Routes Wrapped in Navigation Sidebar & Topbar Context */}
        <Route 
          path="/*" 
          element={
            <Layout 
              branches={branches} 
              activeRole={activeRole} 
              onRoleChange={setActiveRole}
              isDark={isDark}
              onThemeToggle={handleThemeToggle}
            >
              <Routes>
                <Route 
                  path="/" 
                  element={
                    <Dashboard 
                      branches={branches} 
                      catalog={catalog} 
                      stocks={stocks} 
                      orders={orders} 
                      repairs={repairs}
                      activeRole={activeRole}
                      onSyncComplete={handleSyncComplete}
                    />
                  } 
                />
                <Route 
                  path="/analytics" 
                  element={
                    <Analytics 
                      branches={branches} 
                      catalog={catalog} 
                      stocks={stocks} 
                      orders={orders} 
                      repairs={repairs}
                      activeRole={activeRole}
                    />
                  } 
                />
                <Route 
                  path="/inventory" 
                  element={
                    <Inventory 
                      branches={branches} 
                      catalog={catalog} 
                      stocks={stocks} 
                      activeRole={activeRole}
                      onAddBranch={handleAddBranch}
                      onAdjustStock={handleAdjustStock}
                    />
                  } 
                />
                <Route 
                  path="/orders" 
                  element={
                    <Orders 
                      branches={branches} 
                      orders={orders} 
                      activeRole={activeRole}
                      onAddOrder={handleAddOrder}
                    />
                  } 
                />
                <Route 
                  path="/repairs" 
                  element={
                    <Repairs 
                      branches={branches} 
                      repairs={repairs} 
                      technicians={technicians} 
                      activeRole={activeRole}
                      onAddRepair={handleAddRepair}
                      onAssignTech={handleAssignTech}
                      onUpdateStage={handleUpdateStage}
                      onAddChat={handleAddChat}
                    />
                  } 
                />
                <Route 
                  path="/customers" 
                  element={
                    <Customers 
                      branches={branches} 
                      customers={customers} 
                      activeRole={activeRole}
                      onAddCustomer={handleAddCustomer}
                    />
                  } 
                />
                <Route 
                  path="/technicians" 
                  element={
                    <Technicians 
                      technicians={technicians} 
                      repairs={repairs} 
                      activeRole={activeRole}
                    />
                  } 
                />
                <Route 
                  path="/finances" 
                  element={
                    <Finances 
                      branches={branches} 
                      orders={orders} 
                      activeRole={activeRole}
                    />
                  } 
                />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </Layout>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
