import { useEffect, useState } from 'react';
import { Check, ListPlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import { apiFetch } from '../api';

const GROUPS = [
  { id: 'material_type', label: 'Study Material Types' },
  { id: 'test_type', label: 'Test Types' },
];

export default function DropdownOptionsPage() {
  const [options, setOptions] = useState({});
  const [group, setGroup] = useState(GROUPS[0].id);
  const [label, setLabel] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editLabel, setEditLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOptions = async () => {
    setLoading(true);
    try {
      const data = await apiFetch('/admin/dropdown-options');
      setOptions(data.options || {});
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  const addOption = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await apiFetch('/admin/dropdown-options', {
        method: 'POST',
        body: JSON.stringify({ group, label }),
      });
      setLabel('');
      await loadOptions();
    } catch (err) {
      setError(err.message);
    }
  };

  const removeOption = async (option) => {
    if (!window.confirm(`Remove "${option.label}" from dropdowns?`)) return;
    setError('');
    try {
      await apiFetch(`/admin/dropdown-options/${option.id}`, { method: 'DELETE' });
      await loadOptions();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveOptionLabel = async (option) => {
    setError('');
    try {
      await apiFetch(`/admin/dropdown-options/${option.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ label: editLabel }),
      });
      setEditingId(null);
      setEditLabel('');
      await loadOptions();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <ListPlus className="w-4 h-4 text-indigo-600" /> Add Dropdown Option
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Options are saved to the database and appear in related forms and filters. Default options can be renamed but not removed.
          </p>
        </div>
        <form onSubmit={addOption} className="flex flex-col sm:flex-row gap-3">
          <select
            value={group}
            onChange={(event) => setGroup(event.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
          >
            {GROUPS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <input
            required
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Option name"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95"
          >
            <Plus className="w-4 h-4" /> Add Option
          </button>
        </form>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      </section>

      {loading ? (
        <p className="text-sm text-slate-500">Loading dropdown options...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {GROUPS.map((item) => (
            <section key={item.id} className="bg-white rounded-2xl border border-slate-200 shadow-xs">
              <h3 className="px-5 py-4 border-b border-slate-100 text-sm font-semibold text-slate-800">{item.label}</h3>
              <div className="divide-y divide-slate-100">
                {(options[item.id] || []).length === 0 ? (
                  <p className="px-5 py-6 text-sm text-center text-slate-400">No options available.</p>
                ) : (
                  options[item.id].map((option) => (
                    <div key={option.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                      {editingId === option.id ? (
                        <form
                          className="flex flex-1 items-center gap-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            saveOptionLabel(option);
                          }}
                        >
                          <input
                            autoFocus
                            required
                            value={editLabel}
                            onChange={(event) => setEditLabel(event.target.value)}
                            aria-label="Option label"
                            className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
                          />
                          <button type="submit" title="Save label" className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50">
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title="Cancel editing"
                            onClick={() => {
                              setEditingId(null);
                              setEditLabel('');
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{option.label}</p>
                            <p className="text-xs text-slate-400">{option.value}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title={`Edit ${option.label}`}
                              onClick={() => {
                                setEditingId(option.id);
                                setEditLabel(option.label);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </button>
                            {option.is_default ? (
                              <span className="px-2 py-1.5 text-[11px] text-slate-400">Required</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => removeOption(option)}
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
