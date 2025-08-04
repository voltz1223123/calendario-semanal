'use client';

import { useState } from 'react';
import { Task } from '../types/Task';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  calendarId: string;
  tasks: Task[];
}

export default function ShareModal({ 
  isOpen, 
  onClose, 
  calendarId, 
  tasks 
}: ShareModalProps) {
  const [copySuccess, setCopySuccess] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}${window.location.pathname}?calendar=${calendarId}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = shareUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    }
  };

  const handleWhatsAppShare = () => {
    const message = encodeURIComponent(
      `🗓️ Shared Calendar - Real-Time Sync!\n\n📅 Access my weekly calendar with ${tasks.length} tasks:\n${shareUrl}\n\n✨ What you can do:\n• View my tasks in real-time\n• Add your own tasks\n• Edit and organize appointments\n• Changes appear instantly\n\n🔄 Works on any device: phone, tablet, or computer!\n\nID: ${calendarId}`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleEmailShare = () => {
    const subject = encodeURIComponent('🗓️ Shared Weekly Calendar - Real-Time Collaboration');
    const body = encodeURIComponent(
      `Hello!\n\nI'd like to share my weekly calendar with you for collaboration!\n\n📊 Current stats:\n• ${tasks.length} tasks registered\n• Real-time sync active\n• Compatible with all devices\n\n🔗 Access through this link:\n${shareUrl}\n\n✨ Available features:\n\n🔄 Instant Sync\n• All changes appear in real-time\n• No need to refresh page\n• Works across different devices\n\n👥 Simultaneous Collaboration\n• Multiple people can edit at the same time\n• Add, edit, and delete tasks\n• Organization by days of the week\n\n📱 Cross-platform\n• Works on phone, tablet, and computer\n• Responsive and friendly interface\n• Access through any browser\n\n🆔 Calendar ID: ${calendarId}\n\n⚠️ Important: Share only with trusted people, as anyone with the link can edit the calendar.\n\nThank you for collaborating!`
    );
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              🔄 Share Calendar
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl border border-green-200">
              <div className="flex items-center gap-2 mb-2">
                <i className="ri-database-2-line text-green-600"></i>
                <span className="text-green-800 font-medium text-sm">
                  Real Cloud Database - Supabase Powered
                </span>
              </div>
              <p className="text-green-700 text-sm leading-relaxed">
                ⚡ Instant changes across all devices
                <br />
                ☁️ Data saved in secure cloud database
                <br />
                👥 Multiple users can edit simultaneously
                <br />
                🔄 Real-time WebSocket synchronization
              </p>
            </div>

            <div className="p-3 bg-gray-100 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-600 font-mono">
                  🆔 {calendarId}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {tasks.length} tasks registered
                </p>
              </div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Share Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={shareUrl}
                  readOnly
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-xl bg-gray-50 text-sm"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center !rounded-button"
                >
                  {copySuccess ? (
                    <i className="ri-check-line"></i>
                  ) : (
                    <i className="ri-file-copy-line"></i>
                  )}
                </button>
              </div>
              {copySuccess && (
                <p className="text-green-600 text-sm mt-2 flex items-center gap-1">
                  <i className="ri-check-circle-line"></i>
                  Link copied! Now share it
                </p>
              )}
            </div>

            <div className="border-t pt-4">
              <p className="text-sm text-gray-600 mb-3">
                Share via:
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleWhatsAppShare}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors !rounded-button"
                >
                  <i className="ri-whatsapp-line"></i>
                  WhatsApp
                </button>
                <button
                  onClick={handleEmailShare}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gray-600 text-white rounded-xl hover:bg-gray-700 transition-colors !rounded-button"
                >
                  <i className="ri-mail-line"></i>
                  Email
                </button>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <i className="ri-lightbulb-line text-blue-600 mt-0.5"></i>
                <div>
                  <p className="text-blue-800 text-sm font-medium">
                    📋 How to test sharing
                  </p>
                  <p className="text-blue-700 text-sm mt-1">
                    1. 📎 Copy the link above
                    <br />
                    2. 📱 Open on another phone or browser
                    <br />
                    3. ➕ Add a task on any device
                    <br />
                    4. ✨ See it appear instantly everywhere!
                    <br />
                    5. 🔄 Test editing and deleting too
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <i className="ri-check-double-line text-green-600 mt-0.5"></i>
                <div>
                  <p className="text-green-800 text-sm font-medium">
                    ✨ Real Database Benefits
                  </p>
                  <p className="text-green-700 text-sm mt-1">
                    • Data saved permanently in the cloud
                    <br />
                    • Works perfectly across all devices
                    <br />
                    • Instant synchronization via WebSockets
                    <br />
                    • No more local storage limitations
                    <br />
                    • Professional-grade reliability
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <div className="flex items-start gap-2">
                <i className="ri-shield-check-line text-yellow-600 mt-0.5"></i>
                <div>
                  <p className="text-yellow-800 text-sm font-medium">
                    🔒 Security & Privacy
                  </p>
                  <p className="text-yellow-700 text-sm mt-1">
                    • Share only with trusted people
                    <br />
                    • Anyone with the link can view and edit tasks
                    <br />
                    • Data is securely stored in Supabase cloud
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium !rounded-button"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}