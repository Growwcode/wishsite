import { useEffect, useState } from "react";
import { adminRequest } from "../lib/api";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest("/orders")
      .then((res) => setOrders(res.orders || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleStatus = async (order) => {
    const nextStatus = order.paymentStatus === "paid" ? "refunded" : "paid";
    try {
      const res = await adminRequest(`/orders/${order._id}`, {
        method: "PATCH",
        body: JSON.stringify({ paymentStatus: nextStatus }),
      });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? res.order : o)));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-[#E14B65]">
          Payments
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-[#1C1917]">Orders</h1>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#EFE8DE]" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E7DFD5] bg-white p-10 text-center text-sm text-[#6B625B]">
          No published orders recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E7DFD5] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE8DE] bg-[#FBF8F3] font-mono text-[11px] uppercase text-[#6B625B]">
              <tr>
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Template &amp; Recipient</th>
                <th className="px-5 py-3.5">Buyer Email</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE2]">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-[#FCF9F4]">
                  <td className="px-5 py-4 font-mono">
                    <div>{order.paymentRef}</div>
                    <span className="text-[10px] uppercase text-[#6B625B]">
                      {order.paymentProvider || "demo"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#1C1917]">{order.templateTitle}</div>
                    <div className="text-[#6B625B]">For {order.recipientName}</div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#6B625B]">{order.buyerEmail}</td>
                  <td className="px-5 py-4 font-mono font-semibold">₹{order.amount}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                        order.paymentStatus === "paid"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleStatus(order)}
                      className="rounded-full border border-[#DFD5C9] px-3 py-1 text-[11px] font-medium hover:bg-[#F5EFE6]"
                    >
                      {order.paymentStatus === "paid" ? "Mark refunded" : "Mark paid"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
