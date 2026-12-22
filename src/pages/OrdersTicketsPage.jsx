import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { ShoppingBag, MessageSquare, Bell, CheckCircle2, Send } from 'lucide-react';

export default function OrdersTicketsPage({ initialTab = 'orders' }) {
  const [tab, setTab] = useState(initialTab);
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [replyText, setReplyText] = useState({});
  const [notifForm, setNotifForm] = useState({ title: '', message: '', target_type: 'all' });

  const load = async () => {
    const [o, t, n] = await Promise.all([
      apiFetch('/admin/orders'),
      apiFetch('/admin/tickets'),
      apiFetch('/admin/notifications'),
    ]);
    setOrders(o.orders || []);
    setTickets(t.tickets || []);
    setNotifications(n.notifications || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleReply = async (id) => {
    if (!replyText[id]) return;
    await apiFetch(`/admin/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ admin_reply: replyText[id], status: 'resolved' }),
    });
    setReplyText({ ...replyText, [id]: '' });
    load();
  };

  const handleSendNotif = async (e) => {
    e.preventDefault();
    await apiFetch('/admin/notifications', {
      method: 'POST',
      body: JSON.stringify(notifForm),
    });
    setNotifForm({ title: '', message: '', target_type: 'all' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {[
            { id: 'orders', label: `Purchases (${orders.length})`, icon: ShoppingBag },
            { id: 'tickets', label: `Support Chat (${tickets.length})`, icon: MessageSquare },
            { id: 'notifications', label: `Notifications (${notifications.length})`, icon: Bell },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  tab === t.id
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs text-slate-500 uppercase">
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-5 py-3 font-medium">Amount</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.length === 0 ? (
                  <tr><td colSpan={4} className="px-5 py-8 text-center text-slate-400 text-xs">No purchases yet.</td></tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5 font-medium text-slate-800">{o.user_name || o.user_email || 'Student'}</td>
                      <td className="px-5 py-3.5 text-slate-700">{o.item_title || o.item_type}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">₹{o.amount}</td>
                      <td className="px-5 py-3.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{o.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'tickets' && (
        <div className="space-y-4">
          {tickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-8 text-center text-slate-400 text-sm">No support tickets.</div>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-slate-900">{t.subject}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">From: {t.user_name || 'Student'}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${t.status === 'resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700 bg-slate-50 border border-slate-100 p-3.5 rounded-xl">{t.message}</p>
                {t.admin_reply ? (
                  <div className="flex items-start gap-2 text-sm text-emerald-800 bg-emerald-50 border border-emerald-100 p-3.5 rounded-xl">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    <span><strong>Reply:</strong> {t.admin_reply}</span>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      placeholder="Write a reply..."
                      value={replyText[t.id] || ''}
                      onChange={(e) => setReplyText({ ...replyText, [t.id]: e.target.value })}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
                    />
                    <button onClick={() => handleReply(t.id)} className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer">
                      Reply & Resolve
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSendNotif} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
            <h3 className="text-sm font-semibold text-slate-800">Send Notification</h3>
            <input
              required
              placeholder="Notification Title"
              value={notifForm.title}
              onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <textarea
              required
              rows={3}
              placeholder="Message..."
              value={notifForm.message}
              onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer">
              <Send className="w-4 h-4" /> Send to All Students
            </button>
          </form>
          <div className="lg:col-span-2 space-y-3">
            {notifications.length === 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm shadow-xs">
                No notifications sent yet.
              </div>
            )}
            {notifications.map((n) => (
              <div key={n.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                <h4 className="font-semibold text-slate-900 text-sm">{n.title}</h4>
                <p className="text-sm text-slate-600 mt-1">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
