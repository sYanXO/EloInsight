import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { cn } from '../lib/utils';
import { authService } from '../services/authService';
import { toast } from 'sonner';
import type { RegisterRequest } from '../types/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:14000/api/v1';

const Signup = () => {
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [formLoading, setFormLoading] = useState(false);
    const [form, setForm] = useState<RegisterRequest>({
        email: '',
        username: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [lichessLoading, setLichessLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    const getErrorMessage = (err: unknown) => {
        if (err instanceof Error) {
            return err.message;
        }

        return 'Sign up failed. Please review your details and try again.';
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleCredentialsSignup = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setSuccess('');
        setFormLoading(true);

        try {
            const response = await authService.register(form);
            setSuccess(response.message);
            toast.success(response.message);
            window.setTimeout(() => {
                navigate('/login', { replace: true });
            }, 1200);
        } catch (err) {
            console.error('Signup failed', err);
            const message = getErrorMessage(err);
            setError(message);
            toast.error(message);
        } finally {
            setFormLoading(false);
        }
    };

    const handleLichessSignup = () => {
        setLichessLoading(true);
        setError('');
        setSuccess('');
        window.location.href = `${API_URL}/auth/lichess/login`;
    };

    const handleGoogleSignup = () => {
        setGoogleLoading(true);
        setError('');
        setSuccess('');
        window.location.href = `${API_URL}/auth/google/login`;
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 bg-grid relative overflow-hidden">
            <div className="absolute inset-0 gradient-overlay pointer-events-none" />

            <div className="w-full max-w-md bg-card/80 backdrop-blur-sm border rounded-2xl shadow-elevated p-8 relative z-10 animate-fade-in-up">
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2">
                        ♟️ EloInsight
                    </h1>
                    <p className="text-muted-foreground">
                        Create your account to start analyzing
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-2">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 p-3 rounded-lg border border-green-500/20 bg-green-500/10 text-sm text-green-400">
                        {success}
                    </div>
                )}

                <form onSubmit={handleCredentialsSignup} className="space-y-4 mb-6">
                    <div className="space-y-2">
                        <label htmlFor="email" className="text-sm font-medium">
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={handleInputChange}
                            required
                            className="w-full rounded-md border border-border bg-background/80 px-3 py-2 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                            placeholder="you@example.com"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="username" className="text-sm font-medium">
                            Username
                        </label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            value={form.username}
                            onChange={handleInputChange}
                            required
                            minLength={3}
                            className="w-full rounded-md border border-border bg-background/80 px-3 py-2 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                            placeholder="magnus_fan"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="password" className="text-sm font-medium">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                value={form.password}
                                onChange={handleInputChange}
                                required
                                minLength={8}
                                className="w-full rounded-md border border-border bg-background/80 px-3 py-2 pr-10 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
                                placeholder="Minimum 8 chars, 1 uppercase, 1 number"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((current) => !current)}
                                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition hover:text-foreground"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Password must include uppercase, lowercase, and a number.
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={formLoading || lichessLoading || googleLoading}
                        className={cn(
                            "w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                            "bg-primary text-primary-foreground hover:opacity-90 h-11 px-4 py-2"
                        )}
                    >
                        {formLoading ? 'Creating account...' : 'Sign up with email'}
                    </button>
                </form>

                <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                    </div>
                </div>

                {/* OAuth Signup Buttons */}
                <div className="space-y-3">
                    {/* Lichess Signup - Primary */}
                    <button
                        type="button"
                        onClick={handleLichessSignup}
                        disabled={lichessLoading || googleLoading}
                        className={cn(
                            "w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                            "bg-zinc-800 text-white hover:bg-zinc-700 h-11 px-4 py-2 border border-zinc-600"
                        )}
                    >
                        {lichessLoading ? (
                            <span className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                Connecting...
                            </span>
                        ) : (
                            <span className="flex items-center gap-3">
                                <img 
                                    src="https://lichess1.org/assets/logo/lichess-favicon-32.png" 
                                    alt="Lichess" 
                                    className="w-5 h-5"
                                />
                                Sign up with Lichess
                                <ExternalLink size={14} className="ml-auto opacity-50" />
                            </span>
                        )}
                    </button>

                    {/* Google Signup */}
                    <button
                        type="button"
                        onClick={handleGoogleSignup}
                        disabled={lichessLoading || googleLoading}
                        className={cn(
                            "w-full inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                            "bg-white text-gray-700 hover:bg-gray-50 h-11 px-4 py-2 border border-gray-300"
                        )}
                    >
                        {googleLoading ? (
                            <span className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                                Connecting...
                            </span>
                        ) : (
                            <span className="flex items-center gap-3 w-full">
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                                </svg>
                                Sign up with Google
                            </span>
                        )}
                    </button>
                </div>

                {/* Benefits of Lichess signup */}
                <div className="mt-4 p-3 bg-green-500/5 border border-green-500/20 rounded-lg">
                    <p className="text-xs text-green-400 font-medium mb-1">✨ Recommended: Sign up with Lichess</p>
                    <ul className="text-xs text-muted-foreground space-y-0.5">
                        <li>• Instantly verify your chess account</li>
                        <li>• Auto-import your Lichess games</li>
                        <li>• No password to remember</li>
                    </ul>
                </div>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link to="/login" className="text-primary hover:underline">
                        Sign in
                    </Link>
                </p>

            </div>
        </div>
    );
};

export default Signup;
