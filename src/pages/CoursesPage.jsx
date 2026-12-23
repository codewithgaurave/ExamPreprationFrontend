import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Video, FileText, FolderPlus, Edit2, X, Radio } from 'lucide-react';
import { apiFetch } from '../api';
import Modal from '../components/Modal';

export default function CoursesPage() {
  const [subTab, setSubTab] = useState('courses'); // 'courses' | 'materials' | 'categories'
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [dropdownOptions, setDropdownOptions] = useState({});
  const [loading, setLoading] = useState(true);

  // Modals
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: '', category_id: '', instructor: '', description: '',
    price: 999, original_price: 1999, is_free: false, is_published: true, validity_days: 365
  });

  // Lecture Drawer
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [lectureForm, setLectureForm] = useState({
    subject: 'Quantitative Aptitude', title: '', video_url: '', duration_minutes: 45, is_live: false, scheduled_at: '', is_free_preview: false
  });

  // Material Form
  const [showMaterialModal, setShowMaterialModal] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    title: '', type: 'class_notes', category_id: '', course_id: '', subject: 'General', file_url: '', description: '', is_free: true
  });
  const [materialFile, setMaterialFile] = useState(null);

  // Category Form
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, catRes, mRes, optionsRes] = await Promise.all([
        apiFetch('/courses?include_unpublished=1'),
        apiFetch('/categories'),
        apiFetch('/materials'),
        apiFetch('/admin/dropdown-options')
      ]);
      setCourses(cRes.courses || []);
      setCategories(catRes.categories || []);
      setMaterials(mRes.materials || []);
      setDropdownOptions(optionsRes.options || {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCourseModal = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setCourseForm({
        title: course.title,
        category_id: course.category_id || '',
        instructor: course.instructor || '',
        description: course.description || '',
        price: course.price,
        original_price: course.original_price || course.price,
        is_free: Boolean(course.is_free),
        is_published: Boolean(course.is_published),
        validity_days: course.validity_days || 365
      });
    } else {
      setEditingCourse(null);
      setCourseForm({
        title: '', category_id: categories[0]?.id || '', instructor: '', description: '',
        price: 999, original_price: 1999, is_free: false, is_published: true, validity_days: 365
      });
    }
    setShowCourseModal(true);
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    if (editingCourse) {
      await apiFetch(`/courses/${editingCourse.id}`, { method: 'PUT', body: JSON.stringify(courseForm) });
    } else {
      await apiFetch('/courses', { method: 'POST', body: JSON.stringify(courseForm) });
    }
    setShowCourseModal(false);
    loadAll();
  };

  const deleteCourse = async (id) => {
    if (!confirm('Delete this course and its lectures?')) return;
    await apiFetch(`/courses/${id}`, { method: 'DELETE' });
    loadAll();
  };

  const openLectures = async (course) => {
    setSelectedCourse(course);
    const data = await apiFetch(`/courses/${course.id}`);
    setLectures(data.lectures || []);
  };

  const addLecture = async (e) => {
    e.preventDefault();
    await apiFetch(`/courses/${selectedCourse.id}/lectures`, {
      method: 'POST',
      body: JSON.stringify(lectureForm)
    });
    setLectureForm({ subject: 'General', title: '', video_url: '', duration_minutes: 45, is_live: false, scheduled_at: '', is_free_preview: false });
    openLectures(selectedCourse);
    loadAll();
  };

  const deleteLecture = async (id) => {
    await apiFetch(`/lectures/${id}`, { method: 'DELETE' });
    openLectures(selectedCourse);
    loadAll();
  };

  const saveMaterial = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(materialForm).forEach(([k, v]) => {
      if (v !== '' && v !== null) fd.append(k, v);
    });
    if (materialFile) fd.append('file', materialFile);
    await apiFetch('/materials', { method: 'POST', body: fd });
    setShowMaterialModal(false);
    setMaterialFile(null);
    loadAll();
  };

  const deleteMaterial = async (id) => {
    await apiFetch(`/materials/${id}`, { method: 'DELETE' });
    loadAll();
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await apiFetch('/categories', { method: 'POST', body: JSON.stringify({ name: catName, description: catDesc }) });
    setCatName('');
    setCatDesc('');
    loadAll();
  };

  const deleteCategory = async (id) => {
    await apiFetch(`/categories/${id}`, { method: 'DELETE' });
    loadAll();
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          {[
            { id: 'courses', label: 'Paid & Free Courses' },
            { id: 'materials', label: 'PDF Notes & Books' },
            { id: 'categories', label: 'Exam Categories' }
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

        {subTab === 'courses' && (
          <button
            onClick={() => openCourseModal()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Course / Batch
          </button>
        )}
        {subTab === 'materials' && (
          <button
            onClick={() => setShowMaterialModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Upload Note / Book
          </button>
        )}
      </div>

      {loading && <div className="text-sm text-slate-500">Loading...</div>}

      {/* Courses List */}
      {!loading && subTab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {courses.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-xs hover:shadow-sm transition">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                    {c.category_name || 'General'}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    c.is_free ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {c.is_free ? 'FREE' : `₹${c.price}`}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base">{c.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>
                <div className="mt-3 text-xs text-slate-500 flex items-center gap-3 flex-wrap">
                  <span>By {c.instructor}</span>
                  <span>• {c.lecture_count} lectures</span>
                  <span>• {c.enrolled_count} enrolled</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => openLectures(c)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition cursor-pointer"
                >
                  <Video className="w-3.5 h-3.5" /> Lectures & Live
                </button>
                <div className="flex items-center gap-1">
                  <button onClick={() => openCourseModal(c)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition cursor-pointer">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => deleteCourse(c.id)} className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Study Materials (Notes & Books) */}
      {!loading && subTab === 'materials' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Subject / Category</th>
                  <th className="px-5 py-3 font-medium">File</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-medium text-slate-800">{m.title}</td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 capitalize">
                        {dropdownOptions.material_type?.find((option) => option.value === m.type)?.label || m.type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{m.subject} • {m.category_name || 'All'}</td>
                    <td className="px-5 py-3.5">
                      <a href={m.file_url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline text-xs font-semibold flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> View PDF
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

      {/* Categories */}
      {!loading && subTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={addCategory} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 h-fit">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <FolderPlus className="w-4 h-4 text-indigo-600" /> Add Exam Category
            </h3>
            <input
              type="text"
              required
              placeholder="e.g. SSC GD, State PSC"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <textarea
              placeholder="Short description..."
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
              rows={2}
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition cursor-pointer">
              Create Category
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs divide-y divide-slate-100">
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 px-5 flex items-center justify-between hover:bg-slate-50/70 transition">
                <div>
                  <div className="font-semibold text-slate-800 text-sm">{cat.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{cat.description}</div>
                </div>
                <button onClick={() => deleteCategory(cat.id)} className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Create/Edit Modal */}
      {showCourseModal && (
        <Modal onClose={() => setShowCourseModal(false)}>
          <form onSubmit={saveCourse} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900">{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
              <button type="button" onClick={() => setShowCourseModal(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <input
              type="text" required placeholder="Course Title"
              value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={courseForm.category_id} onChange={(e) => setCourseForm({ ...courseForm, category_id: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <input
                type="text" placeholder="Instructor Name"
                value={courseForm.instructor} onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
              />
            </div>
            <textarea
              placeholder="Course Description" rows={3}
              value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={courseForm.is_free} onChange={(e) => setCourseForm({ ...courseForm, is_free: e.target.checked })} className="rounded text-indigo-600 focus:ring-indigo-500" />
                Free Course
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input type="checkbox" checked={courseForm.is_published} onChange={(e) => setCourseForm({ ...courseForm, is_published: e.target.checked })} className="rounded text-indigo-600 focus:ring-indigo-500" />
                Published
              </label>
            </div>
            {!courseForm.is_free && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Selling Price (₹)</label>
                  <input type="number" value={courseForm.price} onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">MRP (₹)</label>
                  <input type="number" value={courseForm.original_price} onChange={(e) => setCourseForm({ ...courseForm, original_price: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-500 mb-1 block">Validity (Days)</label>
                  <input type="number" value={courseForm.validity_days} onChange={(e) => setCourseForm({ ...courseForm, validity_days: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                </div>
              </div>
            )}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition cursor-pointer">
              Save Course
            </button>
          </form>
        </Modal>
      )}

      {/* Lectures & Live Classes Modal */}
      {selectedCourse && (
        <Modal onClose={() => setSelectedCourse(null)}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-slate-900">{selectedCourse.title}</h3>
                <p className="text-xs text-slate-500">Manage Video Lectures & Live Classes</p>
              </div>
              <button onClick={() => setSelectedCourse(null)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={addLecture} className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-200">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" required placeholder="Lecture Title" value={lectureForm.title} onChange={(e) => setLectureForm({ ...lectureForm, title: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="text" placeholder="Subject (e.g. Maths)" value={lectureForm.subject} onChange={(e) => setLectureForm({ ...lectureForm, subject: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input type="url" required placeholder="Video / Live Stream URL" value={lectureForm.video_url} onChange={(e) => setLectureForm({ ...lectureForm, video_url: e.target.value })} className="col-span-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
                <input type="number" placeholder="Duration (min)" value={lectureForm.duration_minutes} onChange={(e) => setLectureForm({ ...lectureForm, duration_minutes: e.target.value })} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-xs text-slate-700">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={lectureForm.is_live} onChange={(e) => setLectureForm({ ...lectureForm, is_live: e.target.checked })} className="rounded text-indigo-600 focus:ring-indigo-500" />
                    Live Class
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input type="checkbox" checked={lectureForm.is_free_preview} onChange={(e) => setLectureForm({ ...lectureForm, is_free_preview: e.target.checked })} className="rounded text-indigo-600 focus:ring-indigo-500" />
                    Free Preview
                  </label>
                </div>
                <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-indigo-500/20 transition cursor-pointer">
                  + Add Lecture
                </button>
              </div>
            </form>

            <div className="divide-y divide-slate-100">
              {lectures.length === 0 && <p className="text-xs text-slate-400 text-center py-4">No lectures added yet.</p>}
              {lectures.map((lec) => (
                <div key={lec.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-slate-800">{lec.title}</span>
                      {lec.is_live && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 flex items-center gap-1">
                          <Radio className="w-3 h-3" /> LIVE
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{lec.subject} • {lec.duration_minutes} mins</div>
                  </div>
                  <button onClick={() => deleteLecture(lec.id)} className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Material Modal */}
      {showMaterialModal && (
        <Modal onClose={() => setShowMaterialModal(false)}>
          <form onSubmit={saveMaterial} className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-slate-900">Upload Study Material</h3>
              <button type="button" onClick={() => setShowMaterialModal(false)} className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <input type="text" required placeholder="Title (e.g. Polity Notes Ch-1)" value={materialForm.title} onChange={(e) => setMaterialForm({ ...materialForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <div className="grid grid-cols-2 gap-3">
              <select value={materialForm.type} onChange={(e) => setMaterialForm({ ...materialForm, type: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                {(dropdownOptions.material_type || []).map((option) => (
                  <option key={option.id} value={option.value}>{option.label}</option>
                ))}
              </select>
              <select value={materialForm.category_id} onChange={(e) => setMaterialForm({ ...materialForm, category_id: e.target.value })} className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition">
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <input type="text" placeholder="Subject" value={materialForm.subject} onChange={(e) => setMaterialForm({ ...materialForm, subject: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Upload PDF File</label>
              <input type="file" accept=".pdf,image/*" onChange={(e) => setMaterialFile(e.target.files[0])} className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
            </div>
            <input type="url" placeholder="Or paste external PDF URL" value={materialForm.file_url} onChange={(e) => setMaterialForm({ ...materialForm, file_url: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white font-semibold text-sm shadow-md shadow-indigo-500/20 transition cursor-pointer">
              Save Material
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
