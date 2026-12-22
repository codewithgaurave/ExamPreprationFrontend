import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api';
import { PlayCircle, Share2, Save, Trash2, Plus } from 'lucide-react';

export default function AppSettingsPage() {
  const [tutorials, setTutorials] = useState([]);
  const [settings, setSettings] = useState({
    app_name: 'ExamPrep',
    tagline: '',
    youtube_url: '',
    telegram_url: '',
    instagram_url: '',
    facebook_url: '',
    twitter_url: '',
    whatsapp_url: '',
    play_store_url: '',
    share_message: '',
    support_email: '',
    support_phone: '',
  });
  const [tutForm, setTutForm] = useState({ title: '', video_url: '', description: '' });
  const [saved, setSaved] = useState(false);

  const load = async () => {
    const [tData, sData] = await Promise.all([
      apiFetch('/tutorials?all=true'),
      apiFetch('/app-settings'),
    ]);
    setTutorials(tData.tutorials || []);
    if (sData.settings) setSettings(sData.settings);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await apiFetch('/app-settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleAddTutorial = async (e) => {
    e.preventDefault();
    await apiFetch('/tutorials', {
      method: 'POST',
      body: JSON.stringify(tutForm),
    });
    setTutForm({ title: '', video_url: '', description: '' });
    load();
  };

  const handleDeleteTutorial = async (id) => {
    await apiFetch(`/tutorials/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      {/* App Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Share2 className="w-4 h-4 text-indigo-600" /> Social Links, Rate & Share
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Configure social channels, support contacts, and app sharing copy</p>
          </div>
          {saved && <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">Saved!</span>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['app_name', 'App Name'],
            ['tagline', 'Tagline'],
            ['youtube_url', 'YouTube URL'],
            ['telegram_url', 'Telegram URL'],
            ['instagram_url', 'Instagram URL'],
            ['facebook_url', 'Facebook URL'],
            ['twitter_url', 'Twitter / X URL'],
            ['whatsapp_url', 'WhatsApp URL'],
            ['play_store_url', 'Play Store (Rate Us) URL'],
            ['support_email', 'Support Email'],
            ['support_phone', 'Support Phone'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">{label}</label>
              <input
                value={settings[key] || ''}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 uppercase tracking-wider mb-1.5">Share App Message</label>
          <textarea
            rows={2}
            value={settings.share_message || ''}
            onChange={(e) => setSettings({ ...settings, share_message: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
          />
        </div>
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer">
          <Save className="w-4 h-4" /> Save App Settings
        </button>
      </form>

      {/* App Tutorials */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-indigo-600" /> App Tutorials
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Add onboarding and how-to video tutorials for students</p>
        </div>
        <form onSubmit={handleAddTutorial} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            required
            placeholder="Tutorial Title"
            value={tutForm.title}
            onChange={(e) => setTutForm({ ...tutForm, title: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
          />
          <input
            required
            placeholder="Video URL (YouTube / MP4)"
            value={tutForm.video_url}
            onChange={(e) => setTutForm({ ...tutForm, video_url: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
          />
          <input
            placeholder="Short Description"
            value={tutForm.description}
            onChange={(e) => setTutForm({ ...tutForm, description: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition"
          />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 transition cursor-pointer">
            <Plus className="w-4 h-4" /> Add Tutorial
          </button>
        </form>

        <div className="divide-y divide-slate-100">
          {tutorials.length === 0 ? (
            <p className="text-xs text-slate-400 py-4 text-center">No tutorials added yet.</p>
          ) : (
            tutorials.map((t) => (
              <div key={t.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800 text-sm">{t.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{t.video_url}</p>
                </div>
                <button onClick={() => handleDeleteTutorial(t.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
