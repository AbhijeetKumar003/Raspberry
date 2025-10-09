import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TransactionList = ({ transactions, setTransactions }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  const removeTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };
  
  return (
    <div className="transactions-list-container">
      <h3>Recent Transactions</h3>
      
      <AnimatePresence>
        {transactions.length === 0 ? (
          <motion.div 
            className="empty-state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p>No transactions yet. Add your first one!</p>
          </motion.div>
        ) : (
          transactions.slice(0, 10).map((transaction, index) => (
            <motion.div
              key={transaction.id}
              className="transaction-item"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ 
                x: 5,
                backgroundColor: 'rgba(0, 0, 0, 0.02)'
              }}
            >
              <div className={`transaction-icon ${transaction.type}`}>
                {transaction.type === 'income' ? '↓' : '↑'}
              </div>
              
              <div className="transaction-details">
                <div className="transaction-title">{transaction.title}</div>
                <div className="transaction-meta">
                  <span className="category">{transaction.category}</span>
                  <span className="date">{formatDate(transaction.date)}</span>
                </div>
              </div>
              
              <div className={`transaction-amount ${transaction.type}`}>
                {transaction.type === 'income' ? '+' : '-'} ${transaction.amount.toLocaleString()}
              </div>
              
              <motion.button
                className="delete-transaction"
                onClick={() => removeTransaction(transaction.id)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                style={{ 
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  marginLeft: '8px',
                  opacity: 0.5
                }}
              >
                ×
              </motion.button>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
};

export default TransactionList;