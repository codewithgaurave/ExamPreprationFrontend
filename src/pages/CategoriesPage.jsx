import { useEffect, useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/categories');
      setCategories(data.categories || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const createCategory = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await apiFetch('/categories', {
        method: 'POST',
        body: JSON.stringify({ name, description })
      });
      setName('');
      setDescription('');
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    setError('');
    try {
      await apiFetch(`/categories/${category.id}`, { method: 'DELETE' });
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={createCategory} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-indigo-600" /> Create Exam Category
          </h3>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. SSC GD, State PSC"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
          />
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Short description..."
            rows={3}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
          />
          {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
          <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold">
            Create Category
          </button>
        </form>

        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-800">Exam Categories</h3>
          </div>
          {loading ? (
            <p className="px-5 py-6 text-sm text-slate-500">Loading...</p>
          ) : categories.length === 0 ? (
            <p className="px-5 py-6 text-sm text-slate-400 text-center">No categories created yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {categories.map((category) => (
                <div key={category.id} className="px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{category.name}</p>
                    {category.description && <p className="text-xs text-slate-500 mt-1">{category.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(category)}
                    title={`Delete ${category.name}`}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
