import { Eye, Gift, Heart, IndianRupee, Layers, Receipt } from "lucide-react";
import { useEffect, useState } from "react";
import { adminRequest } from "../lib/api";

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminRequest("/admin/stats")
      .then((res) => setData(res))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="h-64 animate-pulse rounded-3xl bg-[#E2ECEA]" />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const s = data?.stats || {};
  const cards = [
    { label: "Total Revenue", value: `₹${s.totalRevenue || 0}`, icon: IndianRupee },
    { label: "Published Gifts", value: s.publishedGiftsCount || 0, icon: Gift },
    { label: "Active Templates", value: `${s.activeTemplatesCount || 0}/${s.templatesCount || 0}`, icon: Layers },
    { label: "Total Orders", value: s.ordersCount || 0, icon: Receipt },
    { label: "Total Gift Views", value: s.totalViews || 0, icon: Eye },
    { label: "Recipient Reactions", value: s.totalReactions || 0, icon: Heart },
  ];

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
          Dashboard
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-[#064E4B]">Overview</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-[#D5E3E0] bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#4E6765]">{label}</span>
              <Icon className="h-4 w-4 text-[#D98A16]" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-[#064E4B]">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D5E3E0] bg-white p-6">
          <h2 className="text-base font-semibold text-[#064E4B]">Recent Orders</h2>
          {data?.recentOrders?.length === 0 ? (
            <p className="mt-4 text-xs text-[#4E6765]">No orders yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E2ECEA]">
              {data?.recentOrders?.map((order) => (
                <div key={order._id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#064E4B]">
                      {order.templateTitle} · for {order.recipientName}
                    </p>
                    <p className="font-mono text-[11px] text-[#4E6765]">{order.paymentRef}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold">₹{order.amount}</p>
                    <span className="text-[11px] text-emerald-700">{order.paymentStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#D5E3E0] bg-white p-6">
          <h2 className="text-base font-semibold text-[#064E4B]">Recent Gift Pages</h2>
          {data?.recentGifts?.length === 0 ? (
            <p className="mt-4 text-xs text-[#4E6765]">No gift pages created yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#E2ECEA]">
              {data?.recentGifts?.map((gift) => (
                <div key={gift._id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#064E4B]">
                      For {gift.recipientName} (from {gift.senderName})
                    </p>
                    <p className="font-mono text-[11px] text-[#4E6765]">/for/{gift.slug}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                      gift.status === "published"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {gift.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
