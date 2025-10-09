import React from 'react';
import { motion } from 'framer-motion';
import { CountUp } from 'use-count-up';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const OverviewCards = ({ totalBalance, monthlyIncome, monthlyExpenses, savingsRate, budgetHealth }) => {
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };
  
  return (
    <div className="overview-cards">
      <motion.div 
        className={`card balance-card ${totalBalance >= 0 ? 'positive' : 'negative'}`}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.3 }}
        whileHover={{ 
  scale: 1.05, 
  boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)',
  y: -5,
  transition: { type: "spring", stiffness: 400, damping: 10 }
}}      >
        <h3>Total Balance</h3>
        <div className="balance-amount">
          <span className="currency">₹</span>
          <CountUp 
            isCounting 
            start={0} 
            end={Math.abs(totalBalance)} 
            duration={2} 
            formatter={value => Math.floor(value).toLocaleString('en-IN')}

          />
          {totalBalance < 0 && <span className="negative-indicator">-</span>}
        </div>
      </motion.div>
      
      <motion.div 
        className="card income-vs-expenses"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.3, delay: 0.1 }}
        whileHover={{ 
  scale: 1.05, 
  boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)',
  y: -5,
  transition: { type: "spring", stiffness: 400, damping: 10 }
}}      >
        <h3>Monthly Overview</h3>
        <div className="progress-container">
          <label>Income</label>
          <div className="progress-track">
            <motion.div 
              className="progress-bar income"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.2, ease: "easeOut", type: "spring", stiffness: 100 }}

            />
          </div>
          <span className="amount">₹{monthlyIncome.toLocaleString('en-IN')}</span>
        </div>
        
        <div className="progress-container">
          <label>Expenses</label>
          <div className="progress-track">
            <motion.div 
              className="progress-bar expense"
              initial={{ width: 0 }}
              animate={{ width: `${(monthlyExpenses / monthlyIncome) * 100}%` }}
              transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
            />
          </div>
          <span className="amount">${monthlyExpenses.toLocaleString()}</span>
        </div>
      </motion.div>
      
      <motion.div 
        className="card savings-rate"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.3, delay: 0.2 }}
        whileHover={{ 
  scale: 1.05, 
  boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)',
  y: -5,
  transition: { type: "spring", stiffness: 400, damping: 10 }
}}      >
        <h3>Savings Rate</h3>
        <div className="circular-progress">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            style={{ width: 120, height: 120 }}
          >
            <CircularProgressbar
              value={savingsRate}
              text={`${Math.round(savingsRate)}%`}
              styles={buildStyles({
                textSize: '1.5rem',
                pathTransitionDuration: 2.5,
                pathColor: savingsRate >= 20 ? 'var(--color-success)' : 'var(--color-warning)',
                textColor: 'var(--text-primary)',
                trailColor: 'var(--background-secondary)'
              })}
            />
          </motion.div>
        </div>
        <p className="savings-caption">
          {savingsRate >= 20 ? 'Great savings rate!' : 'Try to aim for 20%+'}
        </p>
      </motion.div>
      
      <motion.div 
        className="card budget-health"
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.3, delay: 0.3 }}
        whileHover={{ 
  scale: 1.05, 
  boxShadow: '0 10px 20px rgba(0, 0, 0, 0.15)',
  y: -5,
  transition: { type: "spring", stiffness: 400, damping: 10 }
}}      >
        <h3>Budget Health</h3>
        <motion.div
          className="gauge-container"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="gauge">
            <div className="gauge-bg" />
            <motion.div 
              className="gauge-fill"
              initial={{ transform: 'rotate(-180deg)' }}
              animate={{ 
                transform: `rotate(${(budgetHealth / 100 * 180) - 180}deg)` 
              }}
              transition={{ duration: 2, delay: 1 }}
              style={{
                backgroundColor: 
                  budgetHealth > 80 ? 'var(--color-success)' : 
                  budgetHealth > 50 ? 'var(--color-warning)' : 
                  'var(--color-danger)'
              }}
            />
            <div className="gauge-center">
              <span className="gauge-value">{Math.round(budgetHealth)}</span>
            </div>
          </div>
        </motion.div>
        <div className="health-status">
          {budgetHealth > 80 ? 'Excellent' : 
           budgetHealth > 60 ? 'Good' : 
           budgetHealth > 40 ? 'Fair' : 'Needs Attention'}
        </div>
      </motion.div>
    </div>
  );
};

export default OverviewCards;