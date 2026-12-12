import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useAppStore } from '@app/store/appStore';

const icons = {
  success: <CheckCircle size={16} className="text-accent-green" />,
  error: <AlertCircle size={16} className="text-accent-red" />,
  warning: <AlertTriangle size={16} className="text-accent-orange" />,
  info: <Info size={16} className="text-accent-info" />,
};

export function NotificationContainer() {
  const { notifications, removeNotification } = useAppStore();

  return (
    <div className="fixed bottom-8 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {notifications.map((notif) => (
          <motion.div
            key={notif.id}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            className="glass-panel px-4 py-3 min-w-[300px] max-w-[400px] flex items-start gap-3"
          >
            <span className="mt-0.5">{icons[notif.type]}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-200">{notif.title}</p>
              {notif.message && <p className="text-xs text-gray-400 mt-0.5">{notif.message}</p>}
            </div>
            <button onClick={() => removeNotification(notif.id)} className="text-gray-600 hover:text-gray-300 transition-colors">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
