import React, { useEffect, useState } from 'react';
import { Plus, Trash2, ExternalLink, FileText, X } from 'lucide-react';
import { apiFetch } from '../api';
import Modal from '../components/Modal';

export default function VacanciesPage() {
  const [subTab, setSubTab] = useState('vacancies');
  const [vacancies, setVacancies] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [materialTypes, setMaterialTypes] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [vForm, setVForm] = useState({
    title: '', organization: '', category_id: '', total_posts: '', qualification: '', last_date: '', apply_link: '', description: ''
  });
  const [vFile, setVFile] = useState(null);

  const [mForm, setMForm] = useState({
    title: '', category_id: '', subject: 'All Subjects', file_url: '', description: ''
  });
  const [mFile, setMFile] = useState(null);

  const loadData = async () => {
    const [vRes, mRes, cRes, optionsRes] = await Promise.all([
      apiFetch('/vacancies?include_inactive=1'),
      apiFetch('/materials'),
      apiFetch('/categories'),
      apiFetch('/admin/dropdown-options')
    ]);
    setVacancies(vRes.vacancies || []);
    setMaterials(mRes.materials || []);
    setCategories(cRes.categories || []);
    setMaterialTypes(optionsRes.options?.material_type || []);
  };

  useEffect(() => { loadData(); }, []);

  const documentTypes = materialTypes.filter((type) => !['book', 'class_notes'].includes(type.value));
  const activeDocumentType = documentTypes.find((type) => type.value === subTab);

  const saveVacancy = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(vForm).forEach(([k, v]) => { if (v) fd.append(k, v); });
    if (vFile) fd.append('notification_pdf', vFile);
    await apiFetch('/vacancies', { method: 'POST', body: fd });
    setShowModal(false);
    setVForm({ title: '', organization: '', category_id: '', total_posts: '', qualification: '', last_date: '', apply_link: '', description: '' });
    setVFile(null);
    loadData();
  };

  const saveMaterial = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('type', subTab);
    Object.entries(mForm).forEach(([k, v]) => { if (v) fd.append(k, v); });
    if (mFile) fd.append('file', mFile);
    await apiFetch('/materials', { method: 'POST', body: fd });
    setShowModal(false);
    setMForm({ title: '', category_id: '', subject: 'All Subjects', file_url: '', description: '' });
    setMFile(null);
    loadData();
  };

  const deleteVacancy = async (id) => {
    await apiFetch(`/vacancies/${id}`, { method: 'DELETE' });
    loadData();
  };

  const deleteMaterial = async (id) => {
    await apiFetch(`/materials/${id}`, { method: 'DELETE' });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {[
            { id: 'vacancies', label: 'New Vacancies & Job Alerts' },
            ...documentTypes.map((type) => ({ id: type.value, label: type.label }))
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                subTab === t.id
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm shadow-indigo-500/20'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {subTab === 'vacancies' ? 'Publish Vacancy' : `Upload ${activeDocumentType?.label || subTab}`}
        </button>
      </div>

      {subTab === 'vacancies' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vacancies.map((v) => (
            <div key={v.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-sm transition flex justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">{v.organization}</span>
                  {v.total_posts && <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">{v.total_posts}</span>}
                </div>
                <h3 className="font-bold text-slate-900">{v.title}</h3>
                <p className="text-xs text-slate-500">{v.qualification} • Last Date: <strong className="text-rose-600">{v.last_date || 'N/A'}</strong></p>
                <div className="flex items-center gap-3 pt-2">
                  {v.apply_link && (
                    <a href={v.apply_link} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                      Apply Link <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {v.notification_pdf_url && (
                    <a href={v.notification_pdf_url} target="_blank" rel="noreferrer" className="text-xs font-medium text-slate-600 hover:underline flex items-center gap-1">
                      <FileText className="w-3 h-3" /> Notification PDF
                    </a>
                  )}
                </div>
              </div>
              <button onClick={() => deleteVacancy(v.id)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg h-fit transition cursor-pointer">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Document</th>
                  <th className="px-5 py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.filter((m) => m.type === subTab).map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-medium text-slate-800">{m.title}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{m.category_name || 'All'}</td>
                    <td className="px-5 py-3.5">
                      <a href={m.file_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-xs font-semibold flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> Open PDF
                      </a>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => deleteMaterial(m.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <Modal onClose={() => setShowModal(false)}>
          {subTab === 'vacancies' ? (
            <form onSubmit={saveVacancy} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-3">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-lg text-slate-900">Publish New Vacancy</h3>
                <button type="button" onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <input type="text" required placeholder="Recruitment Title" value={vForm.title} onChange={(e) => setVForm({ ...vForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Organization (e.g. SSC, IBPS)" value={vForm.organization} onChange={(e) => setVForm({ ...vForm, organization: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" placeholder="Total Posts (e.g. 5,000+)" value={vForm.total_posts} onChange={(e) => setVForm({ ...vForm, total_posts: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Qualification" value={vForm.qualification} onChange={(e) => setVForm({ ...vForm, qualification: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="date" value={vForm.last_date} onChange={(e) => setVForm({ ...vForm, last_date: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <input type="url" placeholder="Official Apply Link" value={vForm.apply_link} onChange={(e) => setVForm({ ...vForm, apply_link: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Notification PDF (optional)</label>
                <input type="file" accept=".pdf" onChange={(e) => setVFile(e.target.files[0])} className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition cursor-pointer">
                Publish Vacancy
              </button>
            </form>
          ) : (
            <form onSubmit={saveMaterial} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-900">Upload {activeDocumentType?.label || subTab}</h3>
                <button type="button" onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
              <input type="text" required placeholder="Document Title" value={mForm.title} onChange={(e) => setMForm({ ...mForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              <select value={mForm.category_id} onChange={(e) => setMForm({ ...mForm, category_id: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div>
                <label className="text-xs font-medium text-slate-500 block mb-1">Upload PDF</label>
                <input type="file" accept=".pdf" onChange={(e) => setMFile(e.target.files[0])} className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
              </div>
              <input type="url" placeholder="Or paste PDF URL" value={mForm.file_url} onChange={(e) => setMForm({ ...mForm, file_url: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition cursor-pointer">
                Upload Document
              </button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
