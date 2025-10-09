import React from 'react';
import { motion } from 'framer-motion';

const BudgetCategories = ({ budgets, transactions, setBudgets }) => {
  const getSpentAmount = (category) => {
    return transactions
      .filter(t => t.category === category && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  };
  
  const getPercentage = (spent, total) => {
    return (spent / total) * 100;
  };
  
  const getBarStatus = (percentage) => {
    if (percentage >= 100) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'success';
  };
  
  return (
    <div className="budget-categories-container">
      <h3>Budget Categories</h3>
      
      {budgets.map((budget, index) => {
        const spent = getSpentAmount(budget.category);
        const percentage = getPercentage(spent, budget.amount);
        const status = getBarStatus(percentage);
        
        return (
          <motion.div 
            key={budget.id}
            className="budget-category"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="budget-category-header">
              <span className="budget-category-name">{budget.category}</span>
              <span className="budget-percentage">{Math.min(100, Math.round(percentage))}%</span>
            </div>
            
            <div className="budget-progress">
              <motion.div 
                className={`budget-bar ${status}`}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, percentage)}%` }}
                transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
              />
            </div>
            
            <div className="budget-numbers">
              <span className="budget-spent">${spent.toLocaleString()}</span>
              <span className="budget-limit">of ${budget.amount.toLocaleString()}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default BudgetCategories;