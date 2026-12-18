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
        <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
          Payments
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-[#064E4B]">Orders</h1>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#E2ECEA]" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#D5E3E0] bg-white p-10 text-center text-sm text-[#4E6765]">
          No published orders recorded yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D5E3E0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2ECEA] bg-[#F7FAF9] font-mono text-[11px] uppercase text-[#4E6765]">
              <tr>
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Template &amp; Recipient</th>
                <th className="px-5 py-3.5">Buyer Email</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2ECEA]">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-[#F4F8F7]">
                  <td className="px-5 py-4 font-mono">
                    <div>{order.paymentRef}</div>
                    <span className="text-[10px] uppercase text-[#4E6765]">
                      {order.paymentProvider || "demo"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#064E4B]">{order.templateTitle}</div>
                    <div className="text-[#4E6765]">For {order.recipientName}</div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[#4E6765]">{order.buyerEmail}</td>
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
                      className="rounded-full border border-[#C6DBD6] px-3 py-1 text-[11px] font-medium hover:bg-[#EAF4F1]"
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
