/**
 * ============================================================================
 * GYAN GANGA OM MURTI MALA KENDRA
 * TASK 3: GLOBAL INVENTORY SYNC MODULE
 * ============================================================================
 * 
 * Aggregates live inventory levels from all active registered branches
 * (Bhilai, Durg, Raipur, Online, etc.) dynamically into the Central CRM Dashboard.
 * 
 * DESIGN HIGHLIGHT: This code retrieves branches dynamically from the DB record list
 * rather than hardcoding branch IDs, allowing seamless expansion when new locations
 * are established.
 */

export interface Branch {
  id: string;
  name: string;
  code: string;
  isActive: boolean;
}

export interface RawBranchStock {
  branchId: string;
  sku: string;
  quantity: number;
  minThreshold: number;
  lastUpdated: string;
}

export interface AggregatedInventoryReport {
  sku: string;
  itemName: string;
  category: string;
  basePrice: number;
  cogs: number;
  totalStock: number;
  branchBreakdown: {
    [branchCode: string]: {
      qty: number;
      minThreshold: number;
      isLowStock: boolean;
    };
  };
  hasLowStockAlert: boolean;
  lastSyncedAt: string;
}

export interface SyncLog {
  timestamp: string;
  level: 'info' | 'warn' | 'success';
  message: string;
}

export interface GlobalSyncResult {
  success: boolean;
  syncedAt: string;
  processedBranchesCount: number;
  processedSkusCount: number;
  totalAlertsCount: number;
  aggregatedData: AggregatedInventoryReport[];
  logs: SyncLog[];
}

// Master Item Catalog reference (simulating PostgreSQL catalog)
export interface CatalogItem {
  sku: string;
  name: string;
  category: string;
  basePrice: number;
  cogs: number;
}

export class InventorySyncService {
  /**
   * Performs global stock aggregation across all registered branches.
   * 
   * @param branches List of branches retrieved from PostgreSQL
   * @param catalog Master item catalog from PostgreSQL
   * @param fetchBranchStocksFn Dynamic API fetch function per branch (simulated)
   */
  public static async runGlobalSync(
    branches: Branch[],
    catalog: CatalogItem[],
    fetchBranchStocksFn: (branchId: string) => Promise<RawBranchStock[]>
  ): Promise<GlobalSyncResult> {
    const logs: SyncLog[] = [];
    const syncTime = new Date().toISOString();
    
    logs.push({
      timestamp: syncTime,
      level: 'info',
      message: `Starting Global Inventory Sync for ${branches.filter(b => b.isActive).length} active branches.`
    });

    const activeBranches = branches.filter(b => b.isActive);
    const aggregatedMap = new Map<string, AggregatedInventoryReport>();
    let totalAlerts = 0;

    // Initialize map with catalog items
    catalog.forEach(item => {
      aggregatedMap.set(item.sku, {
        sku: item.sku,
        itemName: item.name,
        category: item.category,
        basePrice: item.basePrice,
        cogs: item.cogs,
        totalStock: 0,
        branchBreakdown: {},
        hasLowStockAlert: false,
        lastSyncedAt: syncTime
      });
    });

    // 1. Loop through active branches dynamically (modular architecture)
    for (const branch of activeBranches) {
      try {
        logs.push({
          timestamp: new Date().toISOString(),
          level: 'info',
          message: `Fetching stock records from branch: ${branch.name} [${branch.code}]...`
        });

        // Simulate network latency / fetch
        const branchStocks = await fetchBranchStocksFn(branch.id);
        
        logs.push({
          timestamp: new Date().toISOString(),
          level: 'success',
          message: `Successfully retrieved ${branchStocks.length} inventory records from ${branch.name}.`
        });

        // 2. Aggregate quantities
        branchStocks.forEach(stock => {
          const report = aggregatedMap.get(stock.sku);
          if (report) {
            const isLowStock = stock.quantity < stock.minThreshold;
            if (isLowStock) {
              report.hasLowStockAlert = true;
              totalAlerts++;
              logs.push({
                timestamp: new Date().toISOString(),
                level: 'warn',
                message: `[LOW STOCK] ${branch.name} | SKU: ${stock.sku} (${report.itemName}) is at ${stock.quantity} (Threshold: ${stock.minThreshold})`
              });
            }

            report.totalStock += stock.quantity;
            report.branchBreakdown[branch.code] = {
              qty: stock.quantity,
              minThreshold: stock.minThreshold,
              isLowStock
            };
          } else {
            logs.push({
              timestamp: new Date().toISOString(),
              level: 'warn',
              message: `Unknown SKU ${stock.sku} detected at branch ${branch.name}. Discarding from aggregation.`
            });
          }
        });
      } catch (error: any) {
        logs.push({
          timestamp: new Date().toISOString(),
          level: 'warn',
          message: `Failed to sync branch ${branch.name}: ${error.message || error}`
        });
      }
    }

    const aggregatedData = Array.from(aggregatedMap.values());
    
    logs.push({
      timestamp: new Date().toISOString(),
      level: 'success',
      message: `Global Inventory Sync complete. Aggregated ${aggregatedData.length} SKUs across ${activeBranches.length} locations. Total warnings generated: ${totalAlerts}.`
    });

    return {
      success: true,
      syncedAt: syncTime,
      processedBranchesCount: activeBranches.length,
      processedSkusCount: aggregatedData.length,
      totalAlertsCount: totalAlerts,
      aggregatedData,
      logs
    };
  }
}
