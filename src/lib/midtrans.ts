import Midtrans from "midtrans-client";

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === "true";

export const snap = new Midtrans.Snap({
  isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY || "",
  clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
});

export const coreApi = new Midtrans.CoreApi({
  isProduction,
  serverKey: process.env.MIDTRANS_SERVER_KEY || "",
  clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
});

export interface CreateTransactionParams {
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  itemName: string;
  itemQuantity: number;
}

export async function createSnapTransaction(params: CreateTransactionParams) {
  const { orderId, amount, customerName, customerEmail, customerPhone, itemName, itemQuantity } =
    params;

  const parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: amount,
    },
    customer_details: {
      first_name: customerName,
      email: customerEmail,
      phone: customerPhone,
    },
    item_details: [
      {
        id: orderId,
        price: amount,
        quantity: itemQuantity,
        name: itemName.substring(0, 50),
      },
    ],
    enabled_payments: [
      "gopay",
      "shopeepay",
      "dana",
      "ovo",
      "bca_va",
      "bni_va",
      "bri_va",
      "permata_va",
      "other_qris",
    ],
    callbacks: {
      finish: `${process.env.NEXT_PUBLIC_APP_URL}/invoice/${orderId}`,
    },
    expiry: {
      start_time: new Date().toISOString().replace("T", " ").substring(0, 19) + " +0700",
      unit: "hours",
      duration: 24,
    },
  };

  return snap.createTransaction(parameter);
}

export async function getTransactionStatus(orderId: string) {
  return coreApi.transaction.status(orderId);
}

export function verifySignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  signatureKey: string
): boolean {
  const crypto = require("crypto");
  const hash = crypto
    .createHash("sha512")
    .update(orderId + statusCode + grossAmount + serverKey)
    .digest("hex");
  return hash === signatureKey;
}

export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): "PENDING" | "SUCCESS" | "FAILED" | "EXPIRED" {
  if (transactionStatus === "capture") {
    if (fraudStatus === "accept") {
      return "SUCCESS";
    }
    return "PENDING";
  }

  if (transactionStatus === "settlement") {
    return "SUCCESS";
  }

  if (transactionStatus === "pending") {
    return "PENDING";
  }

  if (
    transactionStatus === "deny" ||
    transactionStatus === "cancel" ||
    transactionStatus === "failure"
  ) {
    return "FAILED";
  }

  if (transactionStatus === "expire") {
    return "EXPIRED";
  }

  return "PENDING";
}
