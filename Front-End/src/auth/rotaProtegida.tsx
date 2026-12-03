import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './authContext';
import CarregandoPagina from '../componentes/carregandoPagina';

function RotaProtegida({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isPending } = useAuth();

  if (isPending) {
    return <CarregandoPagina mensagem="Carregando sua sessão..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
}

export default RotaProtegida;