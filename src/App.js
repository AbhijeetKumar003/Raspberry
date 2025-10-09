import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeProvider } from 'styled-components';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lightTheme, darkTheme, GlobalStyles } from './themes';
import Sidebar from './components/Sidebar';
import OverviewCards from './components/OverviewCards';
import Charts from './components/Charts';
import TransactionList from './components/TransactionList';
import BudgetCategories from './components/BudgetCategories';
import AddTransactionModal from './components/AddTransactionModal';
import NotificationToast from './components/NotificationToast';
import LoginPage from './components/LoginPage';
import { initialTransactions, initialBudgets } from './data/sampleData';
import './App.css';

// Add these style overrides to ensure sidebar visibility
const forceStyles = document.createElement('style');
forceStyles.innerHTML = `
  .app-container {
    display: flex !important;
    width: 100%;
    height: 100vh;
    overflow: hidden;
  }
  
  .sidebar {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    min-width: 80px !important;
    position: relative !important;
    z-index: 100 !important;
    flex-shrink: 0 !important;
    height: 100vh;
  }
  
  .dashboard {
    flex: 1;
    overflow-y: auto;
    transition: margin-left 0.3s ease;
  }
`;
document.head.appendChild(forceStyles);

function App() {
  const [theme, setTheme] = useState('light');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [budgets, setBudgets] = useState(initialBudgets);
  const [isModalOpen, setModalOpen] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState('');
  
  // Check for saved login state
  useEffect(() => {
    const savedUser = localStorage.getItem('budgetflow_user');
    if (savedUser) {
      setIsAuthenticated(true);
      setUser(savedUser);
    }
  }, []);
  
  // Calculate derived data
  const totalBalance = transactions.reduce((sum, t) => t.type === 'income' ? sum + t.amount : sum - t.amount, 0);
  const monthlyIncome = transactions
    .filter(t => t.type === 'income' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpenses = transactions
    .filter(t => t.type === 'expense' && new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.amount, 0);
  const savingsRate = monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100 : 0;
  
  // Budget health score calculation (0-100)
  const budgetHealth = budgets.reduce((score, budget) => {
    const spent = transactions
      .filter(t => t.category === budget.category && t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const ratio = spent / budget.amount;
    return score - (ratio > 1 ? 20 : ratio > 0.9 ? 10 : 0);
  }, 100);
  
  useEffect(() => {
    // Simulate loading data
    setTimeout(() => setIsLoading(false), 1500);
  }, []);
  
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };
  
  const handleLogin = (email) => {
    setIsAuthenticated(true);
    setUser(email);
    localStorage.setItem('budgetflow_user', email);
  };
  
  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser('');
    localStorage.removeItem('budgetflow_user');
  };
  
  const addTransaction = (newTransaction) => {
    const transactionWithId = {
      ...newTransaction,
      id: `t-${Date.now()}`,
      date: new Date().toISOString()
    };
    
    setTransactions([transactionWithId, ...transactions]);
    setNotification({
      show: true,
      message: 'Transaction added successfully!',
      type: 'success'
    });
    
    // Auto-dismiss notification
    setTimeout(() => setNotification({ ...notification, show: false }), 3000);
    setModalOpen(false);
  };
  
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };
  
  const Dashboard = () => (
    <div className="app-container">
      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
        toggleTheme={toggleTheme}
        theme={theme}
        user={user}
        onLogout={handleLogout}
        style={{ minWidth: isSidebarOpen ? "250px" : "80px", display: "block", visibility: "visible" }}
      />
      
      <main className={`dashboard ${!isSidebarOpen ? 'sidebar-collapsed' : ''}`}>
        <header className="dashboard-header">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            Budget Dashboard
          </motion.h1>
          
          <motion.button 
            className="add-transaction-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setModalOpen(true)}
          >
            + Add Transaction
          </motion.button>
        </header>
        
        <AnimatePresence>
          {isLoading ? (
            <motion.div 
              className="skeleton-container"
              exit={{ opacity: 0 }}
              key="loading"
            >
              {[...Array(8)].map((_, i) => (
                <div 
                  key={i} 
                  className="skeleton-item"
                  style={{ 
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div 
              className="dashboard-grid"
              variants={container}
              initial="hidden"
              animate="show"
              key="content"
            >
              <motion.div variants={item}>
                <OverviewCards 
                  totalBalance={totalBalance}
                  monthlyIncome={monthlyIncome}
                  monthlyExpenses={monthlyExpenses}
                  savingsRate={savingsRate}
                  budgetHealth={budgetHealth}
                />
              </motion.div>
              
              <motion.div variants={item}>
                <Charts 
                  transactions={transactions}
                  budgets={budgets}
                />
              </motion.div>
              
              <motion.div variants={item}>
                <TransactionList 
                  transactions={transactions}
                  setTransactions={setTransactions}
                />
              </motion.div>
              
              <motion.div variants={item}>
                <BudgetCategories 
                  budgets={budgets}
                  transactions={transactions}
                  setBudgets={setBudgets}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      <AnimatePresence>
        {isModalOpen && (
          <AddTransactionModal
            closeModal={() => setModalOpen(false)}
            addTransaction={addTransaction}
            budgetCategories={budgets.map(b => b.category)}
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {notification.show && (
          <NotificationToast notification={notification} />
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <ThemeProvider theme={theme === 'light' ? lightTheme : darkTheme}>
      <GlobalStyles />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage onLogin={handleLogin} />
          } />
          <Route path="/dashboard" element={
            isAuthenticated ? <Dashboard /> : <Navigate to="/login" />
          } />
          <Route path="/" element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;