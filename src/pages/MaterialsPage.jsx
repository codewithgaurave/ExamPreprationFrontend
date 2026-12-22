import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { BookOpen, FileText, Plus, Trash2, ExternalLink } from 'lucide-react';

const TYPES = [
  { id: 'book', label: 'Books' },
  { id: 'class_notes', label: 'PDF Class Notes' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'pyq', label: 'Previous Year (PYQ)' },
];

export default function MaterialsPage({ initialType = '' }) {
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterType, setFilterType] = useState(initialType);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'book',
    subject: 'General',
    category_id: '',
    file_url: '',
    description: '',
    is_free: true,
    price: 0,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [mData, cData] = await Promise.all([
        apiFetch(`/materials${filterType ? `?type=${filterType}` : ''}`),
        apiFetch('/categories'),
      ]);
      setMaterials(mData.materials || []);
      setCategories(cData.categories || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filterType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await apiFetch('/materials', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    setForm({ title: '', type: 'book', subject: 'General', category_id: '', file_url: '', description: '', is_free: true, price: 0 });
    setShowForm(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this material?')) return;
    await apiFetch(`/materials/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          <button
            onClick={() => setFilterType('')}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              filterType === ''
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All
          </button>
          {TYPES.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilterType(t.id)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                filterType === t.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Material
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-semibold text-slate-800">Add New Study Material</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              required
              placeholder="Title (e.g., SSC CGL Maths Notes)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            >
              {TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
            <input
              placeholder="Subject (e.g., Maths, Reasoning)"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <select
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              required
              placeholder="PDF / File URL"
              value={form.file_url}
              onChange={(e) => setForm({ ...form, file_url: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition md:col-span-2"
            />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_free}
                onChange={(e) => setForm({ ...form, is_free: e.target.checked })}
                className="rounded text-indigo-600 focus:ring-indigo-500"
              />
              Free Material
            </label>
            {!form.is_free && (
              <input
                type="number"
                placeholder="Price (₹)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-32 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
              />
            )}
            <button type="submit" className="ml-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer">
              Save Material
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12 text-slate-500 text-sm">Loading materials...</div>
        ) : materials.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 text-sm bg-white rounded-2xl border border-slate-200 shadow-xs">
            No study materials found.
          </div>
        ) : (
          materials.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-sm transition flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium">
                    {m.type === 'book' ? <BookOpen className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                    {TYPES.find((t) => t.id === m.type)?.label || m.type}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${m.is_free ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                    {m.is_free ? 'Free' : `₹${m.price}`}
                  </span>
                </div>
                <h4 className="font-semibold text-slate-900 mt-3">{m.title}</h4>
                <p className="text-xs text-slate-500 mt-1">Subject: {m.subject || 'General'}</p>
              </div>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                <a
                  href={m.file_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                >
                  Open File <ExternalLink className="w-3 h-3" />
                </a>
                <button onClick={() => handleDelete(m.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
