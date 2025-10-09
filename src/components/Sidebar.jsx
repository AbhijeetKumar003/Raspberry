// src/components/Sidebar.jsx
import React from 'react';

const Sidebar = ({ isOpen, toggleSidebar, toggleTheme, theme, user, onLogout }) => {
  return (
    <div style={{
      width: isOpen ? "250px" : "80px",
      height: "100vh",
      backgroundColor: "#f8f9fa",
      borderRight: "1px solid #dee2e6",
      padding: "20px",
      position: "relative",
      zIndex: 100,
      transition: "width 0.3s",
      flexShrink: 0
    }}>
      <h3 style={{ marginBottom: "20px" }}>Budget App</h3>
      
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        gap: "10px" 
      }}>
        <button style={{
          padding: "10px",
          border: "none",
          backgroundColor: "#4361ee",
          color: "white",
          borderRadius: "5px",
          cursor: "pointer"
        }}>
          Dashboard
        </button>
        
        <button style={{
          padding: "10px",
          border: "none",
          backgroundColor: "transparent",
          borderRadius: "5px",
          cursor: "pointer"
        }}>
          Transactions
        </button>
        
        <button style={{
          padding: "10px",
          border: "none",
          backgroundColor: "transparent",
          borderRadius: "5px",
          cursor: "pointer"
        }}>
          Budgets
        </button>
      </div>
      
      <div style={{ 
        marginTop: "auto", 
        padding: "10px", 
        display: "flex",
        justifyContent: "space-between"
      }}>
        <button onClick={toggleTheme} style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "rgba(0,0,0,0.1)",
          cursor: "pointer"
        }}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        
        <button onClick={toggleSidebar} style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "rgba(0,0,0,0.1)",
          cursor: "pointer"
        }}>
          {isOpen ? '◀' : '▶'}
        </button>
        
        <button onClick={onLogout} style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          border: "none",
          backgroundColor: "rgba(255,0,0,0.1)",
          color: "red",
          cursor: "pointer"
        }}>
          🚪
        </button>
      </div>
    </div>
  );
};

export default Sidebar;