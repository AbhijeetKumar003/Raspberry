import React from 'react';
import { motion } from 'framer-motion';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

// Register ChartJS components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  Title, 
  Tooltip, 
  Legend,
  ChartDataLabels
);

// Helper function to group transactions by month
const groupByMonth = (transactions, type) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(now.getMonth() - i);
    return { 
      month: months[d.getMonth()], 
      year: d.getFullYear(),
      monthIndex: d.getMonth(),
      yearMonth: `${d.getFullYear()}-${d.getMonth()}`
    };
  }).reverse();
  
  const data = last6Months.map(m => {
    const monthTotal = transactions
      .filter(t => {
        const date = new Date(t.date);
        return date.getMonth() === m.monthIndex && 
               date.getFullYear() === m.year &&
               (type ? t.type === type : true);
      })
      .reduce((sum, t) => sum + t.amount, 0);
      
    return {
      month: m.month,
      total: monthTotal
    };
  });
  
  return data;
};

// Helper for grouping by category
const groupByCategory = (transactions, type = 'expense') => {
  const categories = {};
  
  transactions
    .filter(t => t.type === type)
    .forEach(t => {
      if (!categories[t.category]) {
        categories[t.category] = 0;
      }
      categories[t.category] += t.amount;
    });
    
  return Object.entries(categories).map(([category, amount]) => ({
    category,
    amount
  }));
};

const Charts = ({ transactions, budgets }) => {
  // Prepare data for monthly spending chart
  const monthlyExpenses = groupByMonth(transactions, 'expense');
  const monthlyIncomes = groupByMonth(transactions, 'income');
  
  const monthlyChartData = {
    labels: monthlyExpenses.map(m => m.month),
    datasets: [
      {
        label: 'Income',
        data: monthlyIncomes.map(m => m.total),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.3
      },
      {
        label: 'Expenses',
        data: monthlyExpenses.map(m => m.total),
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.3
      }
    ]
  };
  
  // Prepare data for expense breakdown chart
  const expensesByCategory = groupByCategory(transactions, 'expense');
  
  const pieChartData = {
    labels: expensesByCategory.map(item => item.category),
    datasets: [
      {
        data: expensesByCategory.map(item => item.amount),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(255, 206, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
          'rgba(153, 102, 255, 0.7)',
          'rgba(255, 159, 64, 0.7)'
        ],
        borderWidth: 1
      }
    ]
  };
  
  // Prepare data for income sources
  const incomeBySource = groupByCategory(transactions, 'income');
  
  const incomeChartData = {
    labels: incomeBySource.map(item => item.category),
    datasets: [
      {
        label: 'Income Sources',
        data: incomeBySource.map(item => item.amount),
        backgroundColor: 'rgba(54, 162, 235, 0.7)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      }
    ]
  };
  
  // Prepare data for budget vs actual
  const budgetVsActualData = {
    labels: budgets.map(b => b.category),
    datasets: [
      {
        label: 'Budget',
        data: budgets.map(b => b.amount),
        backgroundColor: 'rgba(75, 192, 192, 0.7)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1
      },
      {
        label: 'Actual',
        data: budgets.map(b => {
          const spent = transactions
            .filter(t => t.category === b.category && t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
          return spent;
        }),
        backgroundColor: 'rgba(255, 99, 132, 0.7)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1
      }
    ]
  };
  
  const chartAnimation = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };
  
  return (
    <div className="charts-container">
      <motion.div 
        className="chart-card monthly-trend"
        variants={chartAnimation}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.5 }}
        whileHover={{ 
  scale: 1.03,
  y: -3,
  boxShadow: '0 8px 15px rgba(0, 0, 0, 0.12)',
  transition: { type: "spring", stiffness: 300, damping: 15 }
}}      >
        <h3>Monthly Trend</h3>
        <div className="chart-wrapper">
          <Line 
            data={monthlyChartData} 
            options={{
              responsive: true,
              animation: {
                duration: 2000,
              },
              plugins: {
                legend: {
                  position: 'bottom',
                },
                datalabels: {
                  display: false
                }
              },
            }} 
          />
        </div>
      </motion.div>
      
      <motion.div 
        className="chart-card expense-breakdown"
        variants={chartAnimation}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.5, delay: 0.1 }}
        whileHover={{ 
  scale: 1.03,
  y: -3,
  boxShadow: '0 8px 15px rgba(0, 0, 0, 0.12)',
  transition: { type: "spring", stiffness: 300, damping: 15 }
}}
      >
        <h3>Expense Breakdown</h3>
        <div className="chart-wrapper pie-chart-wrapper">
          <Pie 
            data={pieChartData} 
            options={{
              responsive: true,
              animation: {
                animateRotate: true,
                animateScale: true
              },
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: {
                    boxWidth: 12
                  }
                },
                datalabels: {
                  formatter: (value, ctx) => {
                    const total = ctx.dataset.data.reduce((acc, data) => acc + data, 0);
                    const percentage = (value / total * 100).toFixed(1) + '%';
                    return percentage;
                  },
                  color: '#fff',
                  font: {
                    weight: 'bold'
                  }
                }
              }
            }} 
          />
        </div>
      </motion.div>
      
      <motion.div 
        className="chart-card income-sources"
        variants={chartAnimation}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.5, delay: 0.2 }}
        whileHover={{ 
  scale: 1.03,
  y: -3,
  boxShadow: '0 8px 15px rgba(0, 0, 0, 0.12)',
  transition: { type: "spring", stiffness: 300, damping: 15 }
}}
      >
        <h3>Income Sources</h3>
        <div className="chart-wrapper">
          <Bar 
            data={incomeChartData} 
            options={{
              responsive: true,
              animation: {
                duration: 1500,
              },
              plugins: {
                legend: {
                  display: false
                },
                datalabels: {
                  anchor: 'end',
                  align: 'top',
                  formatter: (value) => `$${value}`,
                  font: {
                    weight: 'bold'
                  }
                }
              }
            }} 
          />
        </div>
      </motion.div>
      
      <motion.div 
        className="chart-card budget-vs-actual"
        variants={chartAnimation}
        initial="hidden"
        animate="visible"
        transition={{ duration: 0.5, delay: 0.3 }}
        whileHover={{ 
  scale: 1.03,
  y: -3,
  boxShadow: '0 8px 15px rgba(0, 0, 0, 0.12)',
  transition: { type: "spring", stiffness: 300, damping: 15 }
}}      >
        <h3>Budget vs Actual</h3>
        <div className="chart-wrapper">
          <Bar 
            data={budgetVsActualData} 
            options={{
              responsive: true,
              animation: {
                delay: (ctx) => ctx.dataIndex * 100
              },
              scales: {
                x: {
                  stacked: false
                },
                y: {
                  stacked: false
                }
              },
              plugins: {
                legend: {
                  position: 'bottom'
                },
                datalabels: {
                  display: false
                }
              }
            }} 
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Charts;