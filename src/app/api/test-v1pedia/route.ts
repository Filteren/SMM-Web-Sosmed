import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.V1PEDIA_API_URL || "https://v1pedia.com/api";
const API_ID = process.env.V1PEDIA_API_ID || "";
const API_KEY = process.env.V1PEDIA_API_KEY || "";
const SECRET_KEY = process.env.V1PEDIA_SECRET_KEY || "";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const serviceId = searchParams.get("service") || "3830";
  const link = searchParams.get("link") || "https://www.tiktok.com/@testuser";
  const quantity = searchParams.get("quantity") || "10";

  try {
    const results: Record<string, unknown> = {
      credentials: {
        api_id: API_ID,
        api_key: API_KEY.slice(0, 10) + "...",
        secret_key: SECRET_KEY,
        url: API_URL,
      },
      test_params: { serviceId, link, quantity },
    };

    // Test 1: Balance (to verify credentials work)
    const balanceParams = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
    });

    const balanceRes = await fetch(`${API_URL}/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: balanceParams.toString(),
    });
    results.balance = await balanceRes.json();

    // Test 2: Order with form-urlencoded (current method)
    const orderParams1 = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
      service: serviceId,
      link: link,
      quantity: quantity,
    });

    console.log("Test 2 - Form URL Encoded body:", orderParams1.toString());

    const orderRes1 = await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: orderParams1.toString(),
    });
    const orderText1 = await orderRes1.text();
    try {
      results.order_form_urlencoded = JSON.parse(orderText1);
    } catch {
      results.order_form_urlencoded = { raw: orderText1 };
    }

    // Test 3: Order with JSON body
    const orderBody = {
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
      service: serviceId,
      link: link,
      quantity: quantity,
    };

    console.log("Test 3 - JSON body:", JSON.stringify(orderBody));

    const orderRes2 = await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderBody),
    });
    const orderText2 = await orderRes2.text();
    try {
      results.order_json = JSON.parse(orderText2);
    } catch {
      results.order_json = { raw: orderText2 };
    }

    // Test 4: Try with different parameter names (data, action)
    const orderParams3 = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
      action: "add",
      service: serviceId,
      link: link,
      quantity: quantity,
    });

    console.log("Test 4 - With action=add:", orderParams3.toString());

    const orderRes3 = await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: orderParams3.toString(),
    });
    const orderText3 = await orderRes3.text();
    try {
      results.order_with_action = JSON.parse(orderText3);
    } catch {
      results.order_with_action = { raw: orderText3 };
    }

    // Test 5: Try with target instead of link
    const orderParams4 = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
      service: serviceId,
      target: link,
      quantity: quantity,
    });

    console.log("Test 5 - With target instead of link:", orderParams4.toString());

    const orderRes4 = await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: orderParams4.toString(),
    });
    const orderText4 = await orderRes4.text();
    try {
      results.order_with_target = JSON.parse(orderText4);
    } catch {
      results.order_with_target = { raw: orderText4 };
    }

    // Test 6: Try with data wrapper
    const orderParams5 = new URLSearchParams({
      api_id: API_ID,
      api_key: API_KEY,
      secret_key: SECRET_KEY,
    });
    orderParams5.append("data[service]", serviceId);
    orderParams5.append("data[link]", link);
    orderParams5.append("data[quantity]", quantity);

    console.log("Test 6 - With data[] wrapper:", orderParams5.toString());

    const orderRes5 = await fetch(`${API_URL}/order`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: orderParams5.toString(),
    });
    const orderText5 = await orderRes5.text();
    try {
      results.order_with_data_wrapper = JSON.parse(orderText5);
    } catch {
      results.order_with_data_wrapper = { raw: orderText5 };
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Test error:", error);
    return NextResponse.json({
      error: error instanceof Error ? error.message : "Unknown error",
    }, { status: 500 });
  }
}
