import React from 'react';
import { RegisterForm } from '@/components/organisms/RegisterForm';
import { AuthLayout } from '@/components/templates/AuthLayout';
import { useAuth } from '@/context/AuthContext';

type RegisterPageProps = {
  onGoToLogin: () => void;
  onRegisterSuccess: () => void;
};

export function RegisterPage({ onGoToLogin, onRegisterSuccess }: RegisterPageProps) {
  const { register } = useAuth();

  const handleSubmit = async (
    email: string,
    password: string,
    name: string,
    dateOfBirth: string
  ) => {
    await register(email, password, name, dateOfBirth);
    onRegisterSuccess();
  };

  return (
    <AuthLayout>
      <RegisterForm onSubmit={handleSubmit} onGoToLogin={onGoToLogin} />
    </AuthLayout>
  );
}
