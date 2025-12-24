declare module "midtrans-client" {
  interface SnapConfig {
    isProduction: boolean;
    serverKey: string;
    clientKey: string;
  }

  interface CoreApiConfig {
    isProduction: boolean;
    serverKey: string;
    clientKey: string;
  }

  interface TransactionDetails {
    order_id: string;
    gross_amount: number;
  }

  interface CustomerDetails {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  }

  interface ItemDetails {
    id: string;
    price: number;
    quantity: number;
    name: string;
  }

  interface CreateTransactionParameter {
    transaction_details: TransactionDetails;
    customer_details?: CustomerDetails;
    item_details?: ItemDetails[];
    enabled_payments?: string[];
    callbacks?: {
      finish?: string;
    };
    expiry?: {
      start_time?: string;
      unit?: string;
      duration?: number;
    };
  }

  interface TransactionResponse {
    token: string;
    redirect_url: string;
  }

  interface TransactionStatusResponse {
    transaction_status: string;
    fraud_status?: string;
    status_code: string;
    gross_amount: string;
    order_id: string;
  }

  class Snap {
    constructor(config: SnapConfig);
    createTransaction(parameter: CreateTransactionParameter): Promise<TransactionResponse>;
  }

  class CoreApi {
    constructor(config: CoreApiConfig);
    transaction: {
      status(orderId: string): Promise<TransactionStatusResponse>;
    };
  }

  export { Snap, CoreApi };
  export default { Snap, CoreApi };
}
