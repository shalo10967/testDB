import React from 'react';
import { LoginForm } from '@/components/organisms/LoginForm';
import { AuthLayout } from '@/components/templates/AuthLayout';
import { useAuth } from '@/context/AuthContext';

type LoginPageProps = {
  onGoToRegister: () => void;
  onLoginSuccess: () => void;
};

export function LoginPage({ onGoToRegister, onLoginSuccess }: LoginPageProps) {
  const { login } = useAuth();

  const handleSubmit = async (email: string, password: string) => {
    await login(email, password);
    onLoginSuccess();
  };

  return (
    <AuthLayout>
      <LoginForm onSubmit={handleSubmit} onGoToRegister={onGoToRegister} />
    </AuthLayout>
  );
}
