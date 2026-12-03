import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './authContext';
import CarregandoPagina from '../componentes/carregandoPagina';

function RotaAdmin({
  children,
  somenteAdmin = false,
}: {
  children: React.ReactNode;
  somenteAdmin?: boolean;
}) {
  const { isAuthenticated, isAdmin, isArtisan, isPending } = useAuth();

  if (isPending) {
    return <CarregandoPagina mensagem="Carregando sua sessão..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (somenteAdmin ? !isAdmin : !isAdmin && !isArtisan) {
    return <Navigate to="/" />;
  }

  return children;
}

export default RotaAdmin;