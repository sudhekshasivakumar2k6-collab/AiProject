import React, { useState } from 'react';
import { X, Calendar, Upload, AlertCircle, Paperclip, Check } from 'lucide-react';
import { timeOffApi } from '../../api/timeOffApi';
import { uploadFileToSupabase } from '../../utils/supabaseStorage';

export default function TimeOffRequestModal({ balances, leaveTypes, onClose, onSuccess }) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    leaveTypeId: leaveTypes[0]?.id || '',
    startDate: todayStr,
    endDate: todayStr,
    reason: '',
    attachmentUrl: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedType = leaveTypes.find(t => t.id === form.leaveTypeId) || leaveTypes[0];
  const selectedBalance = balances.find(b => b.leave_type_id === form.leaveTypeId);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.leaveTypeId || !form.startDate || !form.endDate) {
      setError('Please fill in all required fields.'); return;
    }

    let finalAttachmentUrl = form.attachmentUrl;

    // Direct file upload to Supabase Storage if file is picked
    if (selectedFile) {
      try {
        setUploading(true);
        const uploadedUrl = await uploadFileToSupabase(selectedFile, 'leave_attachments');
        if (uploadedUrl) finalAttachmentUrl = uploadedUrl;
      } catch (err) {
        console.error('File upload error:', err);
      } finally {
        setUploading(false);
      }
    }

    if (selectedType?.requires_attachment && !finalAttachmentUrl) {
      setError(`${selectedType.name} requires a medical certificate or supporting attachment.`); return;
    }

    try {
      setError(''); setLoading(true);
      await timeOffApi.submit({
        ...form,
        attachmentUrl: finalAttachmentUrl
      });
      onSuccess(); onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit time off request');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-black text-slate-900">New Time Off Request</h2>
            <p className="text-xs text-slate-500 mt-0.5">Submit a leave request for approval</p>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {error && (
            <div className="flex items-center space-x-2.5 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Leave Type Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Time Off Type *</label>
            <select name="leaveTypeId" value={form.leaveTypeId} onChange={handleChange} required
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 appearance-none cursor-pointer">
              {leaveTypes.map(t => (
                <option key={t.id} value={t.id}>{t.name} ({t.code})</option>
              ))}
            </select>
            {selectedBalance && (
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                Available Balance: <strong className="text-brand-700">{selectedBalance.available} Days</strong>
              </p>
            )}
          </div>

          {/* Dates Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Start Date *</label>
              <input type="date" name="startDate" value={form.startDate} min={todayStr} onChange={handleChange} required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">End Date *</label>
              <input type="date" name="endDate" value={form.endDate} min={form.startDate} onChange={handleChange} required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">Reason for Time Off</label>
            <textarea name="reason" value={form.reason} onChange={handleChange} rows={3} placeholder="Please describe the reason for your time off request..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
          </div>

          {/* Attachment field (Required for Sick Leave) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Supporting Attachment {selectedType?.requires_attachment && <span className="text-red-500">* (Required for {selectedType.name})</span>}
            </label>
            
            {/* File Upload to Supabase */}
            <div className="space-y-2">
              <input type="file" onChange={handleFileSelect} accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer" />
              
              <p className="text-[11px] text-slate-400 font-medium">Or provide document URL below:</p>
              
              <div className="relative">
                <Paperclip className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input name="attachmentUrl" value={form.attachmentUrl} onChange={handleChange}
                  placeholder="https://crrgadmzhutbbfbnktvn.supabase.co/storage/v1/object/public/..."
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button type="button" onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors">
              Discard
            </button>
            <button type="submit" disabled={loading || uploading}
              className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center space-x-2">
              {loading || uploading ? <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <span>Submit Request</span>}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
