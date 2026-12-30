"use client";

import { useEffect, useState } from "react";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { CheckCircle, WarningCircle, Books, Browser, Spinner, WhatsappLogo } from "@phosphor-icons/react";
import type { UpdateRestaurantSettingsInput } from "@/validations/settings.validation";
import { handleApiError } from "@/lib/handle-api-error";

type AdminSettingsData = Pick<UpdateRestaurantSettingsInput, 'maxGuestsPerDay' | 'depositPercent' | 'cancellationPolicy' | 'confirmationTemplate' | 'reminderTemplate' | 'isReminderEnabled' | 'seoTitle' | 'seoDescription'>;

export default function AdminSettingsClient() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  
  const [formData, setFormData] = useState<AdminSettingsData>({
    maxGuestsPerDay: null,
    depositPercent: null,
    cancellationPolicy: "",
    confirmationTemplate: "",
    reminderTemplate: "",
    isReminderEnabled: true,
    seoTitle: "",
    seoDescription: "",
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/admin/settings");
        if (!res.ok) throw new Error(await handleApiError(res));

        const json = await res.json();
        if (json.success && json.data) {
          const d = json.data;
          setFormData({
            maxGuestsPerDay: d.maxGuestsPerDay ?? null,
            depositPercent: d.depositPercent ?? null,
            cancellationPolicy: d.cancellationPolicy || "",
            confirmationTemplate: d.confirmationTemplate || "",
            reminderTemplate: d.reminderTemplate || "",
            isReminderEnabled: d.isReminderEnabled ?? true,
            seoTitle: d.seoTitle || "",
            seoDescription: d.seoDescription || "",
          });
        }
      } catch (e) {
        console.error("Failed to load settings", e);
        setMessage({ text: "Failed to load settings. Please try again.", type: "error" });
      } finally {
        setIsLoading(false);
      }
    }
    void loadSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? (value ? Number(value) : null) : value 
    }));
  };

  const handleToggleReminder = () => {
    setFormData(prev => ({
      ...prev,
      isReminderEnabled: !(prev.isReminderEnabled ?? true),
    }));
  };

  const isReminderEnabled = formData.isReminderEnabled ?? true;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error(await handleApiError(res));

      const json = await res.json();
      
      if (!json.success) {
        throw new Error(json.error || "Failed to save settings");
      }
      
      setMessage({ text: "Operational settings saved successfully!", type: "success" });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error: unknown) {
      setMessage({
        text: error instanceof Error ? error.message : "Failed to save settings",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Spinner className="animate-spin text-4xl text-slate-300" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl pb-20">
      <div className="mb-10">
        <SectionTitle
          eyebrow="Operational Configuration"
          title="Admin Settings"
          description="Configure daily reservation rules, automatic WhatsApp message templates, and public website optimization."
        />
      </div>

      {message.text && (
        <div className={`mb-8 p-4 rounded-xl flex items-center gap-3 font-medium text-sm border ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-600 border-rose-200'}`}>
          {message.type === 'success' ? <CheckCircle size={20} weight="fill" /> : <WarningCircle size={20} weight="fill" />}
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-10">
        
        {/* Reservation Policy Section */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6 text-slate-900 border-b border-slate-100 pb-4">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Books size={24} weight="fill" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Reservation Rules</h2>
              <p className="text-xs text-slate-500">Booking policy, daily quota, and deposit.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Max Daily Guests</label>
              <div className="relative">
                <input 
                  type="number" 
                  name="maxGuestsPerDay" 
                  min={1}
                  value={formData.maxGuestsPerDay || ""} 
                  onChange={handleChange} 
                  placeholder="e.g. 100" 
                  className="w-full border-2 border-slate-200 bg-transparent px-4 py-3 text-sm text-slate-900 outline-none transition-all focus:border-slate-900 placeholder:text-slate-300 rounded-xl" 
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-2">Total reservation guest limit per day.</p>
            </div>
            
            {/* 
              Kolom Persentase DP & Kebijakan Pembatalan disembunyikan sementara 
              sesuai arahan. Jika diperlukan, silakan dikembalikan ke grid ini. 
            */}
            
          </div>
        </section>

        {/* WhatsApp Reminder Section */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6 text-slate-900 border-b border-slate-100 pb-4">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
              <WhatsappLogo size={24} weight="fill" />
            </div>
            <div>
              <h2 className="text-lg font-bold">WhatsApp Reminder</h2>
              <p className="text-xs text-slate-500">Control automatic H-1 reservation reminders sent via WhatsApp.</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">H-1 Automatic Reminder</span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    isReminderEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {isReminderEnabled ? "Active" : "Paused"}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {isReminderEnabled
                  ? "Automatic H-1 WhatsApp reminders will be sent to confirmed guests for the following day."
                  : "Automatic H-1 WhatsApp reminders are paused. Booking confirmations and check-in QR code messages remain active."}
              </p>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Changes take effect after clicking Save Settings.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3 border-t border-slate-200 pt-3 sm:border-0 sm:pt-0">
              <span className="text-xs font-semibold text-slate-500 select-none">
                {isReminderEnabled ? "Enabled" : "Disabled"}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={isReminderEnabled}
                aria-label="Toggle H-1 WhatsApp reservation reminder"
                onClick={handleToggleReminder}
                disabled={isSaving}
                className={`relative h-7 w-12 shrink-0 rounded-full border transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900/30 disabled:cursor-not-allowed disabled:opacity-60 ${
                  isReminderEnabled
                    ? "border-slate-900 bg-slate-900"
                    : "border-slate-300 bg-slate-200"
                }`}
              >
                <span
                  className={`absolute top-0.5 block size-5.5 rounded-full bg-white shadow-sm transition-all duration-300 ${
                    isReminderEnabled ? "left-[calc(100%-1.625rem)]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        {/* SEO Settings Section */}
        <section className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-6 text-slate-900 border-b border-slate-100 pb-4">
            <div className="p-2 bg-orange-50 text-orange-600 rounded-lg">
              <Browser size={24} weight="fill" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Search Engine Optimization (SEO)</h2>
              <p className="text-xs text-slate-500">Website profile appearance when searched on Google.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">SEO Title (Title Tag)</label>
              <input 
                type="text" 
                name="seoTitle" 
                value={formData.seoTitle || ""} 
                onChange={handleChange} 
                placeholder="e.g. Rooma Ceritarasa | Premium Fine Dining" 
                className="w-full border-2 border-slate-200 bg-transparent px-4 py-3 text-sm text-slate-900 outline-none transition-all focus:border-slate-900 placeholder:text-slate-300 rounded-xl" 
              />
            </div>
            <div className="col-span-1 md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">SEO Description (Meta Description)</label>
              <textarea 
                name="seoDescription" 
                rows={3} 
                value={formData.seoDescription || ""} 
                onChange={handleChange} 
                placeholder="Short description that will appear below the title on Google search results..." 
                className="w-full border-2 border-slate-200 bg-transparent px-4 py-3 text-sm text-slate-900 outline-none transition-all focus:border-slate-900 placeholder:text-slate-300 rounded-xl resize-none"
              ></textarea>
            </div>
          </div>
        </section>

        {/* Submit Button */}
        <div className="flex justify-end pt-4 sticky bottom-6 z-10">
          <button 
            type="submit" disabled={isSaving}
            className="bg-slate-900 text-white font-bold uppercase tracking-widest py-4 px-10 rounded-xl shadow-xl hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-3 hover:-translate-y-1 hover:shadow-2xl"
          >
            {isSaving ? "Saving..." : "Save Settings"}
          </button>
        </div>

      </form>
    </div>
  );
}
