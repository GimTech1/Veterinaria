import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Lock, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/features/auth/AuthContext';
import { AuthShell } from './AuthShell';

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Senha precisa ter ao menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, fullName);
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success('Conta criada! Confirme seu e-mail caso solicitado.');
    navigate('/entrar');
  };

  return (
    <AuthShell
      title="Crie sua conta"
      subtitle="Comece a gerenciar sua clínica e pet shop em minutos."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Nome completo"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          leftIcon={<User size={16} />}
          placeholder="Dra. Maria Silva"
        />
        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail size={16} />}
          placeholder="voce@clinica.com"
        />
        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock size={16} />}
          placeholder="Mínimo 6 caracteres"
        />
        <Button type="submit" loading={loading} className="w-full" size="lg">
          Criar conta
        </Button>
      </form>
      <p className="text-center text-sm text-ink-400 mt-6">
        Já tem conta?{' '}
        <Link to="/entrar" className="text-brand-700 font-medium hover:underline">
          Entrar
        </Link>
      </p>
    </AuthShell>
  );
}
