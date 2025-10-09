import { createGlobalStyle } from 'styled-components';

export const lightTheme = {
  body: '#ffffff',
  text: '#212529',
  background: '#f8f9fa',
  border: '#dee2e6'
};

export const darkTheme = {
  body: '#121212',
  text: '#f8f9fa',
  background: '#1e1e1e',
  border: '#2d2d2d'
};

export const GlobalStyles = createGlobalStyle`
  body {
    background-color: ${props => props.theme.body};
    color: ${props => props.theme.text};
    transition: all 0.3s ease;
  }
`;