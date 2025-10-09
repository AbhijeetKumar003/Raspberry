import React from 'react';
import { motion } from 'framer-motion';

const NotificationToast = ({ notification }) => {
  return (
    <motion.div
      className={`notification-toast ${notification.type}`}
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {notification.type === 'success' && '✅ '}
      {notification.type === 'error' && '❌ '}
      {notification.type === 'warning' && '⚠️ '}
      {notification.message}
    </motion.div>
  );
};

export default NotificationToast;