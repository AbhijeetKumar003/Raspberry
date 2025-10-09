import React, { useState } from 'react';
import { motion } from 'framer-motion';

const AddTransactionModal = ({ closeModal, addTransaction, budgetCategories }) => {
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: budgetCategories[0] || '',
    type: 'expense'
  });
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const numericAmount = parseFloat(formData.amount);
    
    if (!formData.title || isNaN(numericAmount) || numericAmount <= 0) {
      return; // Simple validation
    }
    
    addTransaction({
      title: formData.title,
      amount: numericAmount,
      category: formData.category,
      type: formData.type
    });
  };
  
  const backdrop = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 }
  };
  
  const modal = {
    hidden: { 
      y: "-100vh",
      opacity: 0
    },
    visible: { 
      y: "0",
      opacity: 1,
      transition: { 
        type: "spring",
        damping: 25,
        stiffness: 300
      }
    },
    exit: {
      y: "100vh",
      opacity: 0
    }
  };
  
  return (
    <motion.div 
      className="modal-overlay"
      variants={backdrop}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div 
        className="modal-content"
        variants={modal}
        initial="hidden"
        animate="visible"
        exit="exit"
      >
        <div className="modal-header">
          <h2>Add Transaction</h2>
          <button 
            className="close-modal" 
            onClick={closeModal}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Description</label>
            <input
              type="text"
              id="title"
              name="title"
              className="form-control"
              placeholder="What was this transaction for?"
              value={formData.title}
              onChange={handleChange}
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="amount">Amount</label>
            <input
              type="number"
              id="amount"
              name="amount"
              className="form-control"
              placeholder="0.00"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleChange}
            />
          </div>
          
          <div className="radio-group">
            <div className="radio-option">
              <input
                type="radio"
                id="expense"
                name="type"
                value="expense"
                checked={formData.type === 'expense'}
                onChange={handleChange}
              />
              <label htmlFor="expense">Expense</label>
            </div>
            
            <div className="radio-option">
              <input
                type="radio"
                id="income"
                name="type"
                value="income"
                checked={formData.type === 'income'}
                onChange={handleChange}
              />
              <label htmlFor="income">Income</label>
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              className="form-control"
              value={formData.category}
              onChange={handleChange}
            >
              {budgetCategories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
              {formData.type === 'income' && (
                <>
                  <option value="Salary">Salary</option>
                  <option value="Freelance">Freelance</option>
                  <option value="Investments">Investments</option>
                </>
              )}
            </select>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={closeModal}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
            >
              Add Transaction
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AddTransactionModal;