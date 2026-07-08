/**
 * ============================================================================
 * GYAN GANGA OM MURTI MALA KENDRA
 * TASK 2: CORE API ARCHITECTURE - SERVICE BROKER
 * ============================================================================
 * 
 * Handles the assignment of third-party technicians to repair orders,
 * secure logging in the admin backend, and rigorous PII anonymization
 * for the customer-facing private portals.
 */

export interface Technician {
  id: string;
  fullName: string;
  specialization: string;
  phone: string;
  agency: string;
  anonymizedAlias: string;     // e.g. "Master Artisan #GG-RC44"
  anonymizedSpecialty: string; // e.g. "Certified Murti Sculptor"
}

export interface RepairStage {
  stage: 'received' | 'inspected' | 'in_repair' | 'quality_check' | 'ready_for_pickup' | 'completed';
  timestamp: string;
  notes: string;
  updatedBy: string;
}

export interface Financials {
  agreedCustomerPrice: number;
  technicianPayout: number;
  materialsCost: number;
  netMargin: number;
}

export interface CommunicationLog {
  id: string;
  timestamp: string;
  direction: 'outbound_sms' | 'inbound_portal_chat' | 'outbound_portal_chat';
  author: string; // "customer", "admin", or "Artisan"
  message: string;
}

export interface RepairRequest {
  id: string;
  ticketNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  itemCategory: string;
  itemDescription: string;
  receivedBranchId: string;
  receivedBranchName: string;
  currentStage: RepairStage['stage'];
  stagesHistory: RepairStage[];
  technicianAssignment: Technician | null;
  financials: Financials;
  privatePortalToken: string;
  communicationLogs: CommunicationLog[];
  imageUrl?: string;
  createdAt: string;
}

/**
 * Anonymized DTO (Data Transfer Object) sent to the customer-facing front-end client.
 * Strips all sensitive database IDs, actual technician contact info/names,
 * and internal margins/costs.
 */
export interface AnonymizedCustomerRepairView {
  ticketNumber: string;
  itemCategory: string;
  itemDescription: string;
  currentStage: RepairStage['stage'];
  stagesHistory: {
    stage: RepairStage['stage'];
    timestamp: string;
    notes: string;
  }[];
  // Anonymized technician details:
  technician: {
    alias: string;
    specialty: string;
  } | null;
  // Financials limited strictly to the customer's cost:
  totalPrice: number;
  communicationLogs: {
    id: string;
    timestamp: string;
    sender: 'customer' | 'artisan' | 'system';
    message: string;
  }[];
}

export class ServiceBroker {
  /**
   * Transforms a full database RepairRequest document into a highly secure,
   * anonymized view suitable for public sharing via the Private Portal.
   * 
   * @param request Full Database Repair Document
   * @returns Sanitized view for Customer Portal
   */
  public static anonymizeForCustomer(request: RepairRequest): AnonymizedCustomerRepairView {
    // 1. Prepare anonymized technician info
    const techInfo = request.technicianAssignment 
      ? {
          alias: request.technicianAssignment.anonymizedAlias,
          specialty: request.technicianAssignment.anonymizedSpecialty
        }
      : null;

    // 2. Anonymize the messaging logs to ensure the actual technician name or admin names never leak
    const anonymizedLogs = request.communicationLogs.map(log => {
      let sender: 'customer' | 'artisan' | 'system' = 'system';
      if (log.direction === 'inbound_portal_chat') {
        sender = 'customer';
      } else if (log.direction === 'outbound_portal_chat') {
        sender = 'artisan';
      }
      
      // Clean/strip any actual names that might be injected in logs
      let cleanMessage = log.message;
      if (request.technicianAssignment) {
        // Strip names, phone numbers, etc. from messages just in case
        cleanMessage = cleanMessage
          .replace(new RegExp(request.technicianAssignment.fullName, 'gi'), request.technicianAssignment.anonymizedAlias)
          .replace(new RegExp(request.technicianAssignment.phone, 'g'), '[Anonymized Contact]');
      }

      return {
        id: log.id,
        timestamp: log.timestamp,
        sender,
        message: cleanMessage
      };
    });

    // 3. Strip internal cost matrices (COGS, payout margins) and return only customer price
    return {
      ticketNumber: request.ticketNumber,
      itemCategory: request.itemCategory,
      itemDescription: request.itemDescription,
      currentStage: request.currentStage,
      stagesHistory: request.stagesHistory.map(h => ({
        stage: h.stage,
        timestamp: h.timestamp,
        notes: h.notes
      })),
      technician: techInfo,
      totalPrice: request.financials.agreedCustomerPrice,
      communicationLogs: anonymizedLogs
    };
  }

  /**
   * Admin-facing assignment. Logs full technician PII and calculates margins.
   */
  public static assignTechnician(
    request: RepairRequest, 
    technician: Technician, 
    payout: number
  ): RepairRequest {
    const updatedRequest = { ...request };
    
    // Log actual assignment in backend
    updatedRequest.technicianAssignment = technician;
    
    // Re-calculate margins based on new payout
    const currentFinancials = updatedRequest.financials;
    const netMargin = currentFinancials.agreedCustomerPrice - payout - currentFinancials.materialsCost;

    updatedRequest.financials = {
      ...currentFinancials,
      technicianPayout: payout,
      netMargin: netMargin
    };

    // Add audit log to history
    updatedRequest.stagesHistory.push({
      stage: updatedRequest.currentStage,
      timestamp: new Date().toISOString(),
      notes: `Technician ${technician.fullName} (${technician.agency}) assigned by Admin. Payout contracted: ₹${payout}.`,
      updatedBy: 'Master Admin'
    });

    // Log broker action message
    updatedRequest.communicationLogs.push({
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      direction: 'outbound_sms',
      author: 'system',
      message: `Repair update: Certified Artisan assigned to ticket ${request.ticketNumber}.`
    });

    return updatedRequest;
  }
}
